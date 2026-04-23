"""
Phase 2 extension point: optional LLM-backed composition.

Keep retrieval and templates in assistant_compose.py as the default path.
When ENABLE_AI_LLM is true, a future implementation can call an external model
with structured context only (never raw SQL).
"""
from __future__ import annotations

from typing import Any


def llm_compose_answer(question: str, context_dict: dict[str, Any]) -> str | None:
    """
    Return None to fall back to rule-based assistant_compose.

    Phase 2: implement provider call here; must still honor company/project scope
    in context_dict (prepared by assistant_retrieval).
    """
    return None
