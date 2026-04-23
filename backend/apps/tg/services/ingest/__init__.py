"""Multi-vendor telemetry normalization: adapters → canonical ingest shape."""

from apps.tg.services.ingest.errors import IngestAdapterError, UnknownAdapterError
from apps.tg.services.ingest.pipeline import normalize_ingest_payload_with_meta

__all__ = [
    "IngestAdapterError",
    "UnknownAdapterError",
    "normalize_ingest_payload_with_meta",
]
