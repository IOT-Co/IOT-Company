from __future__ import annotations

import hashlib
import json
from typing import Any

from django.conf import settings
from django.core.cache import cache

from apps.tg.services.ai_context import build_alert_explanation_context, context_as_user_json
from apps.tg.services.ai_prompts import ALERT_EXPLAIN_SYSTEM
from apps.tg.services.openai_service import chat_text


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
        "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
        f"{context_as_user_json(ctx)}"
    )
    pid = alert.project_id
    out = chat_text(
        ALERT_EXPLAIN_SYSTEM,
        user_msg,
        model=settings.OPENAI_MODEL_DEFAULT,
        feature="alert_explain",
        user_id=user_id,
        project_id=pid,
    )
    if not out.ok:
        return {
            "explanation": None,
            "model": settings.OPENAI_MODEL_DEFAULT,
            "error": out.error_message or "AI explanation could not be generated at this time.",
            "cached": False,
        }
    cache.set(key, {"text": out.text, "model": settings.OPENAI_MODEL_DEFAULT}, timeout=86400)
    return {
        "explanation": out.text,
        "model": settings.OPENAI_MODEL_DEFAULT,
        "error": None,
        "cached": False,
    }
