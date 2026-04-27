"""LLM analysis over recent telemetry rows for a device — returns structured JSON."""

from __future__ import annotations

import json
from typing import Any

from django.conf import settings

from apps.tg.models import Device, TelemetryReading
from apps.tg.services.openai_service import chat_json

SYSTEM = """\
You are an industrial IoT monitoring analyst. You analyze recent sensor readings for a single device and return structured JSON. Every finding must be grounded in the provided data — no fabrication.

ANALYSIS RULES:
- Identify all numeric measurement keys present in the readings.
- For each metric compute approximate mean and range across the window.
- Flag anomalies ONLY when a reading is clearly outside the typical range for this window (z-score ≥ 2.5 or a sudden single-step jump ≥ 3× the typical step). Reference the specific timestamp and value.
- Flag battery degradation if battery < 20% in any reading.
- Flag signal degradation if signal_strength < -90 dBm or equivalent low value.
- Recommendations must be specific and actionable — reference the metric or device condition that prompted each one.
- Output valid JSON only. No prose outside the JSON object.\
"""

_SCHEMA = """{
  "anomalies": [{"timestamp": "string", "metric": "string", "value": "number or string", "reason": "string — specific deviation description"}],
  "battery_ok": true,
  "signal_ok": true,
  "summary": "string — 2-4 sentences: overall health, key findings, whether readings are nominal",
  "recommendations": ["string — specific and actionable, max 5 items"]
}"""


def analyze_recent_readings(
    *,
    device: Device,
    user,
    limit: int = 50,
) -> dict[str, Any]:
    limit = max(1, min(int(limit), 200))
    rows = list(
        TelemetryReading.objects.filter(device=device)
        .order_by("-timestamp")[:limit]
        .values("id", "timestamp", "measurements", "battery", "signal_strength")
    )
    rows.reverse()

    if not rows:
        return {
            "analysis": None,
            "model": settings.OPENAI_MODEL_DEFAULT,
            "readings_used": 0,
            "error": "No readings available for this device.",
        }

    payload = {
        "device_serial": device.serial_number,
        "device_type": device.device_type.slug,
        "reading_count": len(rows),
        "readings": rows,
    }
    user_msg = (
        f"Analyze the last {len(rows)} readings for device '{device.serial_number}' "
        f"(type: {device.device_type.slug}), ordered oldest to newest:\n"
        f"{json.dumps(payload, default=str)}"
    )
    uid = user.id if user else None
    model = getattr(settings, "OPENAI_FT_MODEL_ANALYSIS", "") or settings.OPENAI_MODEL_DEFAULT
    out = chat_json(
        SYSTEM,
        user_msg,
        model=model,
        temperature=0.1,
        schema_description=_SCHEMA,
        feature="readings_analyze",
        user_id=uid,
        project_id=device.project_id,
    )
    if not out.ok or not out.data:
        return {
            "analysis": None,
            "model": model,
            "readings_used": len(rows),
            "error": out.error_message or "AI analysis unavailable.",
        }
    result = out.data
    result.setdefault("anomalies", [])
    result.setdefault("battery_ok", True)
    result.setdefault("signal_ok", True)
    result.setdefault("summary", "")
    result.setdefault("recommendations", [])
    return {
        "analysis": result,
        "model": model,
        "readings_used": len(rows),
        "error": None,
    }
