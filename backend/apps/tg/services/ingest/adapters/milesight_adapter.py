"""
Milesight / Ursalink and similar LNS HTTP ingest: unwrap common webhook envelopes,
then generic key mapping.

Configure ``vendor_keys`` / ``vendor_payload_map`` for application-specific field names.
"""

from __future__ import annotations

from typing import Any

from apps.tg.services.ingest.adapters.generic_http_adapter import GenericHttpAdapter
from apps.tg.services.ingest.context import IngestContext
from apps.tg.services.ingest.lorawan_webhook import unwrap_lorawan_application_payload


class MilesightAdapter(GenericHttpAdapter):
    name = "milesight"

    def normalize(self, raw: dict[str, Any], context: IngestContext) -> dict[str, Any]:
        return super().normalize(unwrap_lorawan_application_payload(raw), context)
