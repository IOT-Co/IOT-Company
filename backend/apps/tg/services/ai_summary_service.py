from __future__ import annotations

from datetime import datetime, time
from typing import Any

from django.conf import settings
from django.utils import timezone

from apps.tg.services.ai_context import build_monitoring_summary_context, context_as_user_json
from apps.tg.services.ai_prompts import MONITORING_SUMMARY_SYSTEM
from apps.tg.services.openai_service import chat_text_validated
from apps.tg.services.ai_output_validator import validate_monitoring_summary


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
        "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
        "Use only the JSON context below. Be specific: reference measurement keys, alert severities, "
        "and numeric values that are present in the data. Do not pad with generic statements.\n\n"
        f"{payload}"
    )
    uid = user.id if user else None
    pid = project.id
    model = getattr(settings, "OPENAI_FT_MODEL_SUMMARY", "") or settings.OPENAI_MODEL_DEFAULT
    has_alerts = bool(ctx.get("alerts") or ctx.get("anomalies"))
    out = chat_text_validated(
        MONITORING_SUMMARY_SYSTEM,
        user_msg,
        model=model,
        temperature=0.2,
        feature="summary",
        user_id=uid,
        project_id=pid,
        validator=validate_monitoring_summary,
        validator_kwargs={"has_alerts": has_alerts},
    )
    if not out.ok:
        return {
            "summary": None,
            "model": model,
            "error": out.error_message or "AI summary could not be generated at this time.",
        }
    return {"summary": out.text, "model": model, "error": None}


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
