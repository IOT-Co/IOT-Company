from __future__ import annotations

from typing import TYPE_CHECKING, Any

from django.conf import settings

from apps.tg.services.assistant_compose import compose_answer
from apps.tg.services.assistant_retrieval import build_assistant_context
from apps.tg.services.ai_context import build_assistant_llm_context, context_as_user_json
from apps.tg.services.ai_prompts import ASSISTANT_SYSTEM
from apps.tg.services.openai_service import chat_text

if TYPE_CHECKING:
    from apps.tg.models import User


def answer_assistant_question(
    user: User,
    project,
    question: str,
) -> dict[str, Any]:
    scope = "project" if project else "workspace"
    pid = project.id if project else None
    ctx_rule = build_assistant_context(user, pid)
    rich = build_assistant_llm_context(user, pid, question)
    user_msg = (
        f"USER QUESTION: {question[:2000]}\n\n"
        f"MONITORING CONTEXT (answer using only this data):\n"
        f"{context_as_user_json(rich)}"
    )

    out = chat_text(
        ASSISTANT_SYSTEM,
        user_msg,
        model=settings.OPENAI_MODEL_DEFAULT,
        temperature=0.1,
        feature="assistant",
        user_id=user.id,
        project_id=pid,
    )
    if out.ok and out.text:
        return {
            "answer": out.text,
            "model": settings.OPENAI_MODEL_DEFAULT,
            "context_scope": scope,
            "citations": [],
            "usage": out.usage,
            "had_llm": True,
        }

    answer, citations = compose_answer(question, ctx_rule)
    return {
        "answer": answer,
        "model": None,
        "context_scope": scope,
        "citations": citations,
        "usage": None,
        "had_llm": False,
        "fallback_reason": out.error_message if out else None,
    }
