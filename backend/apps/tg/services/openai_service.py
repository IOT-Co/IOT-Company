"""
OpenAI client wrapper — backend only. Never called from the Next.js app directly.
"""
from __future__ import annotations

import json
import logging
import re
import time
from dataclasses import dataclass
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)

_client = None


def get_client():
    """Return OpenAI client or None if API key is not configured."""
    global _client
    key = getattr(settings, "OPENAI_API_KEY", "") or ""
    if not key.strip():
        return None
    if _client is None:
        from openai import OpenAI

        _client = OpenAI(
            api_key=key.strip(),
            timeout=float(getattr(settings, "OPENAI_TIMEOUT_SECONDS", 60)),
        )
    return _client


def reset_client_for_tests():
    """Test hook to clear cached client."""
    global _client
    _client = None


@dataclass
class ChatOutcome:
    ok: bool
    kind: str  # success | missing_key | timeout | rate_limit | api_error | bad_json
    text: str | None = None
    data: dict[str, Any] | None = None
    usage: dict[str, int] | None = None
    error_message: str | None = None


def _usage_from_response(resp) -> dict[str, int] | None:
    u = getattr(resp, "usage", None)
    if u is None:
        return None
    out = {}
    for k in ("prompt_tokens", "completion_tokens", "total_tokens"):
        v = getattr(u, k, None)
        if v is not None:
            out[k] = int(v)
    return out or None


def _extract_message_text(resp) -> str | None:
    try:
        choice = resp.choices[0]
        msg = choice.message
        return (msg.content or "").strip() or None
    except (IndexError, AttributeError):
        return None


def chat_text(
    system: str,
    user: str,
    *,
    model: str | None = None,
    max_tokens: int | None = None,
    feature: str = "unknown",
    user_id: int | None = None,
    project_id: int | None = None,
) -> ChatOutcome:
    client = get_client()
    if not client:
        return ChatOutcome(ok=False, kind="missing_key", error_message="OpenAI API key is not configured.")

    m = model or settings.OPENAI_MODEL_DEFAULT
    mt = max_tokens if max_tokens is not None else int(settings.OPENAI_MAX_OUTPUT_TOKENS)
    t0 = time.monotonic()
    try:
        resp = client.chat.completions.create(
            model=m,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            max_tokens=mt,
        )
    except Exception as e:
        elapsed = time.monotonic() - t0
        err_name = type(e).__name__

        # Distinguish rate-limit errors (HTTP 429) so callers can retry with backoff.
        try:
            from openai import RateLimitError as _RateLimitError  # noqa: PLC0415
            if isinstance(e, _RateLimitError):
                logger.warning(
                    "openai rate_limit feature=%s model=%s user_id=%s project_id=%s elapsed=%.2fs",
                    feature, m, user_id, project_id, elapsed,
                )
                return ChatOutcome(
                    ok=False,
                    kind="rate_limit",
                    error_message="The AI service is temporarily rate-limited. Please try again shortly.",
                )
        except ImportError:
            pass

        if "Timeout" in err_name or "timeout" in str(e).lower():
            logger.warning(
                "openai timeout feature=%s model=%s user_id=%s project_id=%s elapsed=%.2fs",
                feature,
                m,
                user_id,
                project_id,
                elapsed,
            )
            return ChatOutcome(ok=False, kind="timeout", error_message="The AI service timed out.")
        logger.exception(
            "openai api_error feature=%s model=%s user_id=%s project_id=%s",
            feature,
            m,
            user_id,
            project_id,
        )
        return ChatOutcome(
            ok=False,
            kind="api_error",
            error_message="The AI service returned an error.",
        )

    elapsed = time.monotonic() - t0
    text = _extract_message_text(resp)
    usage = _usage_from_response(resp)
    extra = ""
    if settings.DEBUG:
        extra = " (debug: full prompts not logged)"
    logger.info(
        "openai ok feature=%s model=%s user_id=%s project_id=%s elapsed=%.2fs tokens=%s%s",
        feature,
        m,
        user_id,
        project_id,
        elapsed,
        usage,
        extra,
    )
    if not text:
        return ChatOutcome(
            ok=False,
            kind="api_error",
            error_message="Empty response from AI service.",
            usage=usage,
        )
    return ChatOutcome(ok=True, kind="success", text=text, usage=usage)


def _parse_json_loose(raw: str) -> dict[str, Any] | None:
    raw = raw.strip()
    if not raw:
        return None
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        pass
    m = re.search(r"\{[\s\S]*\}", raw)
    if m:
        try:
            return json.loads(m.group(0))
        except json.JSONDecodeError:
            return None
    return None


def chat_json(
    system: str,
    user: str,
    *,
    model: str | None = None,
    max_tokens: int | None = None,
    schema_description: str,
    feature: str = "unknown",
    user_id: int | None = None,
    project_id: int | None = None,
) -> ChatOutcome:
    """
    Ask the model for a single JSON object; parse and optionally retry once with repair instruction.
    """
    u1 = (
        user
        + "\n\nRespond with a single valid JSON object only, no markdown fences. Schema:\n"
        + schema_description
    )
    out = chat_text(
        system,
        u1,
        model=model,
        max_tokens=max_tokens,
        feature=feature,
        user_id=user_id,
        project_id=project_id,
    )
    if not out.ok or not out.text:
        return out

    data = _parse_json_loose(out.text)
    if data is not None:
        return ChatOutcome(ok=True, kind="success", data=data, usage=out.usage)

    repair = (
        "Your previous reply was not valid JSON. Output ONLY one JSON object matching the schema, "
        "with double-quoted keys and strings. No prose.\n\nSchema:\n"
        + schema_description
        + "\n\nInvalid output was:\n"
        + out.text[:4000]
    )
    out2 = chat_text(
        system,
        repair,
        model=model,
        max_tokens=max_tokens,
        feature=feature + "_repair",
        user_id=user_id,
        project_id=project_id,
    )
    if not out2.ok or not out2.text:
        return ChatOutcome(
            ok=False,
            kind="bad_json",
            error_message="AI returned malformed JSON.",
            usage=out.usage,
        )
    data2 = _parse_json_loose(out2.text)
    if data2 is None:
        return ChatOutcome(
            ok=False,
            kind="bad_json",
            error_message="AI returned malformed JSON after retry.",
            usage=out2.usage,
        )
    return ChatOutcome(ok=True, kind="success", data=data2, usage=out2.usage)
