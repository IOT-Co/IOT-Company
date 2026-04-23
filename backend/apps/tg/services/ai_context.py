"""
Compact, token-efficient context dicts for OpenAI prompts (deterministic aggregation only).
"""
from __future__ import annotations

import json
from datetime import timedelta
from typing import TYPE_CHECKING, Any

from django.db.models import Count, Q
from django.utils import timezone

if TYPE_CHECKING:
    from apps.tg.models import Alert, Project, User


def _trend_snippet_for_devices(project, period_start, period_end, device_ids: list[int]) -> str:
    from apps.tg.models import TelemetryReading

    if not device_ids:
        return "No devices in scope."
    parts = []
    for did in device_ids[:3]:
        r1 = (
            TelemetryReading.objects.filter(
                device_id=did,
                timestamp__gte=period_start,
                timestamp__lte=period_end,
            )
            .order_by("timestamp")
            .first()
        )
        r2 = (
            TelemetryReading.objects.filter(
                device_id=did,
                timestamp__gte=period_start,
                timestamp__lte=period_end,
            )
            .order_by("-timestamp")
            .first()
        )
        if not r1 or not r2 or r1.id == r2.id:
            continue
        m1, m2 = r1.measurements or {}, r2.measurements or {}
        common = set(m1.keys()) & set(m2.keys())
        if not common:
            continue
        k = sorted(common)[0]
        try:
            v1, v2 = float(m1[k]), float(m2[k])
            parts.append(f"device_id {did} {k}: {v1:.4g} → {v2:.4g} (delta {v2 - v1:.4g})")
        except (TypeError, ValueError):
            continue
    if not parts:
        return "Insufficient paired readings in range for compact trend comparison."
    return "; ".join(parts[:4])


def build_monitoring_summary_context(
    scope: str,
    project: Project,
    asset,
    device,
    period_start,
    period_end,
) -> dict[str, Any]:
    from apps.tg.models import Alert, AnomalyEvent, Device, TelemetryReading

    dev_q = Device.objects.filter(project=project)
    if asset:
        dev_q = dev_q.filter(asset=asset)
    if device:
        dev_q = dev_q.filter(pk=device.pk)
    device_count = dev_q.count()
    device_ids = list(dev_q.values_list("id", flat=True)[:50])

    readings = TelemetryReading.objects.filter(
        device_id__in=device_ids if device_ids else [],
        timestamp__gte=period_start,
        timestamp__lte=period_end,
    )
    if not device_ids:
        readings = TelemetryReading.objects.none()
    reading_count = readings.count()

    alerts = Alert.objects.filter(
        project=project,
        created_at__gte=period_start,
        created_at__lte=period_end,
    )
    if asset:
        alerts = alerts.filter(asset=asset)
    if device:
        alerts = alerts.filter(device=device)

    critical_count = alerts.filter(severity__iexact="critical").count()
    warning_count = alerts.filter(
        Q(severity__iexact="warning") | Q(severity__iexact="warn")
    ).count()
    alert_count = alerts.count()
    open_alerts = alerts.exclude(status="resolved").count()
    top_alerts = list(alerts.order_by("-created_at").values("title", "severity", "status")[:8])

    anq = AnomalyEvent.objects.filter(
        project=project,
        detected_at__gte=period_start,
        detected_at__lte=period_end,
    )
    if asset:
        anq = anq.filter(asset=asset)
    if device:
        anq = anq.filter(device=device)
    anomaly_count = anq.count()
    anomaly_open = anq.filter(status="open").count()
    top_anomalies = list(
        anq.order_by("-detected_at").values(
            "measurement_key", "severity", "summary", "status", "detected_at"
        )[:6]
    )

    min_row = dev_q.order_by("battery").values_list("battery", flat=True).first()
    min_battery = min_row if min_row is not None else None

    trend = _trend_snippet_for_devices(project, period_start, period_end, device_ids)

    return {
        "scope": scope,
        "project": {"id": project.id, "name": project.name, "location": project.location or ""},
        "asset": {"id": asset.id, "name": asset.name} if asset else None,
        "device": (
            {
                "id": device.id,
                "serial": device.serial_number,
                "display_name": device.display_name or "",
            }
            if device
            else None
        ),
        "period": {
            "start": period_start.isoformat(),
            "end": period_end.isoformat(),
        },
        "devices_in_scope": device_count,
        "readings_in_period": reading_count,
        "alerts": {
            "total": alert_count,
            "open_in_period": open_alerts,
            "critical": critical_count,
            "warning": warning_count,
            "recent": top_alerts,
        },
        "anomalies": {
            "total": anomaly_count,
            "open": anomaly_open,
            "recent": [
                {**r, "detected_at": r["detected_at"].isoformat() if r.get("detected_at") else None}
                for r in top_anomalies
            ],
        },
        "min_battery_percent_in_scope": min_battery,
        "trend_note": trend,
    }


def build_alert_explanation_context(alert: Alert) -> dict[str, Any]:
    from apps.tg.models import Alert as AlertModel, TelemetryReading

    device = alert.device
    project = alert.project
    asset = alert.asset
    sm = getattr(alert, "smart_metadata", None)

    readings_note = []
    if device and alert.measurement_key:
        qs = TelemetryReading.objects.filter(device=device).order_by("-timestamp")[:8]
        for r in qs:
            m = r.measurements or {}
            if alert.measurement_key in m:
                try:
                    readings_note.append(
                        {
                            "timestamp": r.timestamp.isoformat(),
                            "value": float(m[alert.measurement_key]),
                        }
                    )
                except (TypeError, ValueError):
                    pass
        readings_note = readings_note[:5]

    related = []
    if device:
        rq = (
            AlertModel.objects.filter(device=device)
            .exclude(pk=alert.pk)
            .order_by("-created_at")
            .values("title", "severity", "created_at", "measurement_key")[:5]
        )
        related = [
            {**x, "created_at": x["created_at"].isoformat() if x.get("created_at") else None}
            for x in rq
        ]

    return {
        "alert": {
            "id": alert.id,
            "title": alert.title,
            "message": (alert.message or "")[:2000],
            "severity": alert.severity,
            "status": alert.status,
            "measurement_key": alert.measurement_key or "",
            "actual_value": alert.actual_value,
            "threshold_value": alert.threshold_value,
            "created_at": alert.created_at.isoformat(),
        },
        "smart_metadata": (
            {
                "source_type": sm.source_type,
                "reasoning": (sm.reasoning or "")[:1500],
            }
            if sm
            else None
        ),
        "device": (
            {
                "id": device.id,
                "serial": device.serial_number,
                "display_name": device.display_name or "",
            }
            if device
            else None
        ),
        "project": (
            {"id": project.id, "name": project.name}
            if project
            else None
        ),
        "asset": (
            {"id": asset.id, "name": asset.name}
            if asset
            else None
        ),
        "recent_readings_for_key": readings_note,
        "related_alerts": related,
    }


def build_report_draft_context(
    project: Project,
    date_from,
    date_to,
    asset_id: int | None,
    device_id: int | None,
) -> dict[str, Any]:
    from apps.tg.models import Alert, AnomalyEvent, Device, MonitoringNote, PredictiveInsight, TelemetryReading

    devices = Device.objects.filter(project=project)
    if asset_id:
        devices = devices.filter(asset_id=asset_id)
    if device_id:
        devices = devices.filter(id=device_id)

    readings = TelemetryReading.objects.filter(device__in=devices)
    if date_from:
        readings = readings.filter(timestamp__gte=date_from)
    if date_to:
        readings = readings.filter(timestamp__lte=date_to)

    stats = readings.aggregate(cnt=Count("id"))
    alert_qs = Alert.objects.filter(project=project)
    if asset_id:
        alert_qs = alert_qs.filter(asset_id=asset_id)
    if device_id:
        alert_qs = alert_qs.filter(device_id=device_id)
    if date_from:
        alert_qs = alert_qs.filter(created_at__gte=date_from)
    if date_to:
        alert_qs = alert_qs.filter(created_at__lte=date_to)

    an_qs = AnomalyEvent.objects.filter(project=project)
    pr_qs = PredictiveInsight.objects.filter(project=project)
    if device_id:
        an_qs = an_qs.filter(device_id=device_id)
        pr_qs = pr_qs.filter(device_id=device_id)
    if asset_id:
        an_qs = an_qs.filter(asset_id=asset_id)
        pr_qs = pr_qs.filter(asset_id=asset_id)
    if date_from:
        an_qs = an_qs.filter(detected_at__gte=date_from)
        pr_qs = pr_qs.filter(generated_at__gte=date_from)
    if date_to:
        an_qs = an_qs.filter(detected_at__lte=date_to)
        pr_qs = pr_qs.filter(generated_at__lte=date_to)

    notes_q = MonitoringNote.objects.filter(project=project).order_by("-created_at")[:15]
    notes = [{"created_at": n.created_at.isoformat(), "body": (n.body or "")[:500]} for n in notes_q]

    from apps.tg.services.device_health import compute_device_health

    health_rows = []
    for dev in devices.order_by("serial_number")[:40]:
        h = compute_device_health(dev)
        health_rows.append(
            {
                "serial": dev.serial_number,
                "state": h["state"],
                "reasons": (h.get("reasons") or [])[:3],
            }
        )

    return {
        "project": {"id": project.id, "name": project.name, "location": project.location or ""},
        "filters": {
            "date_from": date_from.isoformat() if date_from else None,
            "date_to": date_to.isoformat() if date_to else None,
            "asset_id": asset_id,
            "device_id": device_id,
        },
        "devices_in_scope": devices.count(),
        "readings_in_range": stats["cnt"] or 0,
        "alerts_in_range": alert_qs.count(),
        "alerts_by_severity": {
            "critical": alert_qs.filter(severity__iexact="critical").count(),
            "warning": alert_qs.filter(
                Q(severity__iexact="warning") | Q(severity__iexact="warn")
            ).count(),
        },
        "anomaly_events_in_range": an_qs.count(),
        "predictive_at_risk": pr_qs.filter(risk_level="at_risk").count(),
        "recent_alert_titles": list(alert_qs.order_by("-created_at").values_list("title", flat=True)[:12]),
        "notes": notes,
        "device_health_snapshot": health_rows,
    }


def build_assistant_llm_context(user: User, project_id: int | None, question: str) -> dict[str, Any]:
    from apps.tg.models import Alert, AnomalyEvent, Device, Project

    from apps.tg.services.device_health import compute_device_health

    cid = user.company_id
    now = timezone.now()
    week_start = now - timedelta(days=7)

    pq = Project.objects.all()
    if cid and not user.is_superuser:
        pq = pq.filter(company_id=cid)
    if project_id:
        pq = pq.filter(pk=project_id)
    projects = [{"id": i, "name": n} for i, n in pq.values_list("id", "name")[:30]]

    aq = Alert.objects.filter(status__in=("new", "acknowledged"))
    if cid and not user.is_superuser:
        aq = aq.filter(company_id=cid)
    if project_id:
        aq = aq.filter(project_id=project_id)
    open_alert_count = aq.count()
    recent_alert_titles = list(aq.order_by("-created_at").values_list("title", flat=True)[:8])

    anq = AnomalyEvent.objects.filter(status="open")
    if project_id:
        anq = anq.filter(project_id=project_id)
    elif cid and not user.is_superuser:
        anq = anq.filter(project__company_id=cid)
    anomaly_open = anq.count()

    dq = Device.objects.all()
    if cid and not user.is_superuser:
        dq = dq.filter(project__company_id=cid)
    if project_id:
        dq = dq.filter(project_id=project_id)

    device_total = dq.count()
    health_counts = {"healthy": 0, "warning": 0, "critical": 0, "offline": 0}
    attention_devices: list[dict[str, Any]] = []
    for dev in dq.select_related("project")[:120]:
        h = compute_device_health(dev)
        st = h["state"]
        if st in health_counts:
            health_counts[st] += 1
        if st in ("warning", "critical", "offline"):
            attention_devices.append(
                {
                    "serial": dev.serial_number,
                    "project": dev.project.name if dev.project_id else "",
                    "state": st,
                    "reasons": (h.get("reasons") or [])[:2],
                }
            )
    attention_devices = attention_devices[:15]

    week_alerts = Alert.objects.filter(created_at__gte=week_start)
    if cid and not user.is_superuser:
        week_alerts = week_alerts.filter(company_id=cid)
    if project_id:
        week_alerts = week_alerts.filter(project_id=project_id)
    week_alert_count = week_alerts.count()

    return {
        "user_question": question[:2000],
        "context_scope": "project" if project_id else "workspace",
        "project_filter_id": project_id,
        "projects_visible": projects,
        "open_alerts": {
            "count": open_alert_count,
            "recent_titles": recent_alert_titles,
            "new_in_last_7_days": week_alert_count,
        },
        "open_anomalies": {"count": anomaly_open},
        "devices": {
            "total_in_scope": device_total,
            "health_summary": health_counts,
            "needing_attention": attention_devices,
        },
        "time_reference_utc": now.isoformat(),
        "instruction": "Answer using only this JSON. If something is not in the data, say you do not have that information.",
    }


def context_as_user_json(ctx: dict[str, Any]) -> str:
    return json.dumps(ctx, default=str, ensure_ascii=False)
