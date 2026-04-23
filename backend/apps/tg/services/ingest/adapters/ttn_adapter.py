"""The Things Stack / TTN-style webhook: unwrap LoRa envelope then generic mapping."""

from __future__ import annotations

from typing import Any

from apps.tg.services.ingest.adapters.generic_http_adapter import GenericHttpAdapter
from apps.tg.services.ingest.context import IngestContext
from apps.tg.services.ingest.lorawan_webhook import unwrap_lorawan_application_payload


class TtnLorawanAdapter(GenericHttpAdapter):
    """First-class ``ttn`` slug: same unwrap as dragino/milesight + config-driven vendor_keys."""

    name = "ttn"

    def normalize(self, raw: dict[str, Any], context: IngestContext) -> dict[str, Any]:
        unwrapped = unwrap_lorawan_application_payload(raw or {})
        return super().normalize(unwrapped, context)
