"""
Generic HTTP adapter: config-driven vendor key → measurement mapping and field aliases.

Uses merged ingest_mapping: vendor_keys, vendor_payload_map, field_aliases, vendor_preset.
"""

from __future__ import annotations

import copy
from typing import Any

from django.utils import timezone

from apps.tg.services.ingest.base_adapter import BaseIngestAdapter
from apps.tg.services.ingest.canonical_schema import (
    coerce_float,
    coerce_int_optional,
    merge_measurement_dict,
)
from apps.tg.services.ingest.context import IngestContext


class GenericHttpAdapter(BaseIngestAdapter):
    name = "generic_http"

    def normalize(self, raw: dict[str, Any], context: IngestContext) -> dict[str, Any]:
        data = copy.deepcopy(raw) if raw else {}

        if "device_serial" not in data and isinstance(data.get("serial"), str):
            data["device_serial"] = data["serial"]

        im = context.ingest_mapping
        vendor_keys: dict[str, str] = im.get("vendor_keys") or {}
        field_aliases: dict[str, str] = im.get("field_aliases") or {}

        # Map vendor top-level names → battery / signal_strength / status
        canonical_field_targets = {"battery", "signal_strength", "status"}
        for src, dest in field_aliases.items():
            if dest not in canonical_field_targets:
                continue
            if src not in data:
                continue
            if dest == "battery":
                b = coerce_int_optional(data[src])
                if b is not None:
                    data["battery"] = b
            elif dest == "signal_strength":
                s = coerce_int_optional(data[src])
                if s is not None:
                    data["signal_strength"] = s
            elif dest == "status" and isinstance(data[src], str):
                data["status"] = data[src].strip() or data.get("status", "online")

        measurements = data.get("measurements")
        if measurements is None:
            measurements = {}
        elif not isinstance(measurements, dict):
            measurements = {}

        folded: dict[str, float] = {}
        for src, dest in vendor_keys.items():
            val = None
            from_measurements = False
            if src in data:
                val = data[src]
            elif src in measurements:
                val = measurements[src]
                from_measurements = True
            else:
                continue
            f = coerce_float(val)
            if f is not None:
                folded[dest] = f
                if from_measurements:
                    measurements.pop(src, None)

        data["measurements"] = merge_measurement_dict(measurements, folded)

        if not data.get("timestamp"):
            data["timestamp"] = timezone.now().isoformat().replace("+00:00", "Z")

        return data

    def sample_payload_hint(self) -> dict[str, Any]:
        return {
            "device_serial": "TG-DEVICE-001",
            "timestamp": "2026-03-28T20:00:00Z",
            "measurements": {"temperature": 22.5, "humidity": 41.0},
            "battery": 91,
            "signal_strength": -60,
            "status": "online",
        }
