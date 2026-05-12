"""
Create (or re-print credentials for) an ESP32-BME280 demo device.

Run once before a demo:
    cd backend && python manage.py create_iot_demo

Idempotent: if the device already exists the command just re-prints its
config block.  To issue a fresh API key, pass --rotate-key.
"""

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.tg.models import Company, Device, DeviceType, Project, ThresholdRule, User

DEMO_COMPANY_NAME = "TESTOGAUGE Demo Corp"  # created by seed_demo
DEMO_OWNER_EMAIL  = "owner@testogauge.local"

DEVICE_SERIAL   = "ESP32-01"
DEVICE_NAME     = "BME280 Environment Sensor"
PROJECT_NAME    = "Live BME280 Demo"
DEVICE_TYPE_SLUG = "esp32_bme280"

# Measurement schema understood by the generic_http ingest adapter
MEASUREMENT_SCHEMA = {
    "schema_version": 1,
    "measurements": [
        {"key": "temperature",          "label": "Temperature",          "unit": "°C"},
        {"key": "humidity",             "label": "Humidity",             "unit": "%RH"},
        {"key": "barometric_pressure",  "label": "Barometric Pressure",  "unit": "hPa"},
    ],
    "ingest_validation_mode": "warn",
}

VISUALIZATION_CONFIG = {
    "schema_version": 1,
    "series": [
        {
            "measurement_key": "temperature",
            "chart": "area",
            "title": "Temperature",
            "y_axis_label": "°C",
            "color_rgb": "251 191 36",
        },
        {
            "measurement_key": "humidity",
            "chart": "area",
            "title": "Humidity",
            "y_axis_label": "%RH",
            "color_rgb": "56 189 248",
        },
        {
            "measurement_key": "barometric_pressure",
            "chart": "area",
            "title": "Barometric Pressure",
            "y_axis_label": "hPa",
            "color_rgb": "167 243 208",
        },
    ],
}

AI_CONFIG = {
    "schema_version": 1,
    "measurement_keys": ["temperature", "humidity", "barometric_pressure"],
    "forecast_horizons": ["24h", "7d"],
    "per_key": {
        "temperature": {
            "z_threshold": 3.5,
            "min_points": 12,
            "anomaly_type": "measurement_pattern_deviation",
        },
        "humidity": {
            "z_threshold": 3.5,
            "min_points": 12,
            "anomaly_type": "measurement_pattern_deviation",
        },
        "barometric_pressure": {
            "z_threshold": 3.0,
            "min_points": 12,
            "anomaly_type": "environmental_event_detected",
        },
    },
}


class Command(BaseCommand):
    help = "Register an ESP32-BME280 demo device and print its ingest credentials."

    def add_arguments(self, parser):
        parser.add_argument(
            "--rotate-key",
            action="store_true",
            help="Issue a new API key even if one already exists.",
        )

    def _print_config(self, api_key: str, server_ip: str = "192.168.1.100") -> None:
        banner = "=" * 62
        self.stdout.write(self.style.SUCCESS(f"\n{banner}"))
        self.stdout.write(self.style.SUCCESS("  COPY THIS BLOCK INTO esp32_bme280.ino"))
        self.stdout.write(self.style.SUCCESS(f"{banner}"))
        self.stdout.write(f"""
const char* WIFI_SSID      = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD  = "YOUR_WIFI_PASSWORD";
const char* SERVER_IP      = "{server_ip}";   // ← your laptop IP
const int   SERVER_PORT    = 8000;
const char* DEVICE_SERIAL  = "{DEVICE_SERIAL}";
const char* DEVICE_API_KEY = "{api_key}";
""")
        self.stdout.write(self.style.SUCCESS(f"{banner}\n"))
        self.stdout.write("Ingest URL (for curl test):")
        self.stdout.write(
            f"  http://{server_ip}:{8000}/api/iot/ingest/\n"
        )
        self.stdout.write("Quick curl test:")
        self.stdout.write(
            f"""  curl -s -w "\\n%{{http_code}}" -X POST \\
    http://{server_ip}:8000/api/iot/ingest/ \\
    -H "Content-Type: application/json" \\
    -H "X-Device-Key: {api_key}" \\
    -d '{{"device_serial":"{DEVICE_SERIAL}","measurements":{{"temperature":24.5,"humidity":51.0,"barometric_pressure":1013.2}}}}'\n"""
        )
        self.stdout.write("Dashboard login:")
        self.stdout.write(f"  http://localhost:3000/sign-in")
        self.stdout.write(f"  Email   : {DEMO_OWNER_EMAIL}")
        self.stdout.write(f"  Password: demo12345\n")

    def handle(self, *args, **options):
        rotate = options["rotate_key"]
        now    = timezone.now()

        # ── 1. Ensure demo company + owner exist ──────────────────────────────
        company = Company.objects.filter(name=DEMO_COMPANY_NAME).first()
        if not company:
            self.stdout.write(
                self.style.WARNING(
                    "Demo company not found. Run `python manage.py seed_demo` first."
                )
            )
            company = Company.objects.create(name=DEMO_COMPANY_NAME, is_demo=True)
            User.objects.create_user(
                email=DEMO_OWNER_EMAIL,
                password="demo12345",
                company=company,
                role="owner",
                first_name="Demo",
                last_name="Owner",
            )
            self.stdout.write(self.style.SUCCESS(
                f"Created minimal demo company + {DEMO_OWNER_EMAIL}."
            ))

        # ── 2. DeviceType ─────────────────────────────────────────────────────
        dtype, dt_created = DeviceType.objects.get_or_create(
            slug=DEVICE_TYPE_SLUG,
            defaults={
                "name":                 "ESP32 BME280",
                "ingest_adapter":       "generic_http",
                "measurement_schema":   MEASUREMENT_SCHEMA,
                "visualization_config": VISUALIZATION_CONFIG,
                "ai_config":            AI_CONFIG,
            },
        )
        if dt_created:
            self.stdout.write(self.style.SUCCESS(f"DeviceType '{DEVICE_TYPE_SLUG}' created."))
        else:
            self.stdout.write(f"DeviceType '{DEVICE_TYPE_SLUG}' already exists.")

        # ── 3. Project ────────────────────────────────────────────────────────
        project, p_created = Project.objects.get_or_create(
            company=company,
            name=PROJECT_NAME,
            defaults={"location": "Office / Lab", "status": "healthy"},
        )
        if p_created:
            self.stdout.write(self.style.SUCCESS(f"Project '{PROJECT_NAME}' created."))
        else:
            self.stdout.write(f"Project '{PROJECT_NAME}' already exists.")

        # ── 4. Device ─────────────────────────────────────────────────────────
        device = Device.objects.filter(serial_number=DEVICE_SERIAL).first()

        if device and not rotate:
            self.stdout.write(
                self.style.WARNING(
                    f"Device '{DEVICE_SERIAL}' already registered. "
                    "Pass --rotate-key to issue a new API key."
                )
            )
            self.stdout.write(
                "(API key cannot be retrieved — it is hashed. "
                "Use --rotate-key to get a new one.)"
            )
            self._print_config(api_key="<run with --rotate-key to get key>")
            return

        if device and rotate:
            raw = Device.generate_api_key()
            device.set_api_key(raw)
            device.save(update_fields=["api_key_hash"])
            self.stdout.write(self.style.SUCCESS(f"API key rotated for '{DEVICE_SERIAL}'."))
        else:
            raw = Device.generate_api_key()
            device = Device(
                serial_number    = DEVICE_SERIAL,
                display_name     = DEVICE_NAME,
                model_name       = "ESP32 + BME280",
                vendor           = "Espressif / Bosch",
                device_type      = dtype,
                project          = project,
                connection_mode  = "push",
                onboarding_state = "active",
                battery          = 100,
                signal_strength  = -50,
                status           = "offline",
                last_seen        = None,
                first_seen_at    = now,
                activated_at     = now,
                tags             = ["demo", "esp32", "bme280", "environment"],
            )
            device.set_api_key(raw)
            device.save()
            self.stdout.write(self.style.SUCCESS(
                f"Device '{DEVICE_SERIAL}' created (id={device.pk})."
            ))

        # ── 5. Threshold rules ────────────────────────────────────────────────
        rules = [
            ("temperature", "gt", 30.0, "warning"),
            ("temperature", "gt", 35.0, "critical"),
            ("humidity",    "lt", 15.0, "warning"),
        ]
        for mk, op, val, sev in rules:
            _, created = ThresholdRule.objects.get_or_create(
                company=company,
                project=project,
                device=device,
                measurement_key=mk,
                operator=op,
                threshold_value=val,
                defaults={"severity": sev, "is_active": True},
            )
            if created:
                self.stdout.write(
                    self.style.SUCCESS(f"ThresholdRule: {mk} {op} {val} → {sev}")
                )

        # ── 6. Print config ───────────────────────────────────────────────────
        self._print_config(api_key=raw)
