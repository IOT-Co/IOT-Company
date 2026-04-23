"""
Flatten common LoRa / LNS HTTP webhook envelopes so ingest_mapping vendor_keys apply.

Merges nested JSON dicts to the top level only when a key is not already set at top
level (explicit device fields win). Does not decode binary application payloads.
"""

from __future__ import annotations

import copy
from typing import Any


def _merge_dict_shallow(dst: dict[str, Any], src: dict[str, Any]) -> None:
    for k, v in src.items():
        if k not in dst:
            dst[k] = v


def unwrap_lorawan_application_payload(raw: dict[str, Any] | None) -> dict[str, Any]:
    """
    Return a deep copy of ``raw`` with typical LNS wrapper fields merged up.

    Supported sources (each must be a ``dict`` to merge):
    - The Things Stack / TTN v3: ``uplink_message.decoded_payload``
    - ChirpStack-style integrations: top-level ``object``
    - Some forwarders: top-level ``payload_fields``
    """
    data = copy.deepcopy(raw) if raw else {}

    um = data.get("uplink_message")
    if isinstance(um, dict):
        dp = um.get("decoded_payload")
        if isinstance(dp, dict):
            _merge_dict_shallow(data, dp)

    obj = data.get("object")
    if isinstance(obj, dict):
        _merge_dict_shallow(data, obj)

    pf = data.get("payload_fields")
    if isinstance(pf, dict):
        _merge_dict_shallow(data, pf)

    return data
