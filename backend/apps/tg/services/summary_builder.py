"""
Build MonitoringSummary text from ORM aggregates (deterministic).
"""
from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from django.db.models import Count, Min, Q
from apps.tg.services import summary_templates

if TYPE_CHECKING:
    from apps.tg.models import Project


def build_project_summary_text(
    project: Project,
    period_start: datetime,
    period_end: datetime,
    summary_type: str = "project",
) -> str:
    from apps.tg.models import Alert, AnomalyEvent, Device, TelemetryReading

    devices = Device.objects.filter(project=project)
    device_count = devices.count()
    readings = TelemetryReading.objects.filter(
        device__project=project,
        timestamp__gte=period_start,
        timestamp__lte=period_end,
    )
    reading_count = readings.count()

    alerts = Alert.objects.filter(
        project=project,
        created_at__gte=period_start,
        created_at__lte=period_end,
    )
    critical_count = alerts.filter(severity__iexact="critical").count()
    warning_count = alerts.filter(
        Q(severity__iexact="warning") | Q(severity__iexact="warn")
    ).count()
    alert_count = alerts.count()
    open_alerts = alerts.exclude(status="resolved").count()

    anomalies = AnomalyEvent.objects.filter(
        project=project,
        detected_at__gte=period_start,
        detected_at__lte=period_end,
    )
    anomaly_count = anomalies.count()
    anomaly_open = anomalies.filter(status="open").count()

    bat = devices.aggregate(m=Min("battery"))
    min_battery = bat["m"] if bat["m"] is not None else "—"

    trend_note = _trend_note(readings, devices)
    if summary_type == "weekly":
        alert_sentence = (
            f"{alert_count} alerts were logged in the period."
            if alert_count
            else "No alerts were logged in the period."
        )
        anomaly_sentence = (
            f"{anomaly_count} anomaly events were recorded."
            if anomaly_count
            else "No anomaly events were recorded."
        )
        attention_note = (
            "Review open alerts and any open anomaly events linked to structural instruments."
            if open_alerts or anomaly_open
            else "Continue routine monitoring; no outstanding alert workload from this window."
        )
        return summary_templates.WEEKLY.format(
            project_name=project.name,
            reading_count=reading_count,
            alert_sentence=alert_sentence,
            anomaly_sentence=anomaly_sentence,
            trend_note=trend_note,
            attention_note=attention_note,
        )

    return summary_templates.PROJECT_PERIOD.format(
        project_name=project.name,
        period_start=period_start.isoformat(),
        period_end=period_end.isoformat(),
        reading_count=reading_count,
        device_count=device_count,
        alert_count=alert_count,
        critical_count=critical_count,
        warning_count=warning_count,
        open_alerts=open_alerts,
        anomaly_count=anomaly_count,
        anomaly_open=anomaly_open,
        min_battery=min_battery,
        trend_note=trend_note,
    )


def _trend_note(readings_qs, devices_qs) -> str:
    """Very light heuristic from latest vs first reading per device (aggregate)."""
    from apps.tg.models import TelemetryReading

    if not readings_qs.exists():
        return "Insufficient reading density in this period to characterize trends automatically."
    # Sample up to 3 devices with most readings
    top = (
        readings_qs.values("device_id")
        .annotate(c=Count("id"))
        .order_by("-c")[:3]
    )
    parts = []
    for row in top:
        did = row["device_id"]
        r1 = (
            TelemetryReading.objects.filter(device_id=did)
            .order_by("timestamp")
            .first()
        )
        r2 = (
            TelemetryReading.objects.filter(device_id=did)
            .order_by("-timestamp")
            .first()
        )
        if not r1 or not r2 or r1.id == r2.id:
            continue
        # compare first numeric measurement key common
        m1 = r1.measurements or {}
        m2 = r2.measurements or {}
        common = set(m1.keys()) & set(m2.keys())
        if not common:
            continue
        k = next(iter(sorted(common)))
        try:
            v1 = float(m1[k])
            v2 = float(m2[k])
            delta = v2 - v1
            parts.append(f"device {did} key {k} moved from {v1:.4g} to {v2:.4g} (Δ≈{delta:.4g})")
        except (TypeError, ValueError):
            continue
    if not parts:
        return "Trend comparison across the period did not yield a compact numeric summary."
    return "; ".join(parts[:2]) + "."
