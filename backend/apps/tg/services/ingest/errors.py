from __future__ import annotations


class IngestAdapterError(Exception):
    """Normalization failed; carries a stable API ``code``."""

    def __init__(self, message: str, code: str = "normalize_failed"):
        super().__init__(message)
        self.code = code
        self.message = message


class UnknownAdapterError(IngestAdapterError):
    def __init__(self, adapter_slug: str):
        super().__init__(
            f"Unknown ingest adapter: {adapter_slug!r}.",
            code="unknown_adapter",
        )
        self.adapter_slug = adapter_slug
