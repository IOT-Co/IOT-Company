"""
Tests for accelerometer + weather_station canonical configs and seed_pier_demo command.
"""
from __future__ import annotations

from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from apps.tg.models import (
    Alert,
    Asset,
    Company,
    Device,
    DeviceType,
    Project,
    TelemetryReading,
    ThresholdRule,
)
from apps.tg.services.device_type_canonical import CANONICAL_BY_SLUG, canonical_for_slug


# ─────────────────────────────────────────────────────────────────────────────
# Accelerometer canonical config
# ─────────────────────────────────────────────────────────────────────────────

class AccelerometerCanonicalConfigTests(TestCase):

    def setUp(self):
        self.config = canonical_for_slug("accelerometer")
        self.ms = self.config["measurement_schema"]
        self.viz = self.config["visualization_config"]
        self.ai = self.config["ai_config"]

    def test_measurement_schema_has_three_axes(self):
        keys = [m["key"] for m in self.ms["measurements"]]
        self.assertIn("acceleration_x", keys)
        self.assertIn("acceleration_y", keys)
        self.assertIn("acceleration_z", keys)
        self.assertEqual(len(keys), 3)

    def test_measurement_units_are_ms2(self):
        for m in self.ms["measurements"]:
            self.assertEqual(m["unit"], "m/s²", f"Wrong unit for {m['key']}")

    def test_measurement_schema_version_is_1(self):
        self.assertEqual(self.ms["schema_version"], 1)

    def test_all_measurements_are_numeric_type(self):
        for m in self.ms["measurements"]:
            self.assertEqual(m["type"], "numeric")

    def test_viz_config_uses_line_charts(self):
        for s in self.viz["series"]:
            self.assertEqual(s["chart"], "line", f"Expected line chart for {s['measurement_key']}")

    def test_viz_config_has_three_series(self):
        self.assertEqual(len(self.viz["series"]), 3)

    def test_ai_config_measurement_keys(self):
        self.assertCountEqual(
            self.ai["measurement_keys"],
            ["acceleration_x", "acceleration_y", "acceleration_z"],
        )

    def test_ai_config_z_threshold_is_4(self):
        for key in ["acceleration_x", "acceleration_y", "acceleration_z"]:
            self.assertEqual(
                self.ai["per_key"][key]["z_threshold"],
                4.0,
                f"Expected z_threshold=4.0 for {key}",
            )

    def test_ai_config_anomaly_type_is_vibration(self):
        for key in ["acceleration_x", "acceleration_y", "acceleration_z"]:
            self.assertEqual(
                self.ai["per_key"][key]["anomaly_type"],
                "vibration_anomaly",
                f"Wrong anomaly_type for {key}",
            )

    def test_ai_config_min_points_is_20(self):
        for key in ["acceleration_x", "acceleration_y", "acceleration_z"]:
            self.assertEqual(
                self.ai["per_key"][key]["min_points"],
                20,
                f"Expected min_points=20 for {key}",
            )

    def test_ai_config_forecast_horizons(self):
        self.assertIn("24h", self.ai["forecast_horizons"])
        self.assertIn("7d", self.ai["forecast_horizons"])


# ─────────────────────────────────────────────────────────────────────────────
# Weather station canonical config
# ─────────────────────────────────────────────────────────────────────────────

class WeatherStationCanonicalConfigTests(TestCase):

    def setUp(self):
        self.config = canonical_for_slug("weather_station")
        self.ms = self.config["measurement_schema"]
        self.viz = self.config["visualization_config"]
        self.ai = self.config["ai_config"]

    def test_measurement_keys_present(self):
        keys = [m["key"] for m in self.ms["measurements"]]
        self.assertIn("wind_speed", keys)
        self.assertIn("barometric_pressure", keys)
        self.assertIn("temperature", keys)
        self.assertIn("humidity", keys)

    def test_wind_speed_unit_is_ms(self):
        for m in self.ms["measurements"]:
            if m["key"] == "wind_speed":
                self.assertEqual(m["unit"], "m/s")
                return
        self.fail("wind_speed measurement not found")

    def test_barometric_pressure_unit_is_hpa(self):
        for m in self.ms["measurements"]:
            if m["key"] == "barometric_pressure":
                self.assertEqual(m["unit"], "hPa")
                return
        self.fail("barometric_pressure measurement not found")

    def test_ai_config_includes_wind_speed(self):
        self.assertIn("wind_speed", self.ai["measurement_keys"])

    def test_ai_config_includes_barometric_pressure(self):
        self.assertIn("barometric_pressure", self.ai["measurement_keys"])

    def test_ai_config_excludes_humidity(self):
        # humidity is in measurement_schema but intentionally excluded from AI monitoring
        self.assertNotIn("humidity", self.ai["measurement_keys"])

    def test_ai_config_wind_z_threshold_is_3(self):
        self.assertEqual(self.ai["per_key"]["wind_speed"]["z_threshold"], 3.0)

    def test_ai_config_barometric_z_threshold_is_3(self):
        self.assertEqual(self.ai["per_key"]["barometric_pressure"]["z_threshold"], 3.0)

    def test_ai_config_wind_anomaly_type(self):
        self.assertEqual(
            self.ai["per_key"]["wind_speed"]["anomaly_type"],
            "environmental_event_detected",
        )

    def test_viz_config_wind_speed_first(self):
        self.assertEqual(self.viz["series"][0]["measurement_key"], "wind_speed")

    def test_viz_config_has_four_series(self):
        self.assertEqual(len(self.viz["series"]), 4)

    def test_schema_version_is_1(self):
        self.assertEqual(self.ms["schema_version"], 1)


# ─────────────────────────────────────────────────────────────────────────────
# canonical_for_slug — edge cases
# ─────────────────────────────────────────────────────────────────────────────

class CanonicalForSlugEdgeCaseTests(TestCase):

    def test_unknown_slug_returns_empty_measurements(self):
        config = canonical_for_slug("nonexistent_sensor")
        self.assertEqual(config["measurement_schema"]["measurements"], [])

    def test_unknown_slug_returns_empty_viz_series(self):
        config = canonical_for_slug("nonexistent_sensor")
        self.assertEqual(config["visualization_config"]["series"], [])

    def test_unknown_slug_returns_empty_ai_keys(self):
        config = canonical_for_slug("nonexistent_sensor")
        self.assertEqual(config["ai_config"]["measurement_keys"], [])

    def test_all_known_slugs_present_in_canonical_dict(self):
        expected = {
            "piezometer", "inclinometer", "tiltmeter", "strain_gauge",
            "crack_meter", "data_logger", "temp_humidity_sensor",
            "multi_sensor_node", "accelerometer", "weather_station",
        }
        self.assertEqual(set(CANONICAL_BY_SLUG.keys()), expected)


# ─────────────────────────────────────────────────────────────────────────────
# seed_pier_demo management command
# ─────────────────────────────────────────────────────────────────────────────

class SeedPierDemoCommandTests(TestCase):
    """
    Django TestCase wraps each test in a transaction and rolls back,
    so setUp re-creates the demo company for every test.
    """

    def setUp(self):
        self.company = Company.objects.create(name="TESTOGAUGE Demo Corp")

    def _run(self) -> str:
        out = StringIO()
        call_command("seed_pier_demo", stdout=out)
        return out.getvalue()

    def _project(self):
        return Project.objects.get(company=self.company, name="Harbour Pier — Section A")

    # ── project / structure ──────────────────────────────────────────────────

    def test_creates_pier_project(self):
        self._run()
        self.assertTrue(
            Project.objects.filter(
                company=self.company, name="Harbour Pier — Section A"
            ).exists()
        )

    def test_project_status_is_warning(self):
        self._run()
        self.assertEqual(self._project().status, "warning")

    def test_creates_exactly_10_devices(self):
        self._run()
        self.assertEqual(Device.objects.filter(project=self._project()).count(), 10)

    def test_creates_exactly_6_assets(self):
        self._run()
        self.assertEqual(Asset.objects.filter(project=self._project()).count(), 6)

    # ── device types ─────────────────────────────────────────────────────────

    def test_creates_accelerometer_device_type(self):
        self._run()
        self.assertTrue(DeviceType.objects.filter(slug="accelerometer").exists())

    def test_creates_weather_station_device_type(self):
        self._run()
        self.assertTrue(DeviceType.objects.filter(slug="weather_station").exists())

    def test_accelerometer_schema_has_acceleration_x(self):
        self._run()
        dt = DeviceType.objects.get(slug="accelerometer")
        keys = [m["key"] for m in dt.measurement_schema["measurements"]]
        self.assertIn("acceleration_x", keys)
        self.assertIn("acceleration_z", keys)

    def test_weather_station_schema_has_wind_speed(self):
        self._run()
        dt = DeviceType.objects.get(slug="weather_station")
        keys = [m["key"] for m in dt.measurement_schema["measurements"]]
        self.assertIn("wind_speed", keys)
        self.assertIn("barometric_pressure", keys)

    # ── threshold rules ───────────────────────────────────────────────────────

    def test_creates_exactly_3_threshold_rules(self):
        self._run()
        self.assertEqual(
            ThresholdRule.objects.filter(project=self._project()).count(), 3
        )

    def test_wind_speed_threshold_value_is_20_warning(self):
        self._run()
        rule = ThresholdRule.objects.get(
            project=self._project(), measurement_key="wind_speed"
        )
        self.assertEqual(rule.threshold_value, 20.0)
        self.assertEqual(rule.severity, "warning")

    def test_crack_width_threshold_value_is_0_5_critical(self):
        self._run()
        rule = ThresholdRule.objects.get(
            project=self._project(), measurement_key="crack_width"
        )
        self.assertEqual(rule.threshold_value, 0.5)
        self.assertEqual(rule.severity, "critical")

    def test_acceleration_x_threshold_value_is_2_warning(self):
        self._run()
        rule = ThresholdRule.objects.get(
            project=self._project(), measurement_key="acceleration_x"
        )
        self.assertEqual(rule.threshold_value, 2.0)
        self.assertEqual(rule.severity, "warning")

    # ── alerts ────────────────────────────────────────────────────────────────

    def test_creates_exactly_1_alert(self):
        self._run()
        self.assertEqual(Alert.objects.filter(project=self._project()).count(), 1)

    def test_alert_is_tilt_warning(self):
        self._run()
        alert = Alert.objects.get(project=self._project())
        self.assertEqual(alert.severity, "warning")
        self.assertIn("tilt", alert.title.lower())

    def test_alert_status_is_new(self):
        self._run()
        alert = Alert.objects.get(project=self._project())
        self.assertEqual(alert.status, "new")

    # ── telemetry ─────────────────────────────────────────────────────────────

    def test_every_device_has_an_initial_telemetry_reading(self):
        self._run()
        for device in Device.objects.filter(project=self._project()):
            self.assertTrue(
                TelemetryReading.objects.filter(device=device).exists(),
                f"No initial reading for {device.serial_number}",
            )

    # ── device state ──────────────────────────────────────────────────────────

    def test_all_devices_are_online(self):
        self._run()
        for d in Device.objects.filter(project=self._project()):
            self.assertEqual(d.status, "online", f"{d.serial_number} not online")

    def test_all_devices_have_api_key_hash(self):
        self._run()
        for d in Device.objects.filter(project=self._project()):
            self.assertIsNotNone(d.api_key_hash, f"{d.serial_number} missing api_key_hash")

    def test_all_devices_have_active_onboarding_state(self):
        self._run()
        for d in Device.objects.filter(project=self._project()):
            self.assertEqual(d.onboarding_state, "active")

    # ── idempotency ───────────────────────────────────────────────────────────

    def test_command_is_idempotent(self):
        self._run()
        self._run()
        self.assertEqual(
            Project.objects.filter(
                company=self.company, name="Harbour Pier — Section A"
            ).count(),
            1,
        )

    def test_idempotent_run_does_not_duplicate_devices(self):
        self._run()
        self._run()
        self.assertEqual(Device.objects.filter(project=self._project()).count(), 10)

    # ── error handling ────────────────────────────────────────────────────────

    def test_fails_gracefully_without_demo_company(self):
        self.company.delete()
        out = StringIO()
        call_command("seed_pier_demo", stdout=out)
        output = out.getvalue()
        self.assertIn("not found", output.lower())
        self.assertFalse(
            Project.objects.filter(name="Harbour Pier — Section A").exists()
        )
