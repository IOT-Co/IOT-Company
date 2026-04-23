"""Platform integration singleton: ingest URL instructions and effective env overrides."""
from __future__ import annotations

from unittest.mock import patch

from django.test import RequestFactory, TestCase, override_settings
from rest_framework import status
from rest_framework.response import Response

from apps.tg.models import Company, Device, DeviceType, PlatformIntegrationSettings, Project, User
from apps.tg.services.platform_integration_settings import (
    effective_allow_device_test_telemetry,
    effective_iot_ingest_rate_limit_per_minute,
    get_platform_integration_settings,
    invalidate_platform_integration_settings_cache,
)
from apps.tg.services.provisioning import build_connection_instructions


class BuildConnectionInstructionsUrlTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Conn Co")
        self.dt = DeviceType.objects.create(slug="conn-dt", name="Conn Type")
        self.project = Project.objects.create(company=self.company, name="Conn Proj")
        self.device = Device.objects.create(
            serial_number="CONN-SERIAL",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.rf = RequestFactory()
        self.request = self.rf.get("/admin/")
        self.request.META["HTTP_HOST"] = "localhost"
        self.request.META["SERVER_PORT"] = "8000"

    def tearDown(self):
        invalidate_platform_integration_settings_cache()

    def test_uses_request_host_when_public_base_empty(self):
        s = PlatformIntegrationSettings.load()
        s.public_api_base_url = ""
        s.save()
        data = build_connection_instructions(self.request, self.device)
        self.assertIn("localhost", data["ingest_url"])
        self.assertTrue(data["ingest_url"].endswith("/api/iot/ingest/"))

    def test_uses_public_api_base_when_set(self):
        s = PlatformIntegrationSettings.load()
        s.public_api_base_url = "https://api.example.com"
        s.save()
        data = build_connection_instructions(self.request, self.device)
        self.assertEqual(data["ingest_url"], "https://api.example.com/api/iot/ingest/")
        self.assertIn("https://api.example.com/api/iot/ingest/", data["curl_example"])

    def test_public_base_strips_trailing_slash(self):
        s = PlatformIntegrationSettings.load()
        s.public_api_base_url = "https://api.example.com/"
        s.save()
        data = build_connection_instructions(self.request, self.device)
        self.assertEqual(data["ingest_url"], "https://api.example.com/api/iot/ingest/")


class EffectiveSettingsTests(TestCase):
    def tearDown(self):
        invalidate_platform_integration_settings_cache()

    def test_rate_limit_falls_back_to_settings(self):
        s = PlatformIntegrationSettings.load()
        s.iot_ingest_rate_limit_per_minute = None
        s.save()
        with override_settings(IOT_INGEST_RATE_LIMIT_PER_MINUTE=42):
            self.assertEqual(effective_iot_ingest_rate_limit_per_minute(), 42)

    def test_rate_limit_db_override(self):
        s = PlatformIntegrationSettings.load()
        s.iot_ingest_rate_limit_per_minute = 7
        s.save()
        with override_settings(IOT_INGEST_RATE_LIMIT_PER_MINUTE=99):
            self.assertEqual(effective_iot_ingest_rate_limit_per_minute(), 7)

    @override_settings(DEBUG=False, ALLOW_DEVICE_TEST_TELEMETRY=False)
    def test_allow_test_telemetry_falls_back_false(self):
        s = PlatformIntegrationSettings.load()
        s.allow_device_test_telemetry = None
        s.save()
        self.assertFalse(effective_allow_device_test_telemetry())

    @override_settings(DEBUG=False, ALLOW_DEVICE_TEST_TELEMETRY=False)
    def test_allow_test_telemetry_db_true(self):
        s = PlatformIntegrationSettings.load()
        s.allow_device_test_telemetry = True
        s.save()
        self.assertTrue(effective_allow_device_test_telemetry())

    @override_settings(DEBUG=True, ALLOW_DEVICE_TEST_TELEMETRY=False)
    def test_allow_test_telemetry_debug_without_db(self):
        s = PlatformIntegrationSettings.load()
        s.allow_device_test_telemetry = None
        s.save()
        self.assertTrue(effective_allow_device_test_telemetry())

    @override_settings(DEBUG=True, ALLOW_DEVICE_TEST_TELEMETRY=False)
    def test_allow_test_telemetry_db_false_overrides_debug(self):
        s = PlatformIntegrationSettings.load()
        s.allow_device_test_telemetry = False
        s.save()
        self.assertFalse(effective_allow_device_test_telemetry())


class CacheInvalidationTests(TestCase):
    def test_save_clears_cache(self):
        s = PlatformIntegrationSettings.load()
        s.public_api_base_url = ""
        s.save()
        _ = get_platform_integration_settings()
        s.public_api_base_url = "https://changed.example.org"
        s.save()
        fresh = get_platform_integration_settings()
        self.assertEqual(
            fresh.public_api_base_url.rstrip("/"),
            "https://changed.example.org",
        )


@patch("apps.tg.views.process_device_telemetry")
class SendTestTelemetryAdminOverrideTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Staff Co")
        self.dt = DeviceType.objects.create(slug="staff-dt", name="Staff Type")
        self.project = Project.objects.create(company=self.company, name="Staff Proj")
        self.device = Device.objects.create(
            serial_number="STAFF-DEV",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.staff = User.objects.create_user(
            "staff@example.com",
            "pass",
            company=self.company,
            role="engineer",
            is_staff=True,
        )

    def tearDown(self):
        invalidate_platform_integration_settings_cache()

    @override_settings(DEBUG=False, ALLOW_DEVICE_TEST_TELEMETRY=False)
    def test_send_test_telemetry_allowed_when_db_true(self, mock_process):
        mock_process.return_value = Response({"id": 1}, status=status.HTTP_201_CREATED)
        s = PlatformIntegrationSettings.load()
        s.allow_device_test_telemetry = True
        s.save()
        from rest_framework.test import APIClient

        client = APIClient()
        client.force_authenticate(self.staff)
        r = client.post(f"/api/devices/{self.device.pk}/send-test-telemetry/", {}, format="json")
        self.assertEqual(r.status_code, 201, r.content)
        mock_process.assert_called_once()
