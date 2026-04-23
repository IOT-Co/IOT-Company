"""
Normalize vendor-specific ingest JSON into the canonical shape expected by IngestSerializer.

Implementation lives in ``apps.tg.services.ingest`` (adapters + registry). This module
re-exports the stable entry point for existing imports.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from apps.tg.services.ingest.pipeline import normalize_ingest_payload as _normalize

if TYPE_CHECKING:
    from apps.tg.models import Device


def normalize_ingest_payload(raw: dict[str, Any], device: Device | None) -> dict[str, Any]:
    """Return a copy of raw with vendor fields folded into measurements when configured."""
    return _normalize(raw, device, url_vendor=None)
