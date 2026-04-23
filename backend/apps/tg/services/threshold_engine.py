"""
Evaluate threshold rules against telemetry measurements.
Creates Alert rows and dedupes using ThresholdRule.dedupe_window_seconds.
"""
from __future__ import annotations

from datetime import timedelta
from typing import TYPE_CHECKING

from django.db.models import Q
from django.utils import timezone

if TYPE_CHECKING:
    from apps.tg.models import Device, TelemetryReading


def _compare(op: str, actual: float, threshold: float) -> bool:
    if op == "gt":
        return actual > threshold
    if op == "gte":
        return actual >= threshold
    if op == "lt":
        return actual < threshold
    if op == "lte":
        return actual <= threshold
    if op == "eq":
        return actual == threshold
    return False


def evaluate_telemetry_for_alerts(reading: TelemetryReading) -> list:
    from apps.tg.models import Alert, Device, ThresholdRule

    device: Device = reading.device
    company = device.project.company
    project = device.project
    asset = device.asset
    now = timezone.now()

    rules = ThresholdRule.objects.filter(company=company, is_active=True).filter(
        Q(device=device)
        | Q(asset=asset, device__isnull=True)
        | Q(project=project, asset__isnull=True, device__isnull=True)
        | Q(
            device_type=device.device_type,
            project__isnull=True,
            asset__isnull=True,
            device__isnull=True,
        )
    )

    created = []
    measurements = reading.measurements or {}

    for rule in rules.distinct():
        key = rule.measurement_key
        if key not in measurements:
            continue
        try:
            actual = float(measurements[key])
        except (TypeError, ValueError):
            continue
        if not _compare(rule.operator, actual, float(rule.threshold_value)):
            continue

        window_start = now - timedelta(seconds=rule.dedupe_window_seconds)
        recent = Alert.objects.filter(
            device=device,
            measurement_key=key,
            status="new",
            created_at__gte=window_start,
        ).exists()
        if recent:
            continue

        op_sym = {"gt": ">", "gte": "≥", "lt": "<", "lte": "≤", "eq": "="}.get(
            rule.operator, rule.operator
        )
        title = f"{key} {op_sym} {rule.threshold_value} (actual {actual})"
        alert = Alert.objects.create(
            company=company,
            project=project,
            asset=asset,
            device=device,
            severity=rule.severity,
            title=title[:255],
            message=f"Rule #{rule.id} breached for {device.serial_number}.",
            measurement_key=key,
            actual_value=actual,
            threshold_value=rule.threshold_value,
            status="new",
        )
        from apps.tg.services.smart_alert_engine import attach_threshold_metadata

        attach_threshold_metadata(
            alert,
            reasoning=f"Triggered by threshold rule #{rule.id} ({key} {op_sym} {rule.threshold_value}).",
        )
        created.append(alert)
        # Async: email notifications
        try:
            from apps.tg.tasks import send_alert_email_task
            send_alert_email_task.delay(alert.pk)
        except Exception:
            pass
        # Async: outgoing webhooks
        try:
            from apps.tg.services.webhook_service import fire_alert_webhooks
            fire_alert_webhooks(alert)
        except Exception:
            pass
        # Notification channels (Slack, Teams, etc.)
        try:
            from apps.tg.services.notification_channels import fire_alert_to_channels
            fire_alert_to_channels(alert)
        except Exception:
            pass

    return created
