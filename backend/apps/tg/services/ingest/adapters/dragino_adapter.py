"""
Dragino / LoRaWAN HTTP ingest: unwrap common LNS webhooks, then generic key mapping.

``ingest_mapping.vendor_keys`` / ``vendor_payload_map`` still define how top-level
(or unwrapped) vendor field names map to canonical measurement keys.
"""

from __future__ import annotations

from typing import Any

from apps.tg.services.ingest.adapters.generic_http_adapter import GenericHttpAdapter
from apps.tg.services.ingest.context import IngestContext
from apps.tg.services.ingest.lorawan_webhook import unwrap_lorawan_application_payload


class DraginoAdapter(GenericHttpAdapter):
    name = "dragino"

    def normalize(self, raw: dict[str, Any], context: IngestContext) -> dict[str, Any]:
        return super().normalize(unwrap_lorawan_application_payload(raw), context)
