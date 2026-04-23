"""Device HTTP polling → ingest core (mocked transport)."""

from __future__ import annotations

import json
from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.tg.models import Company, Device, DeviceType, Project, TelemetryReading, User


@patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
@patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
class DevicePollServiceTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Poll Co")
        self.dt = DeviceType.objects.create(
            slug="poll-dt",
            name="Poll Type",
            measurement_schema={
                "ingest_mapping": {
                    "vendor_keys": {"tmp": "temperature", "hum": "humidity"},
                },
            },
            ingest_adapter="generic_http",
        )
        self.project = Project.objects.create(company=self.company, name="Poll Proj")
        self.device = Device.objects.create(
            serial_number="POLL-DEV-001",
            device_type=self.dt,
            project=self.project,
            onboarding_state="awaiting_first_data",
            connection_mode="poll",
            polling_config={
                "endpoint_url": "http://device.local/status",
                "method": "GET",
                "interval_seconds": 1,
                "timeout_seconds": 5,
            },
        )
        self.device.set_api_key("poll-device-key-32-chars-plaintext!!")
        self.device.save(update_fields=["api_key_hash"])

    def test_poll_one_device_ingests_shelly_like_json(self, _ba, _bt, _delay):
        from apps.tg.services.device_poll import poll_one_device

        fake_body = json.dumps({"tmp": 21.5, "hum": 55.0}).encode("utf-8")

        class _Resp:
            def read(self):
                return fake_body

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return None

        with patch(
            "apps.tg.services.device_poll.urllib.request.urlopen",
            return_value=_Resp(),
        ):
            result = poll_one_device(self.device, force=True)

        self.assertTrue(result.get("ok"), msg=result)
        self.device.refresh_from_db()
        reading = TelemetryReading.objects.filter(device=self.device).order_by("-id").first()
        self.assertIsNotNone(reading)
        assert reading is not None
        self.assertEqual(reading.ingest_source, "poll")
        m = reading.measurements or {}
        self.assertAlmostEqual(float(m.get("temperature", 0)), 21.5)
        self.assertAlmostEqual(float(m.get("humidity", 0)), 55.0)

    def test_poll_post_json_body_and_jsonrpc_result_unwrap(self, _ba, _bt, _delay):
        from apps.tg.services.device_poll import poll_one_device

        self.device.device_type.ingest_adapter = "shelly"
        self.device.device_type.save(update_fields=["ingest_adapter"])
        self.device.polling_config = {
            "endpoint_url": "http://shelly.local/rpc",
            "method": "POST",
            "headers": {"Content-Type": "application/json"},
            "body": {"id": 1, "method": "Shelly.GetStatus"},
            "interval_seconds": 1,
            "timeout_seconds": 5,
        }
        self.device.save(update_fields=["polling_config"])

        wrapped = json.dumps(
            {
                "id": 1,
                "result": {
                    "temperature:0": {"id": 0, "tC": 23.2},
                    "humidity:0": {"id": 0, "rh": 48.1},
                },
            }
        ).encode("utf-8")

        class _Resp:
            def read(self):
                return wrapped

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return None

        with patch(
            "apps.tg.services.device_poll.urllib.request.urlopen",
            return_value=_Resp(),
        ):
            result = poll_one_device(self.device, force=True)

        self.assertTrue(result.get("ok"), msg=result)
        reading = TelemetryReading.objects.filter(device=self.device).order_by("-id").first()
        self.assertIsNotNone(reading)
        assert reading is not None
        m = reading.measurements or {}
        self.assertAlmostEqual(float(m.get("temperature", 0)), 23.2)
        self.assertAlmostEqual(float(m.get("humidity", 0)), 48.1)


class IngestNormalizePreviewTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Prev Co")
        self.dt = DeviceType.objects.create(slug="prev-dt", name="Prev Type")
        self.project = Project.objects.create(company=self.company, name="Prev Proj")
        self.device = Device.objects.create(
            serial_number="PREV-001",
            device_type=self.dt,
            project=self.project,
        )
        self.staff = User.objects.create_user(
            "staff@example.com",
            "pw",
            company=self.company,
            role="engineer",
            is_staff=True,
        )
        self.client = APIClient()

    def test_preview_requires_staff(self):
        r = self.client.post(
            "/api/iot/ingest/preview-normalize/",
            {"device_id": self.device.pk, "payload": {"device_serial": "PREV-001"}},
            format="json",
        )
        self.assertEqual(r.status_code, 401)
        user = User.objects.create_user(
            "eng@example.com",
            "pw",
            company=self.company,
            role="engineer",
            is_staff=False,
        )
        self.client.force_authenticate(user)
        r2 = self.client.post(
            "/api/iot/ingest/preview-normalize/",
            {"device_id": self.device.pk, "payload": {"device_serial": "PREV-001"}},
            format="json",
        )
        self.assertEqual(r2.status_code, 403)

    def test_preview_returns_normalized_without_db_write(self):
        self.client.force_authenticate(self.staff)
        before = TelemetryReading.objects.filter(device=self.device).count()
        r = self.client.post(
            "/api/iot/ingest/preview-normalize/",
            {
                "device_id": self.device.pk,
                "payload": {
                    "device_serial": "PREV-001",
                    "timestamp": timezone.now().isoformat(),
                    "measurements": {"x": 1.0},
                },
            },
            format="json",
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("normalized", r.data)
        self.assertTrue(r.data.get("serializer_valid"))
        self.assertEqual(TelemetryReading.objects.filter(device=self.device).count(), before)
