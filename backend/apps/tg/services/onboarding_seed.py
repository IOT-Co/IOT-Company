"""Idempotent sample project/asset/device/readings for onboarding (no hardware)."""

from __future__ import annotations

import random
from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from apps.tg.models import Asset, Device, DeviceType, Project, TelemetryReading, User


def seed_sample_for_company(user: User) -> dict:
    """
    Creates 'Getting started' project with one asset, one device, and synthetic readings.
    Returns { created: bool, project_id, device_id, plain_api_key? }.
    """
    if not user.company_id:
        raise ValueError("User has no company.")
    company_id = user.company_id

    with transaction.atomic():
        existing = Project.objects.filter(
            company_id=company_id, name="Getting started"
        ).first()
        if existing:
            dev = Device.objects.filter(project=existing).first()
            return {
                "created": False,
                "project_id": existing.id,
                "device_id": dev.id if dev else None,
                "plain_api_key": None,
            }

        dt = DeviceType.objects.order_by("id").first()
        if not dt:
            raise ValueError("No device types in database; run migrations and seed device types.")

        project = Project.objects.create(
            company_id=company_id,
            name="Getting started",
            location="Sample",
            status="healthy",
            description="Sample data for onboarding — replace with your real project.",
        )
        asset = Asset.objects.create(
            project=project,
            name="Primary structure",
            asset_type="sample",
        )
        raw = Device.generate_api_key()
        now_ts = timezone.now()
        device = Device(
            serial_number=f"TG-SAMPLE-{user.id}",
            model_name="TG-SAMPLE",
            device_type=dt,
            project=project,
            asset=asset,
            battery=92,
            signal_strength=-58,
            status="online",
            last_seen=now_ts,
            onboarding_state="active",
            first_seen_at=now_ts,
            activated_at=now_ts,
        )
        device.set_api_key(raw)
        device.save()

        key = "pressure_kpa"
        mlist = dt.measurement_schema.get("measurements") or []
        if mlist and isinstance(mlist[0], dict) and mlist[0].get("key"):
            key = str(mlist[0]["key"])

        now = timezone.now()
        base = 100.0
        for i in range(48):
            TelemetryReading.objects.create(
                device=device,
                timestamp=now - timedelta(minutes=i * 30),
                measurements={key: base + random.uniform(-2, 2)},
                battery=90 - (i % 5),
                signal_strength=-60 - (i % 3),
                ingest_source="sample",
            )

        return {
            "created": True,
            "project_id": project.id,
            "device_id": device.id,
            "plain_api_key": raw,
        }
