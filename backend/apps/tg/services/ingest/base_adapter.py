from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from apps.tg.services.ingest.context import IngestContext


class BaseIngestAdapter(ABC):
    """Vendor / device-family adapter: raw JSON → dict compatible with IngestSerializer."""

    name: str = "base"

    @abstractmethod
    def normalize(self, raw: dict[str, Any], context: IngestContext) -> dict[str, Any]:
        """Return a shallow/deep copy suitable for IngestSerializer; must not mutate input."""

    def sample_payload_hint(self) -> dict[str, Any] | None:
        """Optional example for docs / admin."""
        return None

    def vendor_display_name(self) -> str:
        """Human label for admin / docs (defaults from slug)."""
        return str(self.name).replace("_", " ").title()

    def validate_raw(self, raw: dict[str, Any]) -> list[str]:
        """Optional pre-normalize checks; return user-facing error strings."""
        return []
