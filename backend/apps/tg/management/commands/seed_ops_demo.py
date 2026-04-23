"""
Operational demo data for admin / provisioning workflows (coexists with seed_demo).

Serial numbers use the TG-OPS-* prefix so they do not collide with seed_demo devices
(TG-PIEZO-118, TG-CRACK-021, etc.) on the same database.

Run: python manage.py seed_ops_demo
"""

from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.tg.models import Asset, Company, Device, DeviceType, Project, TelemetryReading
from apps.tg.services.device_lifecycle import (
    acknowledge_device_credentials,
    issue_device_credentials,
    retire_device,
)
from apps.tg.services.device_type_canonical import canonical_for_slug


class Command(BaseCommand):
    help = "Seed ops-focused company, projects, assets, device types, and multi-state devices."

    def handle(self, *args, **options):
        if Company.objects.filter(name="TESTOGAUGE Ops Demo").exists():
            self.stdout.write(self.style.WARNING("Ops demo already present; skipping."))
            return

        company = Company.objects.create(
            name="TESTOGAUGE Ops Demo",
            is_demo=True,
            status="active",
            contact_email="ops-demo@testogauge.local",
            contact_phone="+1-555-0100",
            internal_notes="Internal ops training tenant. Safe to delete.",
        )

        p1 = Project.objects.create(
            company=company,
            name="Harbor Retaining Wall",
            location="Port District",
            operational_status="active",
            status="healthy",
            description="Primary monitoring program.",
        )
        p2 = Project.objects.create(
            company=company,
            name="Uptown Tower (paused)",
            location="Metro City",
            operational_status="on_hold",
            status="warning",
            description="Client hold — devices still on fleet.",
        )

        a1 = Asset.objects.create(
            project=p1,
            name="Wall Section A",
            asset_type="structure",
            location_label="Chainage 0+120",
            status="active",
        )
        a2 = Asset.objects.create(
            project=p1,
            name="Wall Section B",
            asset_type="structure",
            location_label="Chainage 0+240",
            status="active",
        )
        Asset.objects.create(
            project=p2,
            name="Tower core",
            asset_type="structure",
            location_label="Level 12 NE",
            status="active",
        )

        types: dict[str, DeviceType] = {}
        for slug, name in [
            ("piezometer", "Piezometer"),
            ("tiltmeter", "Tiltmeter"),
            ("crack_meter", "Crack meter"),
        ]:
            c = canonical_for_slug(slug)
            types[slug] = DeviceType.objects.create(
                slug=f"ops_{slug}",
                name=f"{name} (ops)",
                measurement_schema=c["measurement_schema"],
                visualization_config=c["visualization_config"],
                ai_config=c["ai_config"],
            )

        now = timezone.now()
        off_m = 90

        # awaiting_first_data: issue + acknowledge (plaintext key not stored after command ends)
        d_demo = Device.objects.create(
            serial_number="TG-OPS-DEMO-001",
            display_name="Ops demo — awaiting first packet",
            model_name="TG-OPS-PRO",
            device_type=types["piezometer"],
            project=p1,
            asset=a1,
            onboarding_state="registered",
            status="offline",
            api_key_hash=None,
        )
        issue_device_credentials(d_demo, None)
        acknowledge_device_credentials(d_demo, None)

        # active + recent telemetry
        raw_tilt = Device.generate_api_key()
        d_tilt = Device(
            serial_number="TG-OPS-TILT-204",
            display_name="Ops tilt — active",
            model_name="TG-TILT-PRO",
            device_type=types["tiltmeter"],
            project=p1,
            asset=a2,
            battery=91,
            signal_strength=-58,
            status="online",
            last_seen=now - timedelta(minutes=5),
            onboarding_state="active",
            first_seen_at=now - timedelta(days=3),
            activated_at=now - timedelta(days=3),
        )
        d_tilt.set_api_key(raw_tilt)
        d_tilt.save()
        self._add_sample_reading(d_tilt, now - timedelta(minutes=5))

        # offline (stale last_seen)
        raw_p = Device.generate_api_key()
        d_piezo = Device(
            serial_number="TG-OPS-PIEZO-118",
            display_name="Ops piezo — offline",
            model_name="TG-PIEZO-PRO",
            device_type=types["piezometer"],
            project=p1,
            asset=a1,
            battery=40,
            signal_strength=-88,
            status="offline",
            last_seen=now - timedelta(minutes=off_m + 30),
            onboarding_state="offline",
            first_seen_at=now - timedelta(days=10),
            activated_at=now - timedelta(days=10),
        )
        d_piezo.set_api_key(raw_p)
        d_piezo.save()
        self._add_sample_reading(d_piezo, d_piezo.last_seen)

        # retired
        raw_c = Device.generate_api_key()
        d_crack = Device(
            serial_number="TG-OPS-CRACK-021",
            display_name="Ops crack — retired",
            model_name="TG-CRACK-PRO",
            device_type=types["crack_meter"],
            project=p2,
            onboarding_state="active",
            status="online",
            last_seen=now - timedelta(days=60),
            first_seen_at=now - timedelta(days=400),
            activated_at=now - timedelta(days=400),
        )
        d_crack.set_api_key(raw_c)
        d_crack.save()
        retire_device(d_crack, None)
        Device.objects.filter(pk=d_crack.pk).update(retired_at=now - timedelta(days=14))

        self.stdout.write(self.style.SUCCESS("Ops demo seed complete."))
        self.stdout.write(f"Company: {company.name} (id={company.pk})")
        self.stdout.write(
            "Sample devices: TG-OPS-DEMO-001 (awaiting_first_data), "
            "TG-OPS-TILT-204 (active), TG-OPS-PIEZO-118 (offline), TG-OPS-CRACK-021 (retired)."
        )

    def _add_sample_reading(self, device: Device, ts):
        schema = device.device_type.measurement_schema or {}
        mk = None
        if schema.get("schema_version") == 1:
            mlist = schema.get("measurements") or []
            if mlist:
                mk = mlist[0].get("key")
        elif isinstance(schema, dict) and schema:
            try:
                mk = next(
                    k
                    for k in schema
                    if k not in ("schema_version", "measurements", "ingest_validation_mode")
                )
            except StopIteration:
                mk = None
        measurements = {mk: 12.3 + (hash(device.serial_number) % 7)} if mk else {"value": 0.0}
        TelemetryReading.objects.create(
            device=device,
            timestamp=ts,
            measurements=measurements,
            battery=device.battery,
            signal_strength=device.signal_strength,
            ingest_source="seed_ops",
        )
