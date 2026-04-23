"""Run adapter normalization and return payload + ingest_meta for storage."""

from __future__ import annotations

import copy
from typing import TYPE_CHECKING, Any

from apps.tg.services.device_type_effective import effective_measurement_schema
from apps.tg.services.ingest.adapter_registry import resolve_adapter
from apps.tg.services.ingest.context import IngestContext
from apps.tg.services.ingest.errors import IngestAdapterError, UnknownAdapterError
from apps.tg.services.ingest.mapping import merged_ingest_mapping

if TYPE_CHECKING:
    from apps.tg.models import Device


def normalize_ingest_payload_with_meta(
    raw: dict[str, Any],
    device: Device | None,
    *,
    url_vendor: str | None = None,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """
    Normalize for IngestSerializer.

    Returns (normalized_body, ingest_meta) where ingest_meta is safe to nest under raw_payload.
    """
    if not device:
        data = copy.deepcopy(raw) if raw else {}
        if "device_serial" not in data and isinstance(data.get("serial"), str):
            data["device_serial"] = data["serial"]
        return data, {}

    try:
        adapter = resolve_adapter(device, url_vendor)
    except UnknownAdapterError:
        raise

    ms = effective_measurement_schema(device)
    im = merged_ingest_mapping(device)
    ctx = IngestContext(
        device=device,
        measurement_schema=ms,
        ingest_mapping=im,
        url_vendor=url_vendor,
    )

    try:
        normalized = adapter.normalize(raw or {}, ctx)
    except IngestAdapterError:
        raise
    except Exception as exc:
        raise IngestAdapterError(
            f"Ingest normalization failed: {exc}",
            code="normalize_failed",
        ) from exc

    meta = {
        "adapter": adapter.name,
        "url_vendor": (url_vendor or "").strip() or None,
    }
    return normalized, meta


def normalize_ingest_payload(
    raw: dict[str, Any],
    device: Device | None,
    *,
    url_vendor: str | None = None,
) -> dict[str, Any]:
    """Backward-compatible: normalized body only."""
    body, _ = normalize_ingest_payload_with_meta(raw, device, url_vendor=url_vendor)
    return body
