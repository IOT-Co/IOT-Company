"""
Orchestrate anomaly detection and predictive insights after a telemetry reading.
Invoked asynchronously from Celery to keep HTTP ingest fast.
"""
from __future__ import annotations

from datetime import timedelta

from django.db.models import Q
from django.utils import timezone

from apps.tg.services.anomaly_detection import (
    detect_rate_spike,
    detect_short_vs_long_drift,
    detect_sudden_jump,
    detect_sustained_deviation,
    detect_zscore,
    merge_candidates,
)
from apps.tg.services.device_ai_profile import anomaly_type_for_measurement
from apps.tg.services.device_type_effective import ai_params_for_key, effective_ai_config
from apps.tg.services.predictive_engine import build_prediction
from apps.tg.services.smart_alert_engine import (
    anomaly_dedupe_key,
    create_anomaly_alert,
    create_device_health_alert,
    create_predictive_alert,
)


MAX_POINTS = 400


def run_analyze_telemetry_ai(reading_id: int) -> dict:
    from apps.tg.models import (
        AnomalyEvent,
        PredictiveInsight,
        TelemetryReading,
        ThresholdRule,
    )

    reading = (
        TelemetryReading.objects.select_related(
            "device", "device__device_type", "device__project", "device__asset"
        )
        .filter(pk=reading_id)
        .first()
    )
    if not reading:
        return {"ok": False, "error": "missing_reading"}

    device = reading.device
    slug = device.device_type.slug
    eai = effective_ai_config(device)
    measurements = reading.measurements or {}
    feat = eai.get("features") or {}
    keys = list(eai.get("measurement_keys") or [])
    keys = [k for k in keys if k in measurements] or list(measurements.keys())

    created_anomalies = 0
    created_predictions = 0
    alerts_extra = 0

    now = timezone.now()
    since = now - timedelta(days=30)

    for key in keys:
        try:
            float(measurements.get(key))
        except (TypeError, ValueError):
            continue

        qs = (
            TelemetryReading.objects.filter(device=device, timestamp__gte=since)
            .order_by("-timestamp")
            .values_list("timestamp", "measurements")[:MAX_POINTS]
        )
        series = []
        for ts, m in reversed(list(qs)):
            if not m or key not in m:
                continue
            try:
                series.append((ts, float(m[key])))
            except (TypeError, ValueError):
                continue
        params = ai_params_for_key(eai, key)
        if len(series) < max(8, params["min_points"]):
            continue

        atype = params["anomaly_type"] or anomaly_type_for_measurement(slug, key)
        cand = None
        if feat.get("anomaly", True):
            cand = merge_candidates(
                [
                    detect_zscore(
                        series,
                        z_threshold=params["z_threshold"],
                        min_points=params["min_points"],
                    ),
                    detect_rate_spike(series),
                    detect_sudden_jump(series),
                    detect_short_vs_long_drift(series),
                    detect_sustained_deviation(series),
                ],
                atype,
            )
        if cand:
            dkey = anomaly_dedupe_key(device.id, key, cand.anomaly_type, now)
            if not AnomalyEvent.objects.filter(
                device=device,
                measurement_key=key,
                anomaly_type=cand.anomaly_type,
                detected_at__gte=now - timedelta(hours=1),
            ).exists():
                AnomalyEvent.objects.create(
                    project=device.project,
                    asset=device.asset,
                    device=device,
                    measurement_key=key,
                    anomaly_type=cand.anomaly_type,
                    severity=cand.severity,
                    confidence_score=cand.confidence_score,
                    actual_value=cand.actual_value,
                    baseline_value=cand.baseline_value,
                    deviation_score=cand.deviation_score,
                    summary=cand.summary,
                    detected_at=reading.timestamp,
                )
                created_anomalies += 1
                recent_n = AnomalyEvent.objects.filter(
                    device=device,
                    measurement_key=key,
                    detected_at__gte=now - timedelta(days=3),
                ).count()
                esc = min(3, max(0, recent_n - 2))
                a = create_anomaly_alert(
                    device,
                    cand,
                    measurement_key=key,
                    dedupe_key=dkey,
                    escalation_level=esc,
                )
                if a:
                    alerts_extra += 1

        # Predictions: pick first applicable threshold rule for this device/key
        rule = (
            ThresholdRule.objects.filter(
                company=device.project.company,
                is_active=True,
                measurement_key=key,
            )
            .filter(
                Q(device=device)
                | Q(asset=device.asset, device__isnull=True)
                | Q(project=device.project, asset__isnull=True, device__isnull=True)
                | Q(
                    device_type=device.device_type,
                    project__isnull=True,
                    asset__isnull=True,
                    device__isnull=True,
                )
            )
            .first()
        )
        thr = float(rule.threshold_value) if rule else None
        op = rule.operator if rule else None

        if feat.get("predictive", True):
            for horizon in eai.get("forecast_horizons") or ["7d"]:
                pred = build_prediction(key, horizon, series, thr, op)
                if not pred:
                    continue
                PredictiveInsight.objects.filter(
                    device=device,
                    measurement_key=key,
                    forecast_horizon=horizon,
                    generated_at__gte=now - timedelta(hours=2),
                ).delete()
                PredictiveInsight.objects.create(
                    project=device.project,
                    asset=device.asset,
                    device=device,
                    measurement_key=key,
                    forecast_horizon=horizon,
                    current_value=pred.current_value,
                    projected_value=pred.projected_value,
                    projected_threshold=pred.projected_threshold,
                    risk_level=pred.risk_level,
                    confidence_score=pred.confidence_score,
                    explanation=pred.explanation,
                    generated_at=now,
                )
                created_predictions += 1
                if pred.risk_level == "at_risk":
                    pk = f"pred:{device.id}:{key}:{horizon}:{now.strftime('%Y%m%d%H')}"
                    if create_predictive_alert(
                        device,
                        title=f"Trend outlook — {key} ({horizon})",
                        message=pred.explanation,
                        severity="warning",
                        dedupe_key=pk,
                    ):
                        alerts_extra += 1

    # Device health quick check on this reading
    bat = reading.battery
    if bat is not None and bat < 15:
        dk = f"health:battery_low:{device.id}:{now.strftime('%Y%m%d')}"
        if create_device_health_alert(
            device,
            title="Low battery — field attention recommended",
            message=f"Battery reported at {bat}% on last ingest.",
            severity="warning",
            dedupe_key=dk,
        ):
            alerts_extra += 1

    return {
        "ok": True,
        "anomalies": created_anomalies,
        "predictions": created_predictions,
        "alerts": alerts_extra,
    }
