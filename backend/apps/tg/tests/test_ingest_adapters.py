"""Ingest adapter registry, normalization, and HTTP edge cases."""
from __future__ import annotations

from unittest.mock import patch

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from apps.tg.models import Company, Device, DeviceType, Project, TelemetryReading
from apps.tg.services.ingest.adapter_registry import get_adapter, resolve_adapter, registered_adapter_slugs
from apps.tg.services.ingest.errors import UnknownAdapterError
from apps.tg.services.ingest.mapping import merged_ingest_mapping
from apps.tg.services.ingest.lorawan_webhook import unwrap_lorawan_application_payload
from apps.tg.services.ingest.pipeline import normalize_ingest_payload_with_meta


class AdapterRegistryTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Adapter Co")
        self.dt = DeviceType.objects.create(
            slug="adapter-dt",
            name="Adapter DT",
            ingest_adapter="generic_http",
        )
        self.project = Project.objects.create(company=self.company, name="P1")
        self.device = Device.objects.create(
            serial_number="ADAPTER-DEV-1",
            device_type=self.dt,
            project=self.project,
        )

    def test_registered_slugs_includes_core_adapters(self):
        slugs = registered_adapter_slugs()
        for name in ("generic_http", "shelly", "dragino", "milesight", "ttn"):
            self.assertIn(name, slugs)

    def test_get_adapter_unknown_raises(self):
        with self.assertRaises(UnknownAdapterError) as ctx:
            get_adapter("not_a_real_vendor_ever")
        self.assertEqual(ctx.exception.code, "unknown_adapter")

    def test_resolve_url_vendor_overrides_device_type(self):
        self.dt.ingest_adapter = "dragino"
        self.dt.save(update_fields=["ingest_adapter"])
        a = resolve_adapter(self.device, "shelly")
        self.assertEqual(a.name, "shelly")

    def test_resolve_uses_device_type_ingest_adapter(self):
        self.dt.ingest_adapter = "shelly"
        self.dt.save(update_fields=["ingest_adapter"])
        a = resolve_adapter(self.device, None)
        self.assertEqual(a.name, "shelly")

    def test_resolve_uses_ingest_mapping_adapter_json(self):
        self.dt.measurement_schema = {
            "schema_version": 1,
            "measurements": [{"key": "x", "label": "X", "unit": ""}],
            "ingest_mapping": {"adapter": "milesight"},
        }
        self.dt.save(update_fields=["measurement_schema"])
        a = resolve_adapter(self.device, None)
        self.assertEqual(a.name, "milesight")


class NormalizePayloadTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Norm Co")
        self.dt = DeviceType.objects.create(
            slug="norm-dt",
            name="Norm DT",
            measurement_schema={
                "schema_version": 1,
                "measurements": [
                    {"key": "temperature", "label": "T", "unit": "C"},
                    {"key": "humidity", "label": "H", "unit": "%"},
                ],
                "ingest_validation_mode": "off",
                "ingest_mapping": {
                    "vendor_preset": "shelly_ht",
                },
            },
        )
        self.project = Project.objects.create(company=self.company, name="P1")
        self.device = Device.objects.create(
            serial_number="NORM-DEV-1",
            device_type=self.dt,
            project=self.project,
        )

    def test_shelly_top_level_tmp_hum_via_preset(self):
        body, meta = normalize_ingest_payload_with_meta(
            {
                "device_serial": self.device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "tmp": 22.5,
                "hum": 41.0,
            },
            self.device,
            url_vendor=None,
        )
        self.assertEqual(body["measurements"]["temperature"], 22.5)
        self.assertEqual(body["measurements"]["humidity"], 41.0)
        self.assertEqual(meta.get("adapter"), "generic_http")

    def test_shelly_adapter_nested_params(self):
        self.dt.ingest_adapter = "shelly"
        self.dt.save(update_fields=["ingest_adapter"])
        body, meta = normalize_ingest_payload_with_meta(
            {
                "device_serial": self.device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "params": {"tmp": 19.0, "hum": 55.0},
            },
            self.device,
            url_vendor=None,
        )
        self.assertEqual(body["measurements"]["temperature"], 19.0)
        self.assertEqual(body["measurements"]["humidity"], 55.0)
        self.assertEqual(meta.get("adapter"), "shelly")

    def test_vendor_payload_map_alias_merged(self):
        self.dt.measurement_schema = {
            "schema_version": 1,
            "measurements": [{"key": "temperature", "label": "T", "unit": "C"}],
            "ingest_mapping": {
                "vendor_payload_map": {"t_ext": "temperature"},
            },
        }
        self.dt.save(update_fields=["measurement_schema"])
        body, _ = normalize_ingest_payload_with_meta(
            {
                "device_serial": self.device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "t_ext": 30.0,
            },
            self.device,
        )
        self.assertEqual(body["measurements"]["temperature"], 30.0)

    def test_field_map_alias_merged(self):
        self.dt.measurement_schema = {
            "schema_version": 1,
            "measurements": [{"key": "temperature", "label": "T", "unit": "C"}],
            "ingest_mapping": {
                "field_map": {"t_map": "temperature"},
            },
        }
        self.dt.save(update_fields=["measurement_schema"])
        body, _ = normalize_ingest_payload_with_meta(
            {
                "device_serial": self.device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "t_map": 31.5,
            },
            self.device,
        )
        self.assertEqual(body["measurements"]["temperature"], 31.5)

    def test_field_aliases_battery_signal(self):
        self.dt.measurement_schema = {
            "schema_version": 1,
            "measurements": [{"key": "temperature", "label": "T", "unit": "C"}],
            "ingest_mapping": {
                "field_aliases": {"bat": "battery", "rssi": "signal_strength"},
            },
        }
        self.dt.save(update_fields=["measurement_schema"])
        body, _ = normalize_ingest_payload_with_meta(
            {
                "device_serial": self.device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "measurements": {"temperature": 1.0},
                "bat": 88,
                "rssi": -70,
            },
            self.device,
        )
        self.assertEqual(body["battery"], 88)
        self.assertEqual(body["signal_strength"], -70)

    def test_url_vendor_recorded_in_meta(self):
        body, meta = normalize_ingest_payload_with_meta(
            {
                "device_serial": self.device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "measurements": {"temperature": 1.0},
            },
            self.device,
            url_vendor="shelly",
        )
        self.assertEqual(meta.get("url_vendor"), "shelly")
        self.assertEqual(meta.get("adapter"), "shelly")


class LorawanWebhookUnwrapTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="LoRa Co")
        self.project = Project.objects.create(company=self.company, name="LP")

    def test_unwrap_helper_merges_ttn_chirpstack_payload_fields(self):
        raw = {
            "device_serial": "X",
            "uplink_message": {"decoded_payload": {"temp": 1.0, "nested_only": 2.0}},
            "object": {"pressure": 3.0},
            "payload_fields": {"extra": 4.0},
        }
        out = unwrap_lorawan_application_payload(raw)
        self.assertEqual(out["temp"], 1.0)
        self.assertEqual(out["nested_only"], 2.0)
        self.assertEqual(out["pressure"], 3.0)
        self.assertEqual(out["extra"], 4.0)
        self.assertIn("uplink_message", out)

    def test_unwrap_top_level_wins_same_key(self):
        raw = {
            "temp": 5.0,
            "uplink_message": {"decoded_payload": {"temp": 99.0}},
        }
        out = unwrap_lorawan_application_payload(raw)
        self.assertEqual(out["temp"], 5.0)

    def test_dragino_ttn_decoded_payload_then_vendor_keys(self):
        dt = DeviceType.objects.create(
            slug="lora-dragino-dt",
            name="LoRa Dragino",
            ingest_adapter="dragino",
            measurement_schema={
                "schema_version": 1,
                "measurements": [
                    {"key": "temperature", "label": "T", "unit": "C"},
                    {"key": "humidity", "label": "H", "unit": "%"},
                ],
                "ingest_validation_mode": "off",
                "ingest_mapping": {"vendor_keys": {"temp": "temperature", "hum": "humidity"}},
            },
        )
        device = Device.objects.create(
            serial_number="LORA-DRAG-1",
            device_type=dt,
            project=self.project,
        )
        body, meta = normalize_ingest_payload_with_meta(
            {
                "device_serial": device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "uplink_message": {
                    "decoded_payload": {"temp": 17.5, "hum": 62.0},
                },
            },
            device,
        )
        self.assertEqual(meta.get("adapter"), "dragino")
        self.assertEqual(body["measurements"]["temperature"], 17.5)
        self.assertEqual(body["measurements"]["humidity"], 62.0)

    def test_milesight_chirpstack_object_and_vendor_keys(self):
        dt = DeviceType.objects.create(
            slug="lora-ms-dt",
            name="LoRa Milesight",
            ingest_adapter="milesight",
            measurement_schema={
                "schema_version": 1,
                "measurements": [{"key": "pressure", "label": "P", "unit": "kPa"}],
                "ingest_validation_mode": "off",
                "ingest_mapping": {"vendor_keys": {"p_head": "pressure"}},
            },
        )
        device = Device.objects.create(
            serial_number="LORA-MS-1",
            device_type=dt,
            project=self.project,
        )
        body, meta = normalize_ingest_payload_with_meta(
            {
                "device_serial": device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "object": {"p_head": 12.3},
            },
            device,
        )
        self.assertEqual(meta.get("adapter"), "milesight")
        self.assertEqual(body["measurements"]["pressure"], 12.3)

    def test_dragino_plain_top_level_without_wrapper(self):
        dt = DeviceType.objects.create(
            slug="lora-dragino-plain",
            name="LoRa Dragino Plain",
            ingest_adapter="dragino",
            measurement_schema={
                "schema_version": 1,
                "measurements": [{"key": "temperature", "label": "T", "unit": "C"}],
                "ingest_validation_mode": "off",
                "ingest_mapping": {"vendor_preset": "shelly_ht"},
            },
        )
        device = Device.objects.create(
            serial_number="LORA-DRAG-PLAIN",
            device_type=dt,
            project=self.project,
        )
        body, _ = normalize_ingest_payload_with_meta(
            {
                "device_serial": device.serial_number,
                "timestamp": "2026-03-28T12:00:00Z",
                "tmp": 20.0,
                "hum": 40.0,
            },
            device,
        )
        self.assertEqual(body["measurements"]["temperature"], 20.0)
        self.assertEqual(body["measurements"]["humidity"], 40.0)


class IngestHttpTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="HTTP Ingest Co")
        self.dt = DeviceType.objects.create(slug="http-dt", name="HTTP DT")
        self.project = Project.objects.create(company=self.company, name="P1")
        self.device = Device.objects.create(
            serial_number="HTTP-INGEST-1",
            device_type=self.dt,
            project=self.project,
            onboarding_state="registered",
        )
        self.key = "k" * 32
        self.device.set_api_key(self.key)
        self.device.save(update_fields=["api_key_hash"])
        self.client = APIClient()

    def test_unknown_vendor_path_returns_400(self):
        r = self.client.post(
            "/api/iot/ingest/not_a_registered_adapter_slug_xyz/",
            {
                "device_serial": self.device.serial_number,
                "timestamp": timezone.now().isoformat(),
                "measurements": {"a": 1.0},
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.key,
        )
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.data.get("code"), "unknown_adapter")

    @patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
    def test_vendor_path_shelly_stores_ingest_meta(self, _a, _b, _c):
        self.dt.ingest_adapter = "generic_http"
        self.dt.measurement_schema = {
            "schema_version": 1,
            "measurements": [{"key": "temperature", "label": "T", "unit": "C"}],
            "ingest_validation_mode": "off",
            "ingest_mapping": {"vendor_preset": "shelly_ht"},
        }
        self.dt.save()
        r = self.client.post(
            "/api/iot/ingest/shelly/",
            {
                "device_serial": self.device.serial_number,
                "timestamp": timezone.now().isoformat(),
                "tmp": 24.0,
                "hum": 50.0,
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.key,
        )
        self.assertEqual(r.status_code, 201)
        reading = TelemetryReading.objects.filter(device=self.device).order_by("-id").first()
        self.assertIsNotNone(reading)
        raw = reading.raw_payload or {}
        self.assertIn("_ingest_meta", raw)
        self.assertEqual(raw["_ingest_meta"].get("adapter"), "shelly")

    @patch("apps.tg.services.telemetry_ingest_pipeline.analyze_telemetry_ai_task.delay")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_telemetry")
    @patch("apps.tg.services.telemetry_ingest_pipeline.broadcast_alert")
    def test_strict_mode_rejects_unknown_measurement_key(self, _a, _b, _c):
        self.dt.measurement_schema = {
            "schema_version": 1,
            "measurements": [{"key": "temperature", "label": "T", "unit": "C"}],
            "ingest_validation_mode": "strict",
        }
        self.dt.save()
        r = self.client.post(
            "/api/iot/ingest/",
            {
                "device_serial": self.device.serial_number,
                "timestamp": timezone.now().isoformat(),
                "measurements": {"temperature": 1.0, "unknown_metric": 2.0},
            },
            format="json",
            HTTP_X_DEVICE_KEY=self.key,
        )
        self.assertEqual(r.status_code, 400)
        self.assertIn("unknown", str(r.data).lower())


class MergedIngestMappingTests(TestCase):
    def test_device_metadata_overrides_type_adapter_key(self):
        company = Company.objects.create(name="M Co")
        dt = DeviceType.objects.create(
            slug="m-dt",
            name="M",
            measurement_schema={
                "schema_version": 1,
                "measurements": [],
                "ingest_mapping": {"vendor_keys": {"a": "temperature"}},
            },
        )
        p = Project.objects.create(company=company, name="P")
        d = Device.objects.create(serial_number="M1", device_type=dt, project=p)
        d.metadata = {"ingest_mapping": {"vendor_keys": {"b": "humidity"}}}
        d.save(update_fields=["metadata"])
        m = merged_ingest_mapping(d)
        self.assertEqual(m["vendor_keys"]["a"], "temperature")
        self.assertEqual(m["vendor_keys"]["b"], "humidity")
