"""
Deterministic time-series anomaly helpers (z-score, rate spike, jump, drift).

Pure functions — no Django imports — for unit testing and reuse.
"""
from __future__ import annotations

import statistics
from dataclasses import dataclass
from datetime import datetime
from typing import Sequence


@dataclass(frozen=True)
class AnomalyCandidate:
    """Single detection outcome before persistence."""

    anomaly_type: str
    severity: str  # info | warning | critical
    confidence_score: float
    actual_value: float | None
    baseline_value: float | None
    deviation_score: float | None
    summary: str


def _values(series: Sequence[tuple[datetime, float]]) -> list[float]:
    return [float(v) for _, v in series]


def _mean_std(vals: list[float]) -> tuple[float, float]:
    if len(vals) < 2:
        return (vals[0] if vals else 0.0, 0.0)
    m = statistics.mean(vals)
    try:
        s = statistics.stdev(vals)
    except statistics.StatisticsError:
        s = 0.0
    return m, s


def detect_zscore(
    series: Sequence[tuple[datetime, float]],
    *,
    z_threshold: float = 3.0,
    min_points: int = 8,
) -> AnomalyCandidate | None:
    """Last point vs mean/std of prior window."""
    if len(series) < min_points:
        return None
    vals = _values(series)
    last = vals[-1]
    prior = vals[:-1]
    m, s = _mean_std(prior)
    if s < 1e-12:
        return None
    z = abs(last - m) / s
    if z < z_threshold:
        return None
    conf = min(0.99, 0.5 + 0.15 * (z - z_threshold))
    sev = "critical" if z >= z_threshold + 2 else "warning"
    return AnomalyCandidate(
        anomaly_type="",  # filled by caller
        severity=sev,
        confidence_score=conf,
        actual_value=last,
        baseline_value=m,
        deviation_score=z,
        summary=f"Reading deviates from recent baseline (z≈{z:.2f} vs prior window).",
    )


def detect_rate_spike(
    series: Sequence[tuple[datetime, float]],
    *,
    short_n: int = 3,
    long_n: int = 20,
    min_points: int = 12,
    ratio_threshold: float = 2.5,
) -> AnomalyCandidate | None:
    """Short-window mean rate of change vs long-window volatility."""
    if len(series) < min_points:
        return None
    vals = _values(series)
    # step deltas
    deltas = [abs(vals[i] - vals[i - 1]) for i in range(1, len(vals))]
    if len(deltas) < long_n:
        return None
    short_delta = abs(vals[-1] - vals[-short_n]) / max(short_n, 1)
    long_slice = deltas[-long_n:]
    baseline = statistics.mean(long_slice) + 1e-9
    ratio = short_delta / baseline
    if ratio < ratio_threshold:
        return None
    conf = min(0.95, 0.45 + 0.1 * ratio)
    return AnomalyCandidate(
        anomaly_type="",
        severity="warning" if ratio < ratio_threshold * 1.5 else "critical",
        confidence_score=conf,
        actual_value=vals[-1],
        baseline_value=statistics.mean(vals[-long_n:]),
        deviation_score=ratio,
        summary="Rate of change in the short window exceeds typical variability in the longer window.",
    )


def detect_sudden_jump(
    series: Sequence[tuple[datetime, float]],
    *,
    min_points: int = 6,
    multiplier: float = 4.0,
) -> AnomalyCandidate | None:
    """Single step larger than `multiplier` * median step magnitude."""
    vals = _values(series)
    if len(vals) < min_points:
        return None
    steps = [abs(vals[i] - vals[i - 1]) for i in range(1, len(vals))]
    med = statistics.median(steps[:-1]) if len(steps) > 1 else steps[0]
    if med < 1e-12:
        return None
    last_step = abs(vals[-1] - vals[-2])
    if last_step < multiplier * med:
        return None
    ratio = last_step / med
    return AnomalyCandidate(
        anomaly_type="",
        severity="critical" if ratio >= multiplier * 2 else "warning",
        confidence_score=min(0.92, 0.4 + 0.08 * ratio),
        actual_value=vals[-1],
        baseline_value=vals[-2],
        deviation_score=ratio,
        summary="Sudden step change compared to typical reading-to-reading variation.",
    )


def detect_short_vs_long_drift(
    series: Sequence[tuple[datetime, float]],
    *,
    short_n: int = 5,
    long_n: int = 40,
    min_points: int = 25,
    relative_shift: float = 0.35,
) -> AnomalyCandidate | None:
    """Short-window mean shifted vs long-window mean (fraction of long std)."""
    vals = _values(series)
    if len(vals) < min_points:
        return None
    short = statistics.mean(vals[-short_n:])
    long_slice = vals[-long_n:]
    long_m, long_s = _mean_std(long_slice)
    if long_s < 1e-12:
        return None
    shift = abs(short - long_m) / long_s
    if shift < relative_shift * 3:  # need ~1 std if relative_shift ~0.35 -> use 3* for sensitivity
        return None
    if shift < 2.0:  # require at least ~2 sigma shift between regimes
        return None
    return AnomalyCandidate(
        anomaly_type="",
        severity="warning",
        confidence_score=min(0.88, 0.35 + 0.05 * shift),
        actual_value=short,
        baseline_value=long_m,
        deviation_score=shift,
        summary="Short-term level differs from longer baseline (possible drift or regime change).",
    )


def detect_sustained_deviation(
    series: Sequence[tuple[datetime, float]],
    *,
    band_sigma: float = 2.0,
    min_consecutive: int = 3,
    min_points: int = 15,
) -> AnomalyCandidate | None:
    """Detect consecutive readings that all stay outside the mean ± band_sigma window."""
    vals = _values(series)
    if len(vals) < min_points:
        return None
    # Use the first 80% of the series as baseline to avoid contaminating with the anomaly itself.
    baseline_end = max(min_points - min_consecutive, int(len(vals) * 0.8))
    baseline = vals[:baseline_end]
    m, s = _mean_std(baseline)
    if s < 1e-12:
        return None
    upper = m + band_sigma * s
    lower = m - band_sigma * s

    # Count the longest run of tail readings outside the band.
    tail = vals[baseline_end:]
    if not tail:
        return None
    run = 0
    direction = 0
    for v in tail:
        if v > upper:
            if direction >= 0:
                run += 1
                direction = 1
            else:
                run = 1
                direction = 1
        elif v < lower:
            if direction <= 0:
                run += 1
                direction = -1
            else:
                run = 1
                direction = -1
        else:
            run = 0
            direction = 0

    if run < min_consecutive:
        return None

    actual = vals[-1]
    shift = abs(actual - m) / s
    conf = min(0.90, 0.40 + 0.06 * run)
    dir_label = "above" if direction > 0 else "below"
    return AnomalyCandidate(
        anomaly_type="",
        severity="warning",
        confidence_score=conf,
        actual_value=actual,
        baseline_value=m,
        deviation_score=shift,
        summary=(
            f"{run} consecutive readings {dir_label} the {band_sigma}σ band "
            f"(baseline {m:.4g} ± {s:.4g})."
        ),
    )


def merge_candidates(
    candidates: list[AnomalyCandidate | None],
    anomaly_type: str,
) -> AnomalyCandidate | None:
    """Keep strongest by severity then confidence."""
    ranked: list[AnomalyCandidate] = []
    for c in candidates:
        if c is None:
            continue
        ranked.append(
            AnomalyCandidate(
                anomaly_type=anomaly_type,
                severity=c.severity,
                confidence_score=c.confidence_score,
                actual_value=c.actual_value,
                baseline_value=c.baseline_value,
                deviation_score=c.deviation_score,
                summary=c.summary,
            )
        )
    if not ranked:
        return None
    order = {"critical": 3, "warning": 2, "info": 1}

    def key(c: AnomalyCandidate) -> tuple[int, float]:
        return (order.get(c.severity, 0), c.confidence_score)

    return max(ranked, key=key)
