from __future__ import annotations

import hashlib
import json
from typing import Any

from django.conf import settings
from django.core.cache import cache

from apps.tg.services.ai_context import build_alert_explanation_context, context_as_user_json
from apps.tg.services.ai_prompts import ALERT_EXPLAIN_SYSTEM
from apps.tg.services.openai_service import chat_text_validated
from apps.tg.services.ai_output_validator import validate_alert_explanation


def _cache_key(alert) -> str:
    raw = json.dumps(
        {
            "id": alert.id,
            "title": alert.title,
            "status": alert.status,
            "actual": alert.actual_value,
            "threshold": alert.threshold_value,
        },
        sort_keys=True,
    )
    h = hashlib.sha256(raw.encode()).hexdigest()[:16]
    return f"tg:ai:alert_explain:{alert.id}:{h}"


def generate_alert_explanation(alert, *, user_id: int | None = None) -> dict[str, Any]:
    key = _cache_key(alert)
    cached = cache.get(key)
    if cached is not None:
        return {
            "explanation": cached.get("text"),
            "model": cached.get("model"),
            "error": None,
            "cached": True,
        }

    ctx = build_alert_explanation_context(alert)
    user_msg = (
        "Explain this alert following the 4-part RESPONSE STRUCTURE in your instructions "
        "(Trigger → Likely Cause → Pattern → Recommended Action). "
        "Reference the specific measurement key, actual value, and threshold from the context. "
        "Use only the JSON facts below.\n\n"
        f"{context_as_user_json(ctx)}"
    )
    pid = alert.project_id
    model = getattr(settings, "OPENAI_FT_MODEL_ALERT_EXPLAIN", "") or settings.OPENAI_MODEL_DEFAULT
    mkey = getattr(alert, "measurement_key", None)
    aval = getattr(alert, "actual_value", None)
    tval = getattr(alert, "threshold_value", None)
    out = chat_text_validated(
        ALERT_EXPLAIN_SYSTEM,
        user_msg,
        model=model,
        temperature=0.15,
        feature="alert_explain",
        user_id=user_id,
        project_id=pid,
        validator=validate_alert_explanation,
        validator_kwargs={
            "measurement_key": mkey,
            "actual_value": float(aval) if aval is not None else None,
            "threshold_value": float(tval) if tval is not None else None,
        },
    )
    if not out.ok:
        return {
            "explanation": None,
            "model": model,
            "error": out.error_message or "AI explanation could not be generated at this time.",
            "cached": False,
        }
    cache.set(key, {"text": out.text, "model": model}, timeout=86400)
    return {
        "explanation": out.text,
        "model": model,
        "error": None,
        "cached": False,
    }
