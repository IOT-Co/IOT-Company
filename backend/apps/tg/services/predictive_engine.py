"""
Deterministic linear trend projection and threshold proximity (estimates only).
"""
from __future__ import annotations

import statistics
from dataclasses import dataclass
from datetime import datetime
from typing import Sequence


@dataclass(frozen=True)
class PredictionCandidate:
    measurement_key: str
    forecast_horizon: str  # "24h", "7d", "30d"
    current_value: float | None
    projected_value: float | None
    projected_threshold: float | None
    risk_level: str  # stable | watch | at_risk
    confidence_score: float
    explanation: str


def _horizon_to_seconds(horizon: str) -> float:
    h = horizon.strip().lower()
    if h.endswith("h"):
        return float(h[:-1]) * 3600
    if h.endswith("d"):
        return float(h[:-1]) * 86400
    return 86400.0


def linear_slope_per_second(series: Sequence[tuple[datetime, float]]) -> float | None:
    if len(series) < 4:
        return None
    t0 = series[0][0].timestamp()
    xs = [p[0].timestamp() - t0 for p in series]
    ys = [p[1] for p in series]
    n = len(xs)
    mx = statistics.mean(xs)
    my = statistics.mean(ys)
    num = sum((xs[i] - mx) * (ys[i] - my) for i in range(n))
    den = sum((xs[i] - mx) ** 2 for i in range(n)) + 1e-18
    slope_per_sec = num / den
    return slope_per_sec


def evaluate_threshold_proximity(
    current: float,
    slope_per_sec: float,
    horizon_sec: float,
    threshold: float | None,
    operator: str | None,
) -> tuple[str, float, str, float | None]:
    """
    Returns risk_level, confidence, explanation, projected_value.
    """
    projected = current + slope_per_sec * horizon_sec
    if threshold is None or not operator:
        # Trend-only wording
        if abs(slope_per_sec) < 1e-12:
            return (
                "stable",
                0.55,
                "Recent trend is flat; no projection toward a configured threshold was evaluated.",
                projected,
            )
        direction = "upward" if slope_per_sec > 0 else "downward"
        return (
            "watch",
            0.5,
            f"Recent linear trend is {direction}; projected estimate over the horizon is approximately {projected:.6g} (not a guarantee).",
            projected,
        )

    will_breach = False
    op = operator
    if op == "gt":
        will_breach = projected > threshold
    elif op == "gte":
        will_breach = projected >= threshold
    elif op == "lt":
        will_breach = projected < threshold
    elif op == "lte":
        will_breach = projected <= threshold
    else:
        will_breach = False

    distance = abs(projected - threshold) / (abs(threshold) + 1e-9)
    if will_breach:
        return (
            "at_risk",
            min(0.85, 0.55 + 0.1 / (distance + 0.05)),
            f"Trend suggests the reading may approach or cross the configured threshold ({threshold:.6g}) within the projection window; projected estimate ≈ {projected:.6g}.",
            projected,
        )
    if distance < 0.08:
        return (
            "watch",
            0.55,
            f"Trend remains within limits but projected estimate ({projected:.6g}) is relatively close to threshold ({threshold:.6g}).",
            projected,
        )
    return (
        "stable",
        0.5,
        f"Projected estimate over the horizon is approximately {projected:.6g}; no immediate threshold approach indicated under the linear model used.",
        projected,
    )


def build_prediction(
    measurement_key: str,
    horizon: str,
    series: Sequence[tuple[datetime, float]],
    threshold: float | None,
    operator: str | None,
) -> PredictionCandidate | None:
    if len(series) < 5:
        return None
    slope = linear_slope_per_second(series)
    if slope is None:
        return None
    current = series[-1][1]
    hs = _horizon_to_seconds(horizon)
    risk, conf, expl, proj = evaluate_threshold_proximity(
        current, slope, hs, threshold, operator
    )
    return PredictionCandidate(
        measurement_key=measurement_key,
        forecast_horizon=horizon,
        current_value=current,
        projected_value=proj,
        projected_threshold=threshold,
        risk_level=risk,
        confidence_score=conf,
        explanation=expl,
    )
