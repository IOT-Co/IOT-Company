from __future__ import annotations

from typing import Any

from django.conf import settings

from apps.tg.services.ai_context import build_report_draft_context, context_as_user_json
from apps.tg.services.ai_prompts import REPORT_DRAFT_SYSTEM
from apps.tg.services.openai_service import chat_json_validated
from apps.tg.services.ai_output_validator import validate_report_draft

REPORT_DRAFT_SCHEMA = """{
  "executive_summary": "<string, 1-3 sentences>",
  "notable_observations": ["<string>", "..."],
  "alerts_and_deviations": "<string, 1-4 sentences summarizing alerts and anomalies>",
  "operational_concerns": ["<string>", "..."],
  "recommended_follow_up": ["<string>", "..."]
}
All list fields: 0-8 short strings each. Use empty arrays if none."""


def _normalize_draft(data: dict[str, Any]) -> dict[str, Any]:
    def slist(v):
        if v is None:
            return []
        if isinstance(v, str):
            return [v] if v.strip() else []
        if isinstance(v, list):
            return [str(x).strip() for x in v if str(x).strip()][:12]
        return []

    return {
        "executive_summary": str(data.get("executive_summary") or "").strip()[:8000],
        "notable_observations": slist(data.get("notable_observations")),
        "alerts_and_deviations": str(data.get("alerts_and_deviations") or "").strip()[:8000],
        "operational_concerns": slist(data.get("operational_concerns")),
        "recommended_follow_up": slist(data.get("recommended_follow_up")),
    }


def generate_report_draft(
    project,
    date_from,
    date_to,
    asset_id: int | None,
    device_id: int | None,
    *,
    use_premium_model: bool = False,
    user_id: int | None = None,
) -> dict[str, Any]:
    ft_model = getattr(settings, "OPENAI_FT_MODEL_REPORT", "") or ""
    model = settings.OPENAI_MODEL_PREMIUM if use_premium_model else (ft_model or settings.OPENAI_MODEL_DEFAULT)
    ctx = build_report_draft_context(project, date_from, date_to, asset_id, device_id)
    user_msg = (
        "Produce the report narrative JSON using only this context. "
        "For each list field provide 2–5 specific items grounded in the data — "
        "reference measurement keys, alert counts by severity, and device health states where present. "
        "Empty array is correct when the data do not support a field.\n\n"
        f"{context_as_user_json(ctx)}"
    )
    out = chat_json_validated(
        REPORT_DRAFT_SYSTEM,
        user_msg,
        model=model,
        temperature=0.15,
        schema_description=REPORT_DRAFT_SCHEMA,
        feature="report_draft",
        user_id=user_id,
        project_id=project.id,
        validator=validate_report_draft,
    )
    if not out.ok or not out.data:
        return {
            "executive_summary": "",
            "notable_observations": [],
            "alerts_and_deviations": "",
            "operational_concerns": [],
            "recommended_follow_up": [],
            "model": model,
            "error": out.error_message or "AI report draft could not be generated at this time.",
        }
    normalized = _normalize_draft(out.data)
    normalized["model"] = model
    normalized["error"] = None
    return normalized
