"""Unit tests for deterministic AI service helpers (no DB)."""
from datetime import datetime, timedelta, timezone

from apps.tg.services.anomaly_detection import (
    detect_rate_spike,
    detect_sudden_jump,
    detect_zscore,
    merge_candidates,
)
from apps.tg.services.device_ai_profile import anomaly_type_for_measurement
from apps.tg.services.predictive_engine import build_prediction, linear_slope_per_second


def dt_series(base: datetime, values: list[float]) -> list[tuple[datetime, float]]:
    out = []
    t = base
    for v in values:
        out.append((t, v))
        t += timedelta(hours=1)
    return out


def test_zscore_detects_outlier():
    base = datetime(2025, 1, 1, tzinfo=timezone.utc)
    # slight noise so population stdev is non-zero
    vals = [1.0 + (i % 3) * 0.01 for i in range(15)] + [10.0]
    s = dt_series(base, vals)
    c = detect_zscore(s, z_threshold=2.5, min_points=8)
    assert c is not None
    assert c.actual_value == 10.0
    merged = merge_candidates([c], "unusual_pressure_pattern")
    assert merged is not None
    assert merged.anomaly_type == "unusual_pressure_pattern"


def test_sudden_jump():
    base = datetime(2025, 1, 1, tzinfo=timezone.utc)
    vals = [1.0, 1.01, 0.99, 1.0, 1.02, 50.0]
    s = dt_series(base, vals)
    c = detect_sudden_jump(s, min_points=4, multiplier=3.0)
    assert c is not None
    assert c.severity in ("warning", "critical")


def test_rate_spike():
    base = datetime(2025, 1, 1, tzinfo=timezone.utc)
    # flat history then sharp ramp in last few points
    vals = [0.0] * 25 + [0.1, 0.2, 2.0, 4.0, 8.0]
    s = dt_series(base, vals)
    c = detect_rate_spike(s, min_points=12, ratio_threshold=1.5, short_n=2, long_n=15)
    assert c is not None


def test_anomaly_type_mapping():
    assert anomaly_type_for_measurement("piezometer", "pressure") == "unusual_pressure_pattern"
    assert anomaly_type_for_measurement("tiltmeter", "tilt_x") == "tilt_trend_deviation"


def test_linear_slope_and_prediction():
    base = datetime(2025, 1, 1, tzinfo=timezone.utc)
    s = dt_series(base, [0.0, 1.0, 2.0, 3.0, 4.0, 5.0])
    m = linear_slope_per_second(s)
    assert m is not None
    assert m > 0
    p = build_prediction("pressure", "24h", s, threshold=200.0, operator="gt")
    assert p is not None
    assert p.risk_level in ("stable", "watch", "at_risk")
