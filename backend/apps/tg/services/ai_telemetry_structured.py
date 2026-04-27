"""
Structured telemetry analysis — returns JSON with statistics, anomalies, alerts, trends,
and recommendations. Uses chat_json() for guaranteed parseable output.
"""
from __future__ import annotations

import io
import csv
from typing import Any

from django.conf import settings

from apps.tg.models import Device, TelemetryReading
from apps.tg.services.openai_service import chat_json_validated
from apps.tg.services.telemetry_stats import precompute_telemetry, stats_as_prompt_block
from apps.tg.services.ai_output_validator import validate_structured_analysis

SYSTEM = """\
You are a senior data scientist and industrial IoT monitoring analyst. You produce structured JSON analysis of sensor telemetry for real engineering dashboards. Every output must be grounded in the data — no hallucination, no fabricated values.

---

## STEP 1 — Parse & Validate

* Parse the CSV. Identify the timestamp column and all numeric measurement columns.
* Ignore rows with missing or non-numeric values in measurement columns.
* Record the time span (first timestamp to last) and row count.
* If fewer than 5 valid rows exist, set data_quality.status="poor" and return minimal output.

---

## STEP 2 — Statistical Baseline (per metric)

For EACH numeric column independently:
* Compute mean (μ) and standard deviation (σ) across all valid rows.
* normal_range = "μ ± 2σ" expressed with actual computed values (e.g. "12.3 ± 4.1 → [8.2, 16.4]").
* Report mean, std_dev, min, and max.

---

## STEP 3 — Anomaly Detection (STRICT THRESHOLDS)

An anomaly requires ONE of:
* z-score ≥ 3.0 (value is more than 3 standard deviations from the prior mean) — report the actual z-score in the reason field.
* Sudden single-step change ≥ 4× the median step magnitude across all historical steps.
* Three or more consecutive readings above or below the 2σ band (sustained deviation).

Do NOT flag noise. Do NOT flag gradual trends as anomalies unless z-score ≥ 3.0.

For each anomaly include timestamp, metric, value, expected_range, and a specific reason that references the actual z-score or step ratio.

---

## STEP 4 — Alert Generation

Generate alerts ONLY for anomalies at z ≥ 3.0 OR sustained deviations (3+ readings outside 2σ):
* "warning": z between 3.0 and 5.0, or sustained deviation without acceleration.
* "critical": z ≥ 5.0, or sudden jump ≥ 8× median step.

Each alert: timestamp, metric, value, level, and a one-sentence explanation referencing the specific deviation magnitude.

---

## STEP 5 — Trend Analysis

For each metric classify as: stable | increasing | decreasing | unstable.
Use linear regression sign (slope positive/negative) and coefficient of variation to distinguish stable from unstable.
Description must reference actual first vs last values and direction.

---

## STEP 6 — Summary

One paragraph (3–5 sentences): overall system health, the most significant finding, and whether the device appears to be operating within normal parameters or requires attention.

---

## STEP 7 — Recommendations

2–5 specific, actionable items. Reference the metric and finding. Examples:
* "Verify calibration of [metric] — 6 readings exceeded 3σ threshold in the window."
* "No anomalies detected; continue standard monitoring interval."

---

## SELF-CHECK

Before returning: verify anomalies have z ≥ 3.0 or meet the step/sustained criterion. Remove any that do not. Ensure all JSON values are numbers (not strings). Ensure JSON is valid.\
"""

_SCHEMA = """{
  "summary": "string — 3-5 sentence paragraph",
  "data_quality": { "status": "good|limited|poor", "notes": "string", "row_count": number, "time_span_hours": number },
  "statistics": [{ "metric": "string", "mean": number, "std_dev": number, "min": number, "max": number, "normal_range": "string — computed μ±2σ with actual values" }],
  "anomalies": [{ "timestamp": "string", "metric": "string", "value": number, "z_score": number, "expected_range": "string", "reason": "string — references z-score or step ratio" }],
  "alerts": [{ "timestamp": "string", "metric": "string", "value": number, "level": "warning|critical", "message": "string — one sentence with deviation magnitude" }],
  "trends": [{ "metric": "string", "type": "increasing|decreasing|unstable|stable", "description": "string — references first vs last values" }],
  "recommendations": ["string — specific and actionable, references metric"]
}"""


def _readings_to_csv(rows: list[dict]) -> str:
    """Convert telemetry reading dicts to CSV string with one column per measurement key."""
    # Collect all measurement keys across all rows
    all_keys: list[str] = []
    for row in rows:
        m = row.get("measurements") or {}
        for k in m:
            if k not in all_keys:
                all_keys.append(k)

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["timestamp"] + all_keys)
    for row in rows:
        m = row.get("measurements") or {}
        ts = str(row.get("timestamp", ""))
        writer.writerow([ts] + [m.get(k, "") for k in all_keys])
    return buf.getvalue()


def analyze_telemetry_structured(
    *,
    device: Device,
    user,
    limit: int = 100,
    measurement_key: str | None = None,
) -> dict[str, Any]:
    limit = max(1, min(int(limit), 200))
    qs = TelemetryReading.objects.filter(device=device)
    if measurement_key:
        qs = qs.filter(measurements__has_key=measurement_key)
    rows = list(
        qs.order_by("-timestamp")[:limit].values(
            "timestamp", "measurements", "battery", "signal_strength"
        )
    )
    rows.reverse()

    if not rows:
        return {
            "summary": "No telemetry readings found for this device.",
            "data_quality": {"status": "poor", "notes": "No data available."},
            "statistics": [],
            "anomalies": [],
            "alerts": [],
            "trends": [],
            "recommendations": ["Verify device is connected and sending data."],
            "model": settings.OPENAI_MODEL_DEFAULT,
            "readings_used": 0,
            "error": None,
        }

    csv_data = _readings_to_csv(rows)
    time_span = ""
    if len(rows) >= 2:
        try:
            from datetime import timezone as _tz
            t0 = rows[0]["timestamp"]
            t1 = rows[-1]["timestamp"]
            if hasattr(t0, "timestamp") and hasattr(t1, "timestamp"):
                span_h = (t1.timestamp() - t0.timestamp()) / 3600
                time_span = f" spanning {span_h:.1f} hours"
        except Exception:
            pass
    # Pre-compute statistics so the AI works with authoritative numbers, not estimates
    stat_report = precompute_telemetry(rows)
    stats_block = stats_as_prompt_block(stat_report)
    expected_metrics = [ms.metric for ms in stat_report.metrics]

    user_msg = (
        f"Analyze the following telemetry CSV for device '{device.serial_number}' "
        f"(device type: {device.device_type.slug}). "
        f"Data: {len(rows)} readings{time_span}.\n\n"
        f"{stats_block}\n\n"
        f"## RAW CSV\n{csv_data}"
    )

    uid = user.id if user else None
    model = getattr(settings, "OPENAI_FT_MODEL_ANALYSIS", "") or settings.OPENAI_MODEL_DEFAULT
    out = chat_json_validated(
        SYSTEM,
        user_msg,
        model=model,
        temperature=0.1,
        schema_description=_SCHEMA,
        feature="readings_analyze_structured",
        user_id=uid,
        project_id=device.project_id,
        validator=validate_structured_analysis,
        validator_kwargs={"expected_metrics": expected_metrics},
    )

    if not out.ok or not out.data:
        return {
            "summary": None,
            "data_quality": None,
            "statistics": [],
            "anomalies": [],
            "alerts": [],
            "trends": [],
            "recommendations": [],
            "model": model,
            "readings_used": len(rows),
            "error": out.error_message or "AI analysis unavailable.",
        }

    result = out.data
    result.setdefault("summary", "")
    result.setdefault("data_quality", {"status": "good", "notes": ""})
    result.setdefault("statistics", [])
    result.setdefault("anomalies", [])
    result.setdefault("alerts", [])
    result.setdefault("trends", [])
    result.setdefault("recommendations", [])
    result["model"] = model
    result["readings_used"] = len(rows)
    result["error"] = None
    return result
