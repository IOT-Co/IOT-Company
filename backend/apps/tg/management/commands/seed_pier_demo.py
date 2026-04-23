"""
Seed a Port Monitoring — Pier Health Monitoring demo project into the existing demo company.
Run: python manage.py seed_pier_demo
Idempotent: skips if the pier project already exists.
"""
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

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
from apps.tg.services.device_type_canonical import canonical_for_slug

DEMO_COMPANY_NAME = "TESTOGAUGE Demo Corp"
PIER_PROJECT_NAME = "Harbour Pier — Section A"

PIER_DEVICE_TYPES = [
    ("accelerometer", "Accelerometer"),
    ("tiltmeter", "Tiltmeter"),
    ("strain_gauge", "Strain gauge"),
    ("weather_station", "Weather station"),
    ("piezometer", "Piezometer"),
    ("crack_meter", "Crack meter"),
]

# (serial, type_slug, asset_name)
PIER_DEVICES = [
    ("TG-ACCEL-001", "accelerometer", "Main Deck"),
    ("TG-ACCEL-002", "accelerometer", "Pile Cap North"),
    ("TG-TILT-501", "tiltmeter", "Pile Cap North"),
    ("TG-TILT-502", "tiltmeter", "Pile Cap South"),
    ("TG-STRAIN-301", "strain_gauge", "Main Deck"),
    ("TG-STRAIN-302", "strain_gauge", "Longitudinal Beam"),
    ("TG-WEATHER-001", "weather_station", "Control Station"),
    ("TG-PIEZO-401", "piezometer", "Seabed Foundation"),
    ("TG-CRACK-101", "crack_meter", "Main Deck"),
    ("TG-CRACK-102", "crack_meter", "Longitudinal Beam"),
]

# Initial telemetry readings per device type (first measurement key → value)
INITIAL_READINGS = {
    "accelerometer": {"acceleration_x": 0.12, "acceleration_y": 0.09, "acceleration_z": 9.82},
    "tiltmeter": {"tilt_x": 1.4, "tilt_y": 0.7},
    "strain_gauge": {"strain": 128.5},
    "weather_station": {"temperature": 14.2, "humidity": 78.0, "wind_speed": 8.3, "barometric_pressure": 1013.2},
    "piezometer": {"pressure": 62.1, "temperature": 9.8},
    "crack_meter": {"crack_width": 0.18},
}


class Command(BaseCommand):
    help = "Seed pier health monitoring demo project into the demo company."

    def handle(self, *args, **options):
        company = Company.objects.filter(name=DEMO_COMPANY_NAME).first()
        if not company:
            self.stdout.write(
                self.style.ERROR(
                    f'Demo company "{DEMO_COMPANY_NAME}" not found. Run seed_demo first.'
                )
            )
            return

        if Project.objects.filter(company=company, name=PIER_PROJECT_NAME).exists():
            self.stdout.write(self.style.WARNING(f'"{PIER_PROJECT_NAME}" already seeded; skipping.'))
            return

        # Ensure device types exist (idempotent: get_or_create by slug)
        types: dict[str, DeviceType] = {}
        for slug, name in PIER_DEVICE_TYPES:
            c = canonical_for_slug(slug)
            dt, created = DeviceType.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "measurement_schema": c["measurement_schema"],
                    "visualization_config": c["visualization_config"],
                    "ai_config": c["ai_config"],
                },
            )
            if not created:
                # Refresh canonical config for pre-existing types
                DeviceType.objects.filter(pk=dt.pk).update(
                    measurement_schema=c["measurement_schema"],
                    visualization_config=c["visualization_config"],
                    ai_config=c["ai_config"],
                )
                dt.refresh_from_db()
            types[slug] = dt
            action = "created" if created else "updated"
            self.stdout.write(f"  DeviceType {slug} {action}.")

        project = Project.objects.create(
            company=company,
            name=PIER_PROJECT_NAME,
            location="Harbour District, Port City",
            status="warning",
        )
        self.stdout.write(self.style.SUCCESS(f'Project created: "{PIER_PROJECT_NAME}"'))

        asset_names = {"Main Deck", "Pile Cap North", "Pile Cap South", "Longitudinal Beam", "Control Station", "Seabed Foundation"}
        assets: dict[str, object] = {}
        for aname in asset_names:
            assets[aname] = Asset.objects.create(project=project, name=aname, asset_type="structure")

        now = timezone.now()
        keys_out = []
        for serial, tslug, aname in PIER_DEVICES:
            raw = Device.generate_api_key()
            d = Device(
                serial_number=serial,
                model_name=f"TG-{tslug.upper()}-COASTAL",
                device_type=types[tslug],
                project=project,
                asset=assets[aname],
                battery=91,
                signal_strength=-58,
                status="online",
                last_seen=now,
                onboarding_state="active",
                first_seen_at=now,
                activated_at=now,
            )
            d.set_api_key(raw)
            d.save()
            keys_out.append((serial, raw))

            measurements = INITIAL_READINGS.get(tslug, {"value": 0.0})
            TelemetryReading.objects.create(
                device=d,
                timestamp=now - timedelta(minutes=3),
                measurements=measurements,
                battery=d.battery,
                signal_strength=d.signal_strength,
                ingest_source="seed",
            )

        # Threshold: alert if wind speed exceeds 20 m/s
        weather = Device.objects.get(serial_number="TG-WEATHER-001")
        ThresholdRule.objects.create(
            company=company,
            project=project,
            device=weather,
            measurement_key="wind_speed",
            operator="gt",
            threshold_value=20.0,
            severity="warning",
        )

        # Threshold: alert if crack width exceeds 0.5 mm
        crack = Device.objects.get(serial_number="TG-CRACK-101")
        ThresholdRule.objects.create(
            company=company,
            project=project,
            device=crack,
            measurement_key="crack_width",
            operator="gt",
            threshold_value=0.5,
            severity="critical",
        )

        # Threshold: alert if vibration acceleration exceeds 2.0 m/s²
        accel = Device.objects.get(serial_number="TG-ACCEL-001")
        ThresholdRule.objects.create(
            company=company,
            project=project,
            device=accel,
            measurement_key="acceleration_x",
            operator="gt",
            threshold_value=2.0,
            severity="warning",
        )

        # Seed a warning alert for elevated tilt
        tilt = Device.objects.get(serial_number="TG-TILT-501")
        Alert.objects.create(
            company=company,
            project=project,
            asset=tilt.asset,
            device=tilt,
            severity="warning",
            title="Elevated tilt detected on Pile Cap North",
            message="TG-TILT-501 tilt_x reading has exceeded baseline by 0.9 mrad. Monitor closely.",
            measurement_key="tilt_x",
            actual_value=1.4,
            threshold_value=0.5,
            status="new",
        )

        self.stdout.write(self.style.SUCCESS("Pier demo seed complete."))
        self.stdout.write("Device API keys:")
        for serial, key in keys_out:
            self.stdout.write(f"  {serial}: {key}")
