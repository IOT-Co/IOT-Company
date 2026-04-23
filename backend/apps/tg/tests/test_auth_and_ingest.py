"""
Auth, company scoping, and HTTP IoT ingest smoke tests.

Uses APIClient, SQLite-friendly DB, and patches async side effects (Celery, WS).
"""
from __future__ import annotations

import json
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.tg.models import Company, Device, DeviceType, Project, TelemetryReading, User


class AuthApiTests(TestCase):
    def setUp(self):
        self.company_a = Company.objects.create(name="Auth Co A")
        self.company_b = Company.objects.create(name="Auth Co B")
        self.user = User.objects.create_user(
            "auth-user@example.com",
            "secret-pass",
            company=self.company_a,
            role="engineer",
        )
        User.objects.create_user(
            "other@example.com",
            "secret-pass",
            company=self.company_b,
            role="engineer",
        )
        self.project_a = Project.objects.create(company=self.company_a, name="Project A")
        self.project_b = Project.objects.create(company=self.company_b, name="Project B")
        self.client = APIClient()

    def test_login_returns_tokens_and_user(self):
        r = self.client.post(
            "/api/auth/login/",
            {"email": "auth-user@example.com", "password": "secret-pass"},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.data)
        self.assertIn("refresh", r.data)
        self.assertEqual(r.data["user"]["email"], "auth-user@example.com")

    def test_login_accepts_username_alias_for_email(self):
        r = self.client.post(
            "/api/auth/login/",
            {"username": "auth-user@example.com", "password": "secret-pass"},
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.data)
        self.assertIn("refresh", r.data)
        self.assertEqual(r.data["user"]["email"], "auth-user@example.com")

    def test_obtain_jwt_command_success(self):
        out = StringIO()
        call_command(
            "obtain_jwt",
            email="auth-user@example.com",
            password="secret-pass",
            stdout=out,
        )
        data = json.loads(out.getvalue())
        self.assertIn("access", data)
        self.assertIn("refresh", data)
        self.assertEqual(data["user"]["email"], "auth-user@example.com")

    def test_obtain_jwt_command_rejects_bad_password(self):
        with self.assertRaises(SystemExit):
            call_command(
                "obtain_jwt",
                email="auth-user@example.com",
                password="wrong-password",
                stdout=StringIO(),
                stderr=StringIO(),
            )

    def test_me_with_bearer_token(self):
        login = self.client.post(
            "/api/auth/login/",
            {"email": "auth-user@example.com", "password": "secret-pass"},
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        token = login.data["access"]
        r = self.client.get("/api/auth/me/", HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["email"], "auth-user@example.com")

    def test_projects_list_scoped_to_company(self):
        self.client.force_authenticate(self.user)
        r = self.client.get("/api/projects/")
        self.assertEqual(r.status_code, 200)
        results = r.data.get("results", [])
        ids = {p["id"] for p in results}
        self.assertIn(self.project_a.id, ids)
        self.assertNotIn(self.project_b.id, ids)

    def test_cannot_retrieve_other_company_project(self):
        self.client.force_authenticate(self.user)
        r = self.client.get(f"/api/projects/{self.project_b.id}/")
        self.assertEqual(r.status_code, 404)


@patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
class IotIngestApiTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Ingest Co")
        self.dt = DeviceType.objects.create(slug="ingest-test-dt", name="Ingest Test Type")
        self.project = Project.objects.create(company=self.company, name="Ingest Project")
        self.device = Device.objects.create(
            serial_number="INGEST-SERIAL-001",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.api_key_plain = "test-device-key-plaintext-32chars!!"
        self.device.set_api_key(self.api_key_plain)
        self.device.save(update_fields=["api_key_hash"])

    def test_iot_ingest_creates_reading_and_updates_last_seen(self, _ba, _bt, _delay):
        before = TelemetryReading.objects.filter(device=self.device).count()
        ts = timezone.now()
        client = APIClient()
        r = client.post(
            "/api/iot/ingest/",
            {
                "device_serial": self.device.serial_number,
                "timestamp": ts.isoformat(),
                "measurements": {"temp": 21.5},
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.api_key_plain,
        )
        self.assertEqual(r.status_code, 201)
        self.assertEqual(TelemetryReading.objects.filter(device=self.device).count(), before + 1)
        self.device.refresh_from_db()
        self.assertIsNotNone(self.device.last_seen)
        self.assertEqual(self.device.onboarding_state, "active")
