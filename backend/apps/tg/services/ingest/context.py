from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from apps.tg.models import Device


@dataclass
class IngestContext:
    """Passed to adapters for normalization."""

    device: Device
    measurement_schema: dict[str, Any]
    ingest_mapping: dict[str, Any]
    url_vendor: str | None = None
