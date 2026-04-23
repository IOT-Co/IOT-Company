"""
Load realistic demo data for TESTOGAUGE (idempotent-ish: skips if demo company exists).
Run: python manage.py seed_demo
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
    User,
)
from apps.tg.services.device_type_canonical import canonical_for_slug

DEMO_COMPANY_NAME = "TESTOGAUGE Demo Corp"
DEMO_OWNER_EMAIL = "owner@testogauge.local"


class Command(BaseCommand):
    help = "Seed demo company, users, projects, devices, readings, thresholds."

    def _ensure_demo_owner_admin_access(self) -> None:
        """Demo owner can sign into Django /admin/ with README password (demo tenant)."""
        # Match by name only: older DBs may have is_demo=False on the seeded company.
        demo = Company.objects.filter(name=DEMO_COMPANY_NAME).first()
        if not demo:
            return
        owner = User.objects.filter(email=DEMO_OWNER_EMAIL, company=demo).first()
        if not owner:
            return

        owner.is_active = True
        owner.is_staff = True
        owner.is_superuser = True
        owner.set_password("demo12345")
        owner.save(
            update_fields=["is_active", "is_staff", "is_superuser", "password"]
        )
        self.stdout.write(
            self.style.SUCCESS(
                f"Demo owner {DEMO_OWNER_EMAIL} synced for /admin/ (password demo12345)."
            )
        )

    def _print_jwt_hint(self) -> None:
        self.stdout.write(
            "JWT (shell, same as POST /api/auth/login/): "
            f"python manage.py obtain_jwt --email {DEMO_OWNER_EMAIL} --password demo12345"
        )

    def handle(self, *args, **options):
        if Company.objects.filter(name=DEMO_COMPANY_NAME).exists():
            self.stdout.write(self.style.WARNING("Demo data already present; skipping."))
            self._ensure_demo_owner_admin_access()
            self._print_jwt_hint()
            return

        company = Company.objects.create(name=DEMO_COMPANY_NAME, is_demo=True)
        owner = User.objects.create_user(
            email=DEMO_OWNER_EMAIL,
            password="demo12345",
            company=company,
            role="owner",
            first_name="Demo",
            last_name="Owner",
        )
        owner.is_staff = True
        owner.is_superuser = True
        owner.save(update_fields=["is_staff", "is_superuser"])
        engineer = User.objects.create_user(
            email="engineer@testogauge.local",
            password="demo12345",
            company=company,
            role="engineer",
            first_name="Field",
            last_name="Engineer",
        )
        self.stdout.write(self.style.SUCCESS(f"Users: {owner.email} / {engineer.email} (password demo12345)"))
        self._print_jwt_hint()

        types = {}
        for slug, name in [
            ("piezometer", "Piezometer"),
            ("inclinometer", "Inclinometer"),
            ("tiltmeter", "Tiltmeter"),
            ("strain_gauge", "Strain gauge"),
            ("crack_meter", "Crack meter"),
            ("data_logger", "Data logger"),
            ("temp_humidity_sensor", "Temp / humidity sensor"),
            ("multi_sensor_node", "Multi-sensor node"),
        ]:
            c = canonical_for_slug(slug)
            types[slug] = DeviceType.objects.create(
                slug=slug,
                name=name,
                measurement_schema=c["measurement_schema"],
                visualization_config=c["visualization_config"],
                ai_config=c["ai_config"],
            )

        projects_data = [
            ("North River Bridge", "Riverton, NA", "healthy"),
            ("Skyline Tower Phase II", "Metro City", "warning"),
            ("East Retaining Wall", "Site 7", "healthy"),
            ("Metro Tunnel Section 4", "Metro City", "degraded"),
            ("Dam Monitoring Zone A", "Highland Reservoir", "healthy"),
        ]
        projects = {}
        for name, loc, st in projects_data:
            projects[name] = Project.objects.create(
                company=company, name=name, location=loc, status=st
            )

        assets_data = [
            ("North River Bridge", "Main Span"),
            ("Skyline Tower Phase II", "Tower Core"),
            ("East Retaining Wall", "Excavation Face B"),
            ("Metro Tunnel Section 4", "Tunnel Segment 12"),
            ("Dam Monitoring Zone A", "Spillway Wall"),
        ]
        assets = {}
        for pname, aname in assets_data:
            assets[aname] = Asset.objects.create(project=projects[pname], name=aname, asset_type="structure")

        device_specs = [
            ("TG-PIEZO-118", "piezometer", "North River Bridge", "Main Span"),
            ("TG-INCL-204", "inclinometer", "Skyline Tower Phase II", "Tower Core"),
            ("TG-TILT-332", "tiltmeter", "East Retaining Wall", "Excavation Face B"),
            ("TG-STRAIN-087", "strain_gauge", "Metro Tunnel Section 4", "Tunnel Segment 12"),
            ("TG-CRACK-021", "crack_meter", "Dam Monitoring Zone A", "Spillway Wall"),
            ("TG-LOGGER-044", "data_logger", "North River Bridge", "Main Span"),
        ]
        keys_out = []
        for serial, tslug, pname, aname in device_specs:
            raw = Device.generate_api_key()
            now_ts = timezone.now()
            d = Device(
                serial_number=serial,
                model_name=f"TG-{tslug.upper()}-PRO",
                device_type=types[tslug],
                project=projects[pname],
                asset=assets[aname],
                battery=88,
                signal_strength=-62,
                status="online",
                last_seen=now_ts,
                onboarding_state="active",
                first_seen_at=now_ts,
                activated_at=now_ts,
            )
            d.set_api_key(raw)
            d.save()
            keys_out.append((serial, raw))

        now = timezone.now()
        for d in Device.objects.filter(project__company=company):
            schema = d.device_type.measurement_schema or {}
            mk = None
            if schema.get("schema_version") == 1:
                mlist = schema.get("measurements") or []
                if mlist:
                    mk = mlist[0].get("key")
            elif isinstance(schema, dict) and schema:
                mk = next(k for k in schema if k not in ("schema_version", "measurements", "ingest_validation_mode"))
            if mk:
                measurements = {mk: 42.5 + (hash(d.serial_number) % 10)}
            else:
                measurements = {"value": 0.0}
            TelemetryReading.objects.create(
                device=d,
                timestamp=now - timedelta(minutes=5),
                measurements=measurements,
                battery=d.battery,
                signal_strength=d.signal_strength,
                ingest_source="seed",
            )

        piezo = Device.objects.get(serial_number="TG-PIEZO-118")
        ThresholdRule.objects.create(
            company=company,
            project=piezo.project,
            device=piezo,
            measurement_key="pressure",
            operator="gt",
            threshold_value=200.0,
            severity="critical",
        )

        Alert.objects.create(
            company=company,
            project=piezo.project,
            asset=piezo.asset,
            device=piezo,
            severity="warning",
            title="Pore pressure approaching design threshold",
            message="Review piezometer TG-PIEZO-118 within 24h.",
            measurement_key="pressure",
            actual_value=187.4,
            threshold_value=200.0,
            status="new",
        )

        self.stdout.write(self.style.SUCCESS("Demo seed complete."))
        self.stdout.write("Device API keys (use X-Device-Key header for ingest):")
        for serial, key in keys_out:
            self.stdout.write(f"  {serial}: {key}")
