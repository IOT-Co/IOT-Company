"""
Pre-computation layer — deterministic statistics injected into AI prompts so the
model never has to do the arithmetic itself. Eliminates a primary source of
hallucinated z-scores and wrong normal-range strings.
"""
from __future__ import annotations

import statistics
from dataclasses import dataclass, field
from datetime import datetime
from typing import Sequence


@dataclass(frozen=True)
class MetricStats:
    metric: str
    mean: float
    std_dev: float
    min_val: float
    max_val: float
    normal_range_lo: float
    normal_range_hi: float
    normal_range_str: str
    n: int


@dataclass(frozen=True)
class PrecomputedAnomaly:
    timestamp: str
    metric: str
    value: float
    z_score: float
    expected_range: str
    confidence: str          # low | medium | high
    trigger: str             # zscore | step_jump | sustained


@dataclass
class TelemetryStatReport:
    metrics: list[MetricStats] = field(default_factory=list)
    anomalies: list[PrecomputedAnomaly] = field(default_factory=list)
    row_count: int = 0
    time_span_hours: float = 0.0
    # Compact CSV of pre-computed z-scores per row per metric
    zscore_csv: str = ""


def _stdev_safe(vals: list[float]) -> float:
    if len(vals) < 2:
        return 0.0
    try:
        return statistics.stdev(vals)
    except statistics.StatisticsError:
        return 0.0


def _confidence(z: float) -> str:
    if z >= 5.0:
        return "high"
    if z >= 3.5:
        return "medium"
    return "low"


def compute_metric_stats(metric: str, values: list[float]) -> MetricStats | None:
    clean = [v for v in values if v is not None]
    if len(clean) < 2:
        return None
    m = statistics.mean(clean)
    s = _stdev_safe(clean)
    lo = m - 2 * s
    hi = m + 2 * s
    return MetricStats(
        metric=metric,
        mean=round(m, 4),
        std_dev=round(s, 4),
        min_val=round(min(clean), 4),
        max_val=round(max(clean), 4),
        normal_range_lo=round(lo, 4),
        normal_range_hi=round(hi, 4),
        normal_range_str=f"{m:.4g} ± 2σ → [{lo:.4g}, {hi:.4g}]",
        n=len(clean),
    )


def _median_step(values: list[float]) -> float:
    if len(values) < 2:
        return 0.0
    steps = [abs(values[i] - values[i - 1]) for i in range(1, len(values))]
    return statistics.median(steps) if steps else 0.0


def detect_anomalies_precomputed(
    metric: str,
    timestamps: list[str],
    values: list[float],
    stats: MetricStats,
    *,
    z_threshold: float = 3.0,
    step_multiplier: float = 4.0,
    min_consecutive: int = 3,
    band_sigma: float = 2.0,
) -> list[PrecomputedAnomaly]:
    """Return anomalies that meet at least one strict criterion."""
    results: list[PrecomputedAnomaly] = []
    seen_ts: set[str] = set()

    if stats.std_dev < 1e-12:
        return results

    # Per-point z-score scan
    for i, (ts, v) in enumerate(zip(timestamps, values)):
        z = abs(v - stats.mean) / stats.std_dev
        if z >= z_threshold and ts not in seen_ts:
            seen_ts.add(ts)
            results.append(PrecomputedAnomaly(
                timestamp=ts,
                metric=metric,
                value=round(v, 4),
                z_score=round(z, 3),
                expected_range=stats.normal_range_str,
                confidence=_confidence(z),
                trigger="zscore",
            ))

    # Sudden step-jump: last step >= step_multiplier * median step
    if len(values) >= 4:
        med = _median_step(values)
        if med > 1e-12:
            last_step = abs(values[-1] - values[-2]) if len(values) >= 2 else 0.0
            if last_step >= step_multiplier * med:
                ts = timestamps[-1]
                z = abs(values[-1] - stats.mean) / stats.std_dev
                if ts not in seen_ts:
                    seen_ts.add(ts)
                    results.append(PrecomputedAnomaly(
                        timestamp=ts,
                        metric=metric,
                        value=round(values[-1], 4),
                        z_score=round(z, 3),
                        expected_range=stats.normal_range_str,
                        confidence="medium" if z >= 2.5 else "low",
                        trigger="step_jump",
                    ))

    # Sustained deviation: consecutive tail readings outside ±band_sigma
    if len(values) >= 8:
        lo = stats.mean - band_sigma * stats.std_dev
        hi = stats.mean + band_sigma * stats.std_dev
        run = 0
        direction = 0
        for i in range(len(values) - 1, -1, -1):
            v = values[i]
            if v > hi:
                if direction >= 0:
                    run += 1
                    direction = 1
                else:
                    break
            elif v < lo:
                if direction <= 0:
                    run += 1
                    direction = -1
                else:
                    break
            else:
                break
        if run >= min_consecutive:
            # Mark all consecutive outlier points
            for i in range(len(values) - 1, len(values) - 1 - run, -1):
                ts = timestamps[i]
                v = values[i]
                z = abs(v - stats.mean) / stats.std_dev
                if ts not in seen_ts:
                    seen_ts.add(ts)
                    results.append(PrecomputedAnomaly(
                        timestamp=ts,
                        metric=metric,
                        value=round(v, 4),
                        z_score=round(z, 3),
                        expected_range=stats.normal_range_str,
                        confidence=_confidence(z),
                        trigger="sustained",
                    ))

    return results


def precompute_telemetry(
    rows: list[dict],
    *,
    z_threshold: float = 3.0,
) -> TelemetryStatReport:
    """
    Given a list of {timestamp, measurements: {...}, battery, signal_strength} dicts,
    pre-compute statistics and anomalies for every numeric measurement key.
    """
    import io
    import csv as csv_mod

    if not rows:
        return TelemetryStatReport()

    # Collect all metric keys
    all_keys: list[str] = []
    for row in rows:
        for k in (row.get("measurements") or {}):
            if k not in all_keys:
                all_keys.append(k)

    # Build per-metric value lists
    per_metric_vals: dict[str, list[float]] = {k: [] for k in all_keys}
    per_metric_ts: dict[str, list[str]] = {k: [] for k in all_keys}

    for row in rows:
        ts = str(row.get("timestamp", ""))
        m = row.get("measurements") or {}
        for k in all_keys:
            raw = m.get(k)
            if raw is None:
                continue
            try:
                per_metric_vals[k].append(float(raw))
                per_metric_ts[k].append(ts)
            except (TypeError, ValueError):
                continue

    # Compute stats
    metric_stats: list[MetricStats] = []
    all_anomalies: list[PrecomputedAnomaly] = []

    for k in all_keys:
        vals = per_metric_vals[k]
        tss = per_metric_ts[k]
        ms = compute_metric_stats(k, vals)
        if ms is None:
            continue
        metric_stats.append(ms)
        all_anomalies.extend(
            detect_anomalies_precomputed(k, tss, vals, ms, z_threshold=z_threshold)
        )

    # Sort anomalies by z-score descending
    all_anomalies.sort(key=lambda a: a.z_score, reverse=True)

    # Time span
    time_span_hours = 0.0
    try:
        ts_first = rows[0].get("timestamp")
        ts_last = rows[-1].get("timestamp")
        if hasattr(ts_first, "timestamp") and hasattr(ts_last, "timestamp"):
            time_span_hours = (ts_last.timestamp() - ts_first.timestamp()) / 3600
    except Exception:
        pass

    # Build z-score CSV (compact — only points that deviate >1σ to keep tokens low)
    buf = io.StringIO()
    writer = csv_mod.writer(buf)
    writer.writerow(["timestamp"] + [f"{k}_z" for k in all_keys])
    for row in rows:
        ts = str(row.get("timestamp", ""))
        meas = row.get("measurements") or {}
        z_row = [ts]
        for k in all_keys:
            ms = next((ms for ms in metric_stats if ms.metric == k), None)
            raw = meas.get(k)
            if ms and raw is not None and ms.std_dev > 1e-12:
                try:
                    z = (float(raw) - ms.mean) / ms.std_dev
                    z_row.append(f"{z:.2f}")
                except (TypeError, ValueError):
                    z_row.append("")
            else:
                z_row.append("")
        writer.writerow(z_row)
    zscore_csv = buf.getvalue()

    return TelemetryStatReport(
        metrics=metric_stats,
        anomalies=all_anomalies,
        row_count=len(rows),
        time_span_hours=round(time_span_hours, 2),
        zscore_csv=zscore_csv,
    )


def precompute_csv_text(cleaned_csv: str, *, z_threshold: float = 3.0) -> TelemetryStatReport:
    """
    Same as precompute_telemetry but takes a cleaned CSV string as input.
    Used by csv_upload_analysis.
    """
    import io
    import csv as csv_mod

    reader = csv_mod.DictReader(io.StringIO(cleaned_csv))
    try:
        headers = list(reader.fieldnames or [])
    except Exception:
        return TelemetryStatReport()

    ts_col = next((h for h in headers if h.lower() in {
        "timestamp", "time", "datetime", "date", "ts", "created_at", "recorded_at", "logged_at"
    }), None)
    numeric_cols = [h for h in headers if h != ts_col]

    rows_raw = list(reader)

    per_metric_vals: dict[str, list[float]] = {k: [] for k in numeric_cols}
    per_metric_ts: dict[str, list[str]] = {k: [] for k in numeric_cols}

    for row in rows_raw:
        ts = row.get(ts_col, "") if ts_col else ""
        for k in numeric_cols:
            val = (row.get(k) or "").strip()
            if not val:
                continue
            try:
                per_metric_vals[k].append(float(val))
                per_metric_ts[k].append(str(ts))
            except (TypeError, ValueError):
                continue

    metric_stats: list[MetricStats] = []
    all_anomalies: list[PrecomputedAnomaly] = []

    for k in numeric_cols:
        vals = per_metric_vals[k]
        tss = per_metric_ts[k]
        ms = compute_metric_stats(k, vals)
        if ms is None:
            continue
        metric_stats.append(ms)
        all_anomalies.extend(
            detect_anomalies_precomputed(k, tss, vals, ms, z_threshold=z_threshold)
        )

    all_anomalies.sort(key=lambda a: a.z_score, reverse=True)

    return TelemetryStatReport(
        metrics=metric_stats,
        anomalies=all_anomalies,
        row_count=len(rows_raw),
        time_span_hours=0.0,
        zscore_csv="",
    )


def stats_as_prompt_block(report: TelemetryStatReport) -> str:
    """
    Return a compact text block injected into the AI prompt so the model
    does not need to compute statistics — only interpret them.
    """
    lines: list[str] = []

    lines.append(f"## PRE-COMPUTED STATISTICS (authoritative — do not recompute)\n")
    lines.append(f"Rows: {report.row_count} | Time span: {report.time_span_hours:.1f}h\n")

    lines.append("### Per-metric baselines:")
    for ms in report.metrics:
        lines.append(
            f"- {ms.metric}: mean={ms.mean}, σ={ms.std_dev}, "
            f"min={ms.min_val}, max={ms.max_val}, "
            f"normal_range={ms.normal_range_str}"
        )

    if report.anomalies:
        lines.append(f"\n### Pre-detected anomalies (z ≥ 3.0 or step/sustained criterion):")
        for a in report.anomalies:
            lines.append(
                f"- [{a.trigger.upper()}] {a.timestamp} | {a.metric}={a.value} "
                f"| z={a.z_score} | confidence={a.confidence} | range={a.expected_range}"
            )
    else:
        lines.append("\n### Pre-detected anomalies: NONE (all readings within 3σ)")

    lines.append(
        "\nIMPORTANT: Use the above statistics verbatim in your `statistics` array. "
        "Only flag as anomaly what appears in the pre-detected list above. "
        "Do NOT add anomalies not listed above unless they meet the stated thresholds."
    )
    return "\n".join(lines)
