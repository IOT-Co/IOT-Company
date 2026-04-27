"""
OpenAI fine-tuning service — upload datasets, start jobs, poll status, activate models.

Usage (via management command):
    python manage.py finetune prepare --feature alert_explain
    python manage.py finetune upload  --feature alert_explain
    python manage.py finetune start   --feature alert_explain
    python manage.py finetune status  --job-id ftjob-...
    python manage.py finetune activate --feature alert_explain --model ft:gpt-4o-mini:...
"""
from __future__ import annotations

import io
import json
import logging
from dataclasses import dataclass
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)

FEATURE_ENV_VARS: dict[str, str] = {
    "alert_explain": "OPENAI_FT_MODEL_ALERT_EXPLAIN",
    "summary": "OPENAI_FT_MODEL_SUMMARY",
    "analysis": "OPENAI_FT_MODEL_ANALYSIS",
    "report": "OPENAI_FT_MODEL_REPORT",
}


@dataclass
class FinetuneResult:
    ok: bool
    data: Any = None
    error: str | None = None


def _client():
    """Return an OpenAI client, raising ImportError or ValueError if unavailable."""
    try:
        from openai import OpenAI
    except ImportError as exc:
        raise ImportError("openai package is required: pip install openai") from exc
    key = getattr(settings, "OPENAI_API_KEY", "").strip()
    if not key:
        raise ValueError("OPENAI_API_KEY is not set in settings/environment.")
    return OpenAI(api_key=key)


# ---------------------------------------------------------------------------
# JSONL preparation
# ---------------------------------------------------------------------------

def prepare_jsonl(feature: str) -> FinetuneResult:
    """Build JSONL string for a given feature from the training dataset."""
    from apps.tg.services.finetune_datasets import DATASETS

    examples = DATASETS.get(feature)
    if not examples:
        return FinetuneResult(ok=False, error=f"No dataset for feature '{feature}'.")

    lines = []
    for ex in examples:
        lines.append(json.dumps(ex, ensure_ascii=False))
    jsonl = "\n".join(lines) + "\n"

    logger.info("finetune: prepared %d examples for feature=%s (%d bytes)", len(examples), feature, len(jsonl))
    return FinetuneResult(ok=True, data={"jsonl": jsonl, "count": len(examples)})


# ---------------------------------------------------------------------------
# Upload training file
# ---------------------------------------------------------------------------

def upload_training_file(feature: str, jsonl: str) -> FinetuneResult:
    """Upload JSONL bytes to OpenAI Files API and return the file_id."""
    try:
        client = _client()
    except (ImportError, ValueError) as exc:
        return FinetuneResult(ok=False, error=str(exc))

    filename = f"tg_finetune_{feature}.jsonl"
    file_bytes = jsonl.encode()
    try:
        response = client.files.create(
            file=(filename, io.BytesIO(file_bytes), "application/jsonl"),
            purpose="fine-tune",
        )
        file_id = response.id
        logger.info("finetune: uploaded file %s for feature=%s", file_id, feature)
        return FinetuneResult(ok=True, data={"file_id": file_id, "filename": filename, "bytes": len(file_bytes)})
    except Exception as exc:
        logger.exception("finetune: file upload failed for feature=%s", feature)
        return FinetuneResult(ok=False, error=str(exc))


# ---------------------------------------------------------------------------
# Start fine-tuning job
# ---------------------------------------------------------------------------

def start_fine_tune_job(feature: str, file_id: str, *, base_model: str | None = None) -> FinetuneResult:
    """Create a fine-tuning job and return the job_id."""
    try:
        client = _client()
    except (ImportError, ValueError) as exc:
        return FinetuneResult(ok=False, error=str(exc))

    model = base_model or getattr(settings, "OPENAI_FINE_TUNE_BASE_MODEL", "gpt-4o-mini-2024-07-18")
    suffix = f"tg-{feature}"
    try:
        job = client.fine_tuning.jobs.create(
            training_file=file_id,
            model=model,
            suffix=suffix,
        )
        logger.info("finetune: started job %s for feature=%s base=%s", job.id, feature, model)
        return FinetuneResult(
            ok=True,
            data={
                "job_id": job.id,
                "status": job.status,
                "model": model,
                "feature": feature,
            },
        )
    except Exception as exc:
        logger.exception("finetune: job creation failed for feature=%s", feature)
        return FinetuneResult(ok=False, error=str(exc))


# ---------------------------------------------------------------------------
# Poll job status
# ---------------------------------------------------------------------------

def get_job_status(job_id: str) -> FinetuneResult:
    """Retrieve current status of a fine-tuning job."""
    try:
        client = _client()
    except (ImportError, ValueError) as exc:
        return FinetuneResult(ok=False, error=str(exc))

    try:
        job = client.fine_tuning.jobs.retrieve(job_id)
        fine_tuned_model = getattr(job, "fine_tuned_model", None)
        return FinetuneResult(
            ok=True,
            data={
                "job_id": job.id,
                "status": job.status,
                "model": job.model,
                "fine_tuned_model": fine_tuned_model,
                "trained_tokens": getattr(job, "trained_tokens", None),
                "error": getattr(job, "error", None),
            },
        )
    except Exception as exc:
        logger.exception("finetune: status retrieval failed for job=%s", job_id)
        return FinetuneResult(ok=False, error=str(exc))


# ---------------------------------------------------------------------------
# List recent fine-tuning events
# ---------------------------------------------------------------------------

def get_job_events(job_id: str, limit: int = 20) -> FinetuneResult:
    """Retrieve the most recent events for a fine-tuning job."""
    try:
        client = _client()
    except (ImportError, ValueError) as exc:
        return FinetuneResult(ok=False, error=str(exc))

    try:
        events_page = client.fine_tuning.jobs.list_events(fine_tuning_job_id=job_id, limit=limit)
        events = [
            {
                "created_at": e.created_at,
                "level": e.level,
                "message": e.message,
            }
            for e in (events_page.data or [])
        ]
        return FinetuneResult(ok=True, data={"events": events})
    except Exception as exc:
        logger.exception("finetune: event listing failed for job=%s", job_id)
        return FinetuneResult(ok=False, error=str(exc))


# ---------------------------------------------------------------------------
# Activate — print env var instruction
# ---------------------------------------------------------------------------

def activate_model(feature: str, model_id: str) -> FinetuneResult:
    """
    Return the env var name and value that enables a fine-tuned model for a feature.
    The caller (management command) prints the instruction; nothing is written to disk.
    """
    env_var = FEATURE_ENV_VARS.get(feature)
    if not env_var:
        return FinetuneResult(ok=False, error=f"Unknown feature '{feature}'. Valid: {list(FEATURE_ENV_VARS)}")
    return FinetuneResult(
        ok=True,
        data={
            "env_var": env_var,
            "model_id": model_id,
            "instruction": f"Add to your .env:\n  {env_var}={model_id}",
        },
    )
