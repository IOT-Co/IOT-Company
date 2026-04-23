"""LLM analysis over recent telemetry rows for a device."""

from __future__ import annotations

import json
from typing import Any

from django.conf import settings

from apps.tg.models import Device, TelemetryReading
from apps.tg.services.openai_service import chat_text

SYSTEM = (
    "You are an IoT monitoring analyst. Given recent sensor readings as JSON, respond with:\n"
    "1) anomalies: bullet list of anything unusual (rates, spikes, missing data).\n"
    "2) summary: one short paragraph.\n"
    "3) recommendations: 2–5 actionable items for operators.\n"
    "Use only the data provided; if insufficient, say so briefly."
)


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
    payload = {
        "device_serial": device.serial_number,
        "device_type": device.device_type.slug,
        "readings": rows,
    }
    user_msg = (
        "Analyze these recent readings (oldest to newest within the window):\n"
        f"{json.dumps(payload, default=str)}"
    )
    uid = user.id if user else None
    out = chat_text(
        SYSTEM,
        user_msg,
        model=settings.OPENAI_MODEL_DEFAULT,
        feature="readings_analyze",
        user_id=uid,
        project_id=device.project_id,
    )
    if not out.ok:
        return {
            "analysis": None,
            "model": settings.OPENAI_MODEL_DEFAULT,
            "readings_used": len(rows),
            "error": out.error_message or "AI analysis unavailable.",
        }
    return {
        "analysis": out.text,
        "model": settings.OPENAI_MODEL_DEFAULT,
        "readings_used": len(rows),
        "error": None,
    }
