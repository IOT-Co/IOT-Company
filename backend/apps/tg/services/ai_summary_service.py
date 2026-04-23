from __future__ import annotations

from datetime import datetime, time
from typing import Any

from django.conf import settings
from django.utils import timezone

from apps.tg.services.ai_context import build_monitoring_summary_context, context_as_user_json
from apps.tg.services.ai_prompts import MONITORING_SUMMARY_SYSTEM
from apps.tg.services.openai_service import chat_text


def generate_monitoring_summary(
    *,
    scope: str,
    project,
    asset,
    device,
    period_start: datetime,
    period_end: datetime,
    user=None,
) -> dict[str, Any]:
    ctx = build_monitoring_summary_context(scope, project, asset, device, period_start, period_end)
    payload = context_as_user_json(ctx)
    user_msg = (
        "Write a concise engineering monitoring summary using only the JSON below. "
        "Prefer 3–8 short statements (you may use line breaks). Cover alerts, anomalies, "
        "device/battery/signal context where present, and the trend note.\n\n"
        f"{payload}"
    )
    uid = user.id if user else None
    pid = project.id
    out = chat_text(
        MONITORING_SUMMARY_SYSTEM,
        user_msg,
        model=settings.OPENAI_MODEL_DEFAULT,
        feature="summary",
        user_id=uid,
        project_id=pid,
    )
    if not out.ok:
        return {
            "summary": None,
            "model": settings.OPENAI_MODEL_DEFAULT,
            "error": out.error_message or "AI summary could not be generated at this time.",
        }
    return {"summary": out.text, "model": settings.OPENAI_MODEL_DEFAULT, "error": None}


def parse_period_dates(start_date, end_date):
    """Combine date or datetime into aware datetimes (start / end of day in default TZ)."""
    if isinstance(start_date, datetime):
        ps = start_date
        if timezone.is_naive(ps):
            ps = timezone.make_aware(ps)
    else:
        ps = timezone.make_aware(datetime.combine(start_date, time.min))
    if isinstance(end_date, datetime):
        pe = end_date
        if timezone.is_naive(pe):
            pe = timezone.make_aware(pe)
    else:
        pe = timezone.make_aware(datetime.combine(end_date, time.max))
    return ps, pe
