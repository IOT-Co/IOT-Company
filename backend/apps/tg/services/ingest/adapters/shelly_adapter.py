"""
Shelly family: extends generic mapping with common nested webhook shapes.

One adapter for many Shelly models; extra keys are ignored or folded via vendor_keys.
"""

from __future__ import annotations

import copy
from typing import Any

from apps.tg.services.ingest.adapters.generic_http_adapter import GenericHttpAdapter
from apps.tg.services.ingest.canonical_schema import coerce_float, merge_measurement_dict
from apps.tg.services.ingest.context import IngestContext


def _fold_shelly_nested(data: dict[str, Any], measurements: dict[str, Any]) -> dict[str, float]:
    """Extract tmp/hum (and variants) from nested Shelly-style objects."""
    extra: dict[str, float] = {}

    candidates: list[dict[str, Any]] = []
    for key in ("params", "data", "sensor", "sensors"):
        block = data.get(key)
        if isinstance(block, dict):
            candidates.append(block)

    # Array of sensor readings
    blk = data.get("sensors") or data.get("sensor_values")
    if isinstance(blk, list):
        for item in blk:
            if isinstance(item, dict):
                candidates.append(item)

    alias_map = {
        "tmp": "temperature",
        "temperature": "temperature",
        "hum": "humidity",
        "humidity": "humidity",
    }
    for block in candidates:
        for src, dest in alias_map.items():
            if src in block:
                f = coerce_float(block[src])
                if f is not None:
                    extra[dest] = f

    # Gen2/Gen3 Shelly.GetStatus: component entries like "temperature:0" -> { "tC": … }, "humidity:0" -> { "rh": … }
    for _key, block in data.items():
        if not isinstance(block, dict):
            continue
        tc = coerce_float(block.get("tC"))
        if tc is not None:
            extra["temperature"] = tc
        rh = coerce_float(block.get("rh"))
        if rh is not None:
            extra["humidity"] = rh
    return extra


class ShellyAdapter(GenericHttpAdapter):
    name = "shelly"

    def normalize(self, raw: dict[str, Any], context: IngestContext) -> dict[str, Any]:
        data = copy.deepcopy(raw) if raw else {}
        nested = _fold_shelly_nested(data, {})
        if nested:
            m = data.get("measurements")
            if not isinstance(m, dict):
                m = {}
            data["measurements"] = merge_measurement_dict(m, nested)
        return super().normalize(data, context)

    def sample_payload_hint(self) -> dict[str, Any]:
        return {
            "device_serial": "TG-SHELLY-001",
            "tmp": 22.5,
            "hum": 41.0,
            "timestamp": "2026-03-28T20:00:00Z",
        }
