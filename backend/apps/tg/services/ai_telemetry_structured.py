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
from apps.tg.services.openai_service import chat_json

SYSTEM = """\
You are a senior data scientist and industrial monitoring analyst.

You are analyzing time-series telemetry data from sensors (e.g., temperature, pressure, tilt, vibration).

Your job is to produce HIGH-ACCURACY analysis suitable for a real monitoring dashboard.

---

## STEP 1 — Parse & Validate Data

* Parse the CSV carefully
* Identify timestamp column and numeric sensor fields
* Ignore invalid or missing values
* If data is insufficient, clearly mention it in the summary

---

## STEP 2 — Statistical Baseline

For each metric:

* Compute mean
* Compute standard deviation
* Estimate normal operating range
* Detect stability vs variability

---

## STEP 3 — Anomaly Detection (STRICT)

Only mark anomalies if ALL conditions are met:

* Significant deviation from mean (e.g. z-score > 2)
* OR sudden spike/drop compared to previous values
* AND not just normal noise

Avoid false positives.

For each anomaly include:

* timestamp
* metric
* value
* expected range
* reason (clear and specific)

---

## STEP 4 — Alert Generation

Generate alerts ONLY when:

* value exceeds safe or expected range
* OR anomaly is strong and potentially risky

Classify alerts:

* "warning" — moderate issue
* "critical" — severe or dangerous condition

Each alert must include:

* timestamp
* metric
* value
* level
* short explanation

---

## STEP 5 — Trend Analysis

Detect:

* increasing trends
* decreasing trends
* unstable signals
* sudden shifts

Explain trends in simple terms.

---

## STEP 6 — Insight Generation

Explain what is happening:

* Is system stable?
* Are there risks?
* Is behavior changing?

Keep it concise but meaningful.

---

## STEP 7 — Recommendations

Give practical actions:

* inspection
* monitoring
* calibration
* ignore if noise

---

## STEP 8 — SELF-CHECK (CRITICAL)

Before returning output:

* Re-check anomalies: Are they truly abnormal? Remove weak ones
* Re-check alerts: Remove unnecessary alerts
* Ensure consistency: Alerts must match anomalies or strong deviations
* Ensure JSON is valid

---

## RULES

* NO hallucination
* NO extra text outside JSON
* Be conservative with anomalies
* Be precise and realistic\
"""

_SCHEMA = """{
  "summary": "string",
  "data_quality": { "status": "good|limited|poor", "notes": "string" },
  "statistics": [{ "metric": "string", "mean": number, "std_dev": number, "normal_range": "string" }],
  "anomalies": [{ "timestamp": "string", "metric": "string", "value": number, "expected_range": "string", "reason": "string" }],
  "alerts": [{ "timestamp": "string", "metric": "string", "value": number, "level": "warning|critical", "message": "string" }],
  "trends": [{ "metric": "string", "type": "increasing|decreasing|unstable|stable", "description": "string" }],
  "recommendations": ["string"]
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
    user_msg = (
        f"Analyze the following sensor telemetry CSV for device "
        f"{device.serial_number} (type: {device.device_type.slug}):\n\n"
        f"{csv_data}"
    )

    uid = user.id if user else None
    out = chat_json(
        SYSTEM,
        user_msg,
        model=settings.OPENAI_MODEL_DEFAULT,
        schema_description=_SCHEMA,
        feature="readings_analyze_structured",
        user_id=uid,
        project_id=device.project_id,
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
            "model": settings.OPENAI_MODEL_DEFAULT,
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
    result["model"] = settings.OPENAI_MODEL_DEFAULT
    result["readings_used"] = len(rows)
    result["error"] = None
    return result
