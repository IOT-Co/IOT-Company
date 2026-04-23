"""
Smart alert metadata, deduplication keys, and non-threshold alert creation.
"""
from __future__ import annotations

from datetime import timedelta
from typing import TYPE_CHECKING

from django.db import transaction
from django.utils import timezone

from apps.tg.services.anomaly_detection import AnomalyCandidate

if TYPE_CHECKING:
    from apps.tg.models import Alert, Device


def _dedupe_bucket(ts, minutes: int = 60) -> str:
    return ts.strftime("%Y%m%d%H") if minutes >= 60 else ts.strftime("%Y%m%d%H%M")


@transaction.atomic
def attach_threshold_metadata(alert: Alert, reasoning: str | None = None) -> None:
    from apps.tg.models import SmartAlertMetadata

    if SmartAlertMetadata.objects.filter(alert=alert).exists():
        return
    SmartAlertMetadata.objects.create(
        alert=alert,
        source_type="threshold",
        reasoning=reasoning
        or "Triggered by configured threshold rule breach on live telemetry.",
        dedupe_key=f"threshold:{alert.device_id}:{alert.measurement_key}:{alert.created_at.isoformat()[:16]}",
        escalation_level=0,
    )


@transaction.atomic
def create_anomaly_alert(
    device: Device,
    candidate: AnomalyCandidate,
    *,
    measurement_key: str,
    dedupe_key: str,
    escalation_level: int = 0,
) -> Alert | None:
    from apps.tg.models import Alert, SmartAlertMetadata

    project = device.project
    company = project.company
    asset = device.asset

    window_start = timezone.now() - timedelta(minutes=90)
    if SmartAlertMetadata.objects.filter(
        dedupe_key=dedupe_key,
        alert__device=device,
        alert__status__in=("new", "acknowledged"),
        alert__created_at__gte=window_start,
    ).exists():
        return None

    title = candidate.summary[:200] if candidate.summary else "Monitoring pattern deviation"
    alert = Alert.objects.create(
        company=company,
        project=project,
        asset=asset,
        device=device,
        severity=candidate.severity,
        title=title,
        message=candidate.summary[:2000],
        measurement_key=measurement_key[:64],
        actual_value=candidate.actual_value,
        threshold_value=candidate.baseline_value,
        status="new",
    )
    SmartAlertMetadata.objects.create(
        alert=alert,
        source_type="anomaly",
        reasoning="Triggered by statistical deviation from recent baseline behaviour.",
        dedupe_key=dedupe_key,
        escalation_level=escalation_level,
    )
    return alert


@transaction.atomic
def create_predictive_alert(
    device: Device,
    *,
    title: str,
    message: str,
    severity: str,
    dedupe_key: str,
) -> Alert | None:
    from apps.tg.models import Alert, SmartAlertMetadata

    project = device.project
    from apps.tg.models import SmartAlertMetadata as SM

    window_start = timezone.now() - timedelta(hours=6)
    if SM.objects.filter(
        dedupe_key=dedupe_key,
        alert__device=device,
        alert__created_at__gte=window_start,
    ).exists():
        return None
    alert = Alert.objects.create(
        company=project.company,
        project=project,
        asset=device.asset,
        device=device,
        severity=severity,
        title=title[:255],
        message=message[:2000],
        measurement_key="",
        status="new",
    )
    SmartAlertMetadata.objects.create(
        alert=alert,
        source_type="predictive",
        reasoning="Triggered by projected trend relative to configured limits (estimate, not a certainty).",
        dedupe_key=dedupe_key,
        escalation_level=0,
    )
    return alert


@transaction.atomic
def create_device_health_alert(
    device: Device,
    *,
    title: str,
    message: str,
    severity: str,
    dedupe_key: str,
) -> Alert | None:
    from apps.tg.models import Alert, SmartAlertMetadata

    project = device.project
    from apps.tg.models import SmartAlertMetadata as SM

    window_start = timezone.now() - timedelta(hours=12)
    if SM.objects.filter(
        dedupe_key=dedupe_key,
        alert__device=device,
        alert__created_at__gte=window_start,
    ).exists():
        return None
    alert = Alert.objects.create(
        company=project.company,
        project=project,
        asset=device.asset,
        device=device,
        severity=severity,
        title=title[:255],
        message=message[:2000],
        status="new",
    )
    SmartAlertMetadata.objects.create(
        alert=alert,
        source_type="device_health",
        reasoning=message[:500],
        dedupe_key=dedupe_key,
        escalation_level=0,
    )
    return alert


def anomaly_dedupe_key(device_id: int, key: str, anomaly_type: str, ts) -> str:
    return f"anomaly:{device_id}:{key}:{anomaly_type}:{_dedupe_bucket(ts)}"
