"""Thin ingest URL aliases (push / bridge)."""

from __future__ import annotations

from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.tg.models import Company, Device, DeviceType, Project, TelemetryReading


@patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
class IngestBridgeAliasTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Bridge Co")
        self.dt = DeviceType.objects.create(slug="bridge-dt", name="Bridge Type")
        self.project = Project.objects.create(company=self.company, name="Bridge Proj")
        self.device = Device.objects.create(
            serial_number="BRIDGE-SERIAL-1",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.api_key_plain = "bridge-test-key-plaintext-32chars!!"
        self.device.set_api_key(self.api_key_plain)
        self.device.save(update_fields=["api_key_hash"])
        self.client = APIClient()

    def test_bridge_path_creates_reading_with_bridge_source(self, _ba, _bt, _delay):
        ts = timezone.now()
        r = self.client.post(
            "/api/iot/ingest/bridge/",
            {
                "device_serial": self.device.serial_number,
                "timestamp": ts.isoformat(),
                "measurements": {"pressure": 12.3},
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.api_key_plain,
        )
        self.assertEqual(r.status_code, 201)
        reading = TelemetryReading.objects.filter(device=self.device).order_by("-id").first()
        self.assertIsNotNone(reading)
        assert reading is not None
        self.assertEqual(reading.ingest_source, "bridge")

    def test_push_alias_matches_default_ingest(self, _ba, _bt, _delay):
        ts = timezone.now()
        r = self.client.post(
            "/api/iot/ingest/push/",
            {
                "device_serial": self.device.serial_number,
                "timestamp": ts.isoformat(),
                "measurements": {"pressure": 9.9},
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.api_key_plain,
        )
        self.assertEqual(r.status_code, 201)
        reading = TelemetryReading.objects.filter(device=self.device).order_by("-id").first()
        self.assertIsNotNone(reading)
        assert reading is not None
        self.assertEqual(reading.ingest_source, "http")
