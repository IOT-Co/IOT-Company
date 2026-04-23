from django.test import TestCase

from apps.tg.models import Company, Device, DeviceType, Project
from apps.tg.services.device_type_canonical import canonical_for_slug
from apps.tg.services.device_type_effective import (
    ai_params_for_key,
    deep_merge,
    effective_ai_config,
    effective_measurement_schema,
)
from apps.tg.services.telemetry_validate import validate_telemetry_measurements as validate_tm


class DeepMergeTests(TestCase):
    def test_nested(self):
        a = {"x": 1, "per_key": {"p": {"z": 3.0}}}
        b = {"per_key": {"p": {"min_points": 20}}}
        m = deep_merge(a, b)
        assert m["x"] == 1
        assert m["per_key"]["p"]["z"] == 3.0
        assert m["per_key"]["p"]["min_points"] == 20


class EffectiveConfigTests(TestCase):
    def setUp(self):
        self.company = Company.objects.create(name="Co")
        c = canonical_for_slug("piezometer")
        self.dt = DeviceType.objects.create(
            slug="piezometer",
            name="Piezometer",
            measurement_schema=c["measurement_schema"],
            visualization_config=c["visualization_config"],
            ai_config=c["ai_config"],
        )
        self.project = Project.objects.create(company=self.company, name="P1")
        self.device = Device.objects.create(
            serial_number="DEV-EFF-1",
            device_type=self.dt,
            project=self.project,
            api_key_hash=Device.hash_api_key("k"),
        )

    def test_effective_measurement_normalized(self):
        ms = effective_measurement_schema(self.device)
        assert ms.get("schema_version") == 1
        assert any(m.get("key") == "pressure" for m in ms.get("measurements", []))

    def test_ai_params_per_key(self):
        eai = effective_ai_config(self.device)
        p = ai_params_for_key(eai, "pressure")
        assert "z_threshold" in p
        assert p.get("anomaly_type") == "unusual_pressure_pattern"

    def test_strict_ingest_unknown_key(self):
        self.dt.measurement_schema = {
            **(self.dt.measurement_schema or {}),
            "ingest_validation_mode": "strict",
        }
        self.dt.save()
        ok, err = validate_tm(self.device, {"not_a_key": 1})
        assert ok is False
        assert "unknown" in (err or {})

    def test_off_ingest_allows_unknown(self):
        ok, err = validate_tm(self.device, {"pressure": 1, "extra": 2})
        assert ok is True
        assert err is None
