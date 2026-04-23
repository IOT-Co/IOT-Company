"""Normalize persisted dashboard layout JSON for User.dashboard_layout."""

from __future__ import annotations

from typing import Any

LAYOUT_VERSION = 1

# Keep in sync with frontend `DASHBOARD_WIDGET_IDS` / `layoutStorage.ts`.
WIDGET_IDS: tuple[str, ...] = (
    "project_switcher",
    "ai_insights",
    "kpi_strip",
    "sensor_charts",
    "fleet_metrics",
    "alerts_activity",
)

_DEFAULT_ORDER = list(WIDGET_IDS)
_KNOWN = frozenset(WIDGET_IDS)


def default_dashboard_layout() -> dict[str, Any]:
    return {
        "version": LAYOUT_VERSION,
        "order": list(_DEFAULT_ORDER),
        "hidden": [],
    }


def normalize_dashboard_layout(raw: Any) -> dict[str, Any]:
    if not isinstance(raw, dict):
        return default_dashboard_layout()

    order_in = raw.get("order")
    hidden_in = raw.get("hidden")

    order: list[str] = []
    if isinstance(order_in, list):
        for x in order_in:
            if isinstance(x, str) and x in _KNOWN and x not in order:
                order.append(x)
    for wid in _DEFAULT_ORDER:
        if wid not in order:
            order.append(wid)

    hidden: list[str] = []
    if isinstance(hidden_in, list):
        for x in hidden_in:
            if isinstance(x, str) and x in _KNOWN and x not in hidden:
                hidden.append(x)

    return {
        "version": LAYOUT_VERSION,
        "order": order,
        "hidden": hidden,
    }
