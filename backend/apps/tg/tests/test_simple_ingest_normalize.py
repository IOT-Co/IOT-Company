"""Tests for simplified ingest body normalization and related API surface."""

from __future__ import annotations

from datetime import datetime, timezone
from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone as dj_tz
from rest_framework.test import APIClient

from apps.tg.models import Company, Device, DeviceType, Project, TelemetryReading, User
from apps.tg.services.simple_ingest_normalize import normalize_simple_ingest_body


class SimpleIngestNormalizeTests(TestCase):
    def test_device_id_maps_to_serial(self):
        out = normalize_simple_ingest_body(
            {"device_id": "abc-123", "temperature": 22.0}
        )
        self.assertEqual(out["device_serial"], "abc-123")
        self.assertIn("temperature", out["measurements"])
        self.assertEqual(out["measurements"]["temperature"], 22.0)

    def test_preserves_explicit_measurements(self):
        out = normalize_simple_ingest_body(
            {
                "device_serial": "x",
                "measurements": {"a": 1.0},
                "timestamp": datetime.now(timezone.utc),
            }
        )
        self.assertEqual(out["measurements"], {"a": 1.0})

    def test_default_timestamp(self):
        out = normalize_simple_ingest_body({"device_serial": "z", "measurements": {"b": 2.0}})
        # Normalizer always uses server time as an ISO string (device clocks are unreliable)
        self.assertIsInstance(out["timestamp"], str)
        self.assertIn("T", out["timestamp"])  # valid ISO-8601


@patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
class UniversalIngestAndBroadcastTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="U Co")
        self.dt = DeviceType.objects.create(slug="u-dt", name="U")
        self.project = Project.objects.create(company=self.company, name="U P")
        self.device = Device.objects.create(
            serial_number="UNIV-001",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.key = "k" * 32
        self.device.set_api_key(self.key)
        self.device.save(update_fields=["api_key_hash"])

    def test_universal_ingest_path_alias(self, _ba, _bt, _delay):
        c = APIClient()
        ts = dj_tz.now()
        r = c.post(
            "/api/ingest/",
            {
                "device_serial": self.device.serial_number,
                "timestamp": ts.isoformat(),
                "measurements": {"t": 1.0},
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.key,
        )
        self.assertEqual(r.status_code, 201)

    def test_broadcast_payload_includes_device_update(self, _ba, mock_bt, _delay):
        c = APIClient()
        ts = dj_tz.now()
        c.post(
            "/api/ingest/",
            {
                "device_id": self.device.serial_number,
                "timestamp": ts.isoformat(),
                "temperature": 19.0,
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.key,
        )
        mock_bt.assert_called()
        payload = mock_bt.call_args[0][2]
        self.assertEqual(payload["type"], "telemetry")
        self.assertIn("device_update", payload)
        self.assertEqual(payload["device_update"]["type"], "device.update")
        self.assertIn("measurements", payload["device_update"]["data"])


class DeviceLatestReadingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.company = Company.objects.create(name="L Co")
        self.dt = DeviceType.objects.create(slug="l-dt", name="L")
        self.project = Project.objects.create(company=self.company, name="L P")
        self.user = User.objects.create_user(
            "latest@example.com",
            "pass12345",
            company=self.company,
            role="engineer",
        )
        self.device = Device.objects.create(
            serial_number="LATEST-1",
            device_type=self.dt,
            project=self.project,
            onboarding_state="active",
        )
        TelemetryReading.objects.create(
            device=self.device,
            timestamp=dj_tz.now(),
            measurements={"x": 3.14},
        )

    def test_latest_returns_newest(self):
        self.client.force_authenticate(self.user)
        r = self.client.get(f"/api/devices/{self.device.id}/latest/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["measurements"], {"x": 3.14})
        self.assertEqual(r.data["device_id"], self.device.id)

    def test_latest_no_readings_returns_200_with_flag(self):
        TelemetryReading.objects.all().delete()
        self.client.force_authenticate(self.user)
        r = self.client.get(f"/api/devices/{self.device.id}/latest/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data.get("code"), "no_readings")
        self.assertFalse(r.data.get("has_readings"))
