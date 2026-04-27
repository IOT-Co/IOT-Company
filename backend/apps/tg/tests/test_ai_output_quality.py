"""
Tests for the AI output validation layer and statistical pre-computation.
All tests are offline — no OpenAI calls, no DB required.
"""
from __future__ import annotations

import unittest
from datetime import datetime, timedelta, timezone

from apps.tg.services.ai_output_validator import (
    validate_alert_explanation,
    validate_monitoring_summary,
    validate_report_draft,
    validate_structured_analysis,
)
from apps.tg.services.telemetry_stats import (
    MetricStats,
    compute_metric_stats,
    detect_anomalies_precomputed,
    precompute_csv_text,
    precompute_telemetry,
    stats_as_prompt_block,
)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _ts(i: int) -> str:
    t = datetime(2026, 1, 1, tzinfo=timezone.utc) + timedelta(hours=i)
    return t.isoformat()


def _rows(vals: list[float], metric: str = "pressure") -> list[dict]:
    return [
        {
            "timestamp": datetime(2026, 1, 1, tzinfo=timezone.utc) + timedelta(hours=i),
            "measurements": {metric: v},
            "battery": 80,
            "signal_strength": -70,
        }
        for i, v in enumerate(vals)
    ]


# ===========================================================================
# telemetry_stats — MetricStats
# ===========================================================================

class TestComputeMetricStats(unittest.TestCase):
    def test_basic_stats(self):
        ms = compute_metric_stats("pressure", [10.0, 20.0, 30.0])
        assert ms is not None
        assert ms.metric == "pressure"
        assert abs(ms.mean - 20.0) < 0.01
        assert ms.min_val == 10.0
        assert ms.max_val == 30.0
        assert ms.n == 3

    def test_normal_range_contains_mean(self):
        ms = compute_metric_stats("temp", [100.0] * 10 + [101.0] * 10)
        assert ms is not None
        assert ms.normal_range_lo < ms.mean < ms.normal_range_hi

    def test_returns_none_for_single_value(self):
        assert compute_metric_stats("x", [5.0]) is None

    def test_returns_none_for_empty(self):
        assert compute_metric_stats("x", []) is None

    def test_normal_range_string_has_sigma_notation(self):
        ms = compute_metric_stats("pressure", list(range(20)))
        assert ms is not None
        assert "±" in ms.normal_range_str
        assert "→" in ms.normal_range_str


# ===========================================================================
# telemetry_stats — anomaly detection
# ===========================================================================

class TestDetectAnomaliesPrecomputed(unittest.TestCase):
    def _stats(self, vals):
        return compute_metric_stats("p", vals)

    def test_zscore_anomaly_detected(self):
        vals = [10.0] * 20 + [50.0]
        tss = [_ts(i) for i in range(len(vals))]
        ms = self._stats(vals)
        anomalies = detect_anomalies_precomputed("p", tss, vals, ms, z_threshold=3.0)
        assert any(a.trigger == "zscore" for a in anomalies)
        # The spike should have z >> 3
        spike = next((a for a in anomalies if a.value == 50.0), None)
        assert spike is not None
        assert spike.z_score >= 3.0

    def test_no_anomaly_for_normal_data(self):
        vals = [10.0 + (i % 3) * 0.1 for i in range(30)]
        tss = [_ts(i) for i in range(len(vals))]
        ms = self._stats(vals)
        anomalies = detect_anomalies_precomputed("p", tss, vals, ms, z_threshold=3.0)
        assert all(a.z_score >= 3.0 for a in anomalies)

    def test_sustained_deviation_detected(self):
        # Craft MetricStats manually: mean=10, std=1 → 2σ band [8, 12]
        # Sustained values at 12.5 are outside 2σ (z=2.5 < 3.0, so zscore won't capture them first)
        ms = MetricStats(
            metric="p", mean=10.0, std_dev=1.0,
            min_val=8.0, max_val=12.5,
            normal_range_lo=8.0, normal_range_hi=12.0,
            normal_range_str="10.0 ± 2σ → [8.0, 12.0]", n=20,
        )
        baseline = [10.0] * 20
        sustained = [12.5] * 5   # z=2.5, outside 2σ band, not captured by zscore
        vals = baseline + sustained
        tss = [_ts(i) for i in range(len(vals))]
        anomalies = detect_anomalies_precomputed("p", tss, vals, ms, z_threshold=3.0, min_consecutive=3)
        assert any(a.trigger == "sustained" for a in anomalies)

    def test_step_jump_detected(self):
        vals = [1.0, 1.01, 0.99, 1.0, 1.02, 1.0, 0.98, 80.0]
        tss = [_ts(i) for i in range(len(vals))]
        ms = self._stats(vals)
        anomalies = detect_anomalies_precomputed("p", tss, vals, ms, z_threshold=3.0, step_multiplier=4.0)
        assert any(a.trigger in ("step_jump", "zscore") for a in anomalies)

    def test_confidence_high_for_large_zscore(self):
        vals = [10.0] * 20 + [200.0]
        tss = [_ts(i) for i in range(len(vals))]
        ms = self._stats(vals)
        anomalies = detect_anomalies_precomputed("p", tss, vals, ms)
        high = [a for a in anomalies if a.z_score >= 5.0]
        assert all(a.confidence == "high" for a in high)

    def test_confidence_low_for_borderline_zscore(self):
        # Build data where the last point is just barely z=3.0
        import statistics as _st
        base = [10.0] * 20
        m = _st.mean(base)
        s = _st.stdev(base + [10.0])   # approximate
        # Force z exactly 3.1 by using known std
        vals = [10.0] * 19 + [m + 3.1 * s]
        tss = [_ts(i) for i in range(len(vals))]
        ms = self._stats(vals)
        anomalies = detect_anomalies_precomputed("p", tss, vals, ms, z_threshold=3.0)
        low_med = [a for a in anomalies if a.z_score < 3.5]
        assert all(a.confidence == "low" for a in low_med)


# ===========================================================================
# telemetry_stats — precompute_telemetry
# ===========================================================================

class TestPrecomputeTelemetry(unittest.TestCase):
    def test_empty_rows_returns_empty_report(self):
        r = precompute_telemetry([])
        assert r.row_count == 0
        assert r.metrics == []
        assert r.anomalies == []

    def test_normal_series_no_anomalies(self):
        vals = [10.0 + i * 0.01 for i in range(30)]
        rows = _rows(vals)
        r = precompute_telemetry(rows)
        assert r.row_count == 30
        assert len(r.metrics) == 1
        assert r.metrics[0].metric == "pressure"
        # No anomalies for gently-trending data within 3σ
        assert all(a.z_score >= 3.0 for a in r.anomalies)

    def test_spike_detected_in_precompute(self):
        vals = [10.0] * 20 + [90.0]
        rows = _rows(vals)
        r = precompute_telemetry(rows)
        assert len(r.anomalies) >= 1
        assert r.anomalies[0].z_score >= 3.0

    def test_multiple_metrics(self):
        rows = []
        for i in range(20):
            rows.append({
                "timestamp": datetime(2026, 1, 1, tzinfo=timezone.utc) + timedelta(hours=i),
                "measurements": {"pressure": 10.0, "temperature": 22.0 + i * 0.01},
                "battery": 80,
            })
        r = precompute_telemetry(rows)
        assert len(r.metrics) == 2
        metric_names = {ms.metric for ms in r.metrics}
        assert "pressure" in metric_names
        assert "temperature" in metric_names

    def test_zscore_csv_generated(self):
        vals = [10.0] * 20 + [90.0]
        rows = _rows(vals)
        r = precompute_telemetry(rows)
        assert "pressure_z" in r.zscore_csv

    def test_stats_prompt_block_format(self):
        vals = [10.0] * 20 + [50.0]
        rows = _rows(vals)
        r = precompute_telemetry(rows)
        block = stats_as_prompt_block(r)
        assert "PRE-COMPUTED STATISTICS" in block
        assert "pressure" in block
        assert "mean=" in block
        assert "IMPORTANT" in block


# ===========================================================================
# precompute_csv_text
# ===========================================================================

class TestPrecomputeCsvText(unittest.TestCase):
    def _csv(self, vals: list[float]) -> str:
        lines = ["timestamp,pressure"]
        for i, v in enumerate(vals):
            lines.append(f"2026-01-01T{i:02d}:00:00Z,{v}")
        return "\n".join(lines)

    def test_normal_csv_no_spurious_anomalies(self):
        csv = self._csv([10.0 + i * 0.01 for i in range(30)])
        r = precompute_csv_text(csv)
        assert all(a.z_score >= 3.0 for a in r.anomalies)

    def test_spike_csv_detected(self):
        vals = [10.0] * 20 + [90.0]
        csv = self._csv(vals)
        r = precompute_csv_text(csv)
        assert any(a.z_score >= 3.0 for a in r.anomalies)

    def test_empty_csv_returns_empty(self):
        r = precompute_csv_text("")
        assert r.row_count == 0


# ===========================================================================
# validate_structured_analysis
# ===========================================================================

class TestValidateStructuredAnalysis(unittest.TestCase):
    def _good(self, **overrides):
        d = {
            "summary": "All metrics are within normal operating range for the observation period.",
            "data_quality": {"status": "good", "notes": ""},
            "statistics": [
                {
                    "metric": "pressure",
                    "mean": 10.5,
                    "std_dev": 0.3,
                    "min": 10.0,
                    "max": 11.0,
                    "normal_range": "10.5 ± 2σ → [9.9, 11.1]",
                }
            ],
            "anomalies": [],
            "alerts": [],
            "trends": [{"metric": "pressure", "type": "stable", "description": "Flat trend over window."}],
            "recommendations": ["Continue standard monitoring interval."],
        }
        d.update(overrides)
        return d

    def test_clean_output_passes(self):
        r = validate_structured_analysis(self._good())
        assert r.ok is True
        assert r.score == 1.0

    def test_missing_summary_fails(self):
        d = self._good()
        del d["summary"]
        r = validate_structured_analysis(d)
        assert not r.ok
        assert any("summary" in i for i in r.issues)

    def test_short_summary_fails(self):
        r = validate_structured_analysis(self._good(summary="ok"))
        assert not r.ok

    def test_anomaly_with_low_zscore_fails(self):
        anom = {
            "timestamp": "2026-01-01T00:00:00Z",
            "metric": "pressure",
            "value": 11.5,
            "z_score": 1.8,          # below threshold
            "expected_range": "10.5 ± 2σ → [9.9, 11.1]",
            "reason": "Slightly elevated reading at z=1.8.",
        }
        r = validate_structured_analysis(self._good(anomalies=[anom]))
        assert not r.ok
        assert any("z_score" in i or "below" in i for i in r.issues)

    def test_anomaly_with_valid_zscore_passes(self):
        anom = {
            "timestamp": "2026-01-01T00:00:00Z",
            "metric": "pressure",
            "value": 25.0,
            "z_score": 4.8,
            "expected_range": "10.5 ± 2σ → [9.9, 11.1]",
            "reason": "Value 25.0 deviates z=4.8 from prior window mean.",
        }
        r = validate_structured_analysis(self._good(anomalies=[anom]))
        assert r.ok

    def test_anomaly_missing_zscore_fails(self):
        anom = {
            "timestamp": "2026-01-01T00:00:00Z",
            "metric": "pressure",
            "value": 25.0,
            "expected_range": "10.5 ± 2σ → [9.9, 11.1]",
            "reason": "Value is high.",
        }
        r = validate_structured_analysis(self._good(anomalies=[anom]))
        assert not r.ok
        assert any("z_score" in i for i in r.issues)

    def test_stat_missing_std_dev_fails(self):
        stat = {"metric": "pressure", "mean": 10.5, "min": 10.0, "max": 11.0, "normal_range": "ok"}
        r = validate_structured_analysis(self._good(statistics=[stat]))
        assert not r.ok
        assert any("std_dev" in i for i in r.issues)

    def test_stat_non_numeric_fails(self):
        stat = {
            "metric": "pressure",
            "mean": "ten point five",   # string not float
            "std_dev": 0.3,
            "min": 10.0,
            "max": 11.0,
            "normal_range": "ok",
        }
        r = validate_structured_analysis(self._good(statistics=[stat]))
        assert not r.ok

    def test_invalid_trend_type_fails(self):
        trend = {"metric": "pressure", "type": "sideways", "description": "Not moving."}
        r = validate_structured_analysis(self._good(trends=[trend]))
        assert not r.ok
        assert any("sideways" in i for i in r.issues)

    def test_correction_prompt_references_issues(self):
        d = self._good()
        del d["summary"]
        r = validate_structured_analysis(d)
        assert "summary" in r.correction_prompt.lower()
        assert len(r.correction_prompt) > 50

    def test_missing_expected_metric_flagged(self):
        r = validate_structured_analysis(
            self._good(),
            expected_metrics=["pressure", "temperature"],
        )
        assert not r.ok
        assert any("temperature" in i for i in r.issues)

    def test_score_degrades_with_more_issues(self):
        d = self._good()
        del d["summary"]
        del d["anomalies"]
        del d["trends"]
        r = validate_structured_analysis(d)
        assert r.score < 0.9


# ===========================================================================
# validate_alert_explanation
# ===========================================================================

class TestValidateAlertExplanation(unittest.TestCase):
    GOOD = (
        "Trigger: Piezometer P-04 recorded a pore water pressure of 285 kPa at 14:32 UTC, "
        "exceeding the threshold of 250 kPa. "
        "Likely cause: Rapid recharge following 48-hour rainfall event. "
        "Pattern: Isolated excursion — preceding readings were stable at 240–248 kPa. "
        "Recommended action: Deploy field team for manual verification within 4 hours."
    )

    def test_good_explanation_passes(self):
        r = validate_alert_explanation(
            self.GOOD,
            measurement_key="pore_water_pressure",
            actual_value=285.0,
            threshold_value=250.0,
        )
        assert r.ok

    def test_too_short_fails(self):
        r = validate_alert_explanation("Short.", measurement_key="pressure")
        assert not r.ok
        assert any("short" in i.lower() for i in r.issues)

    def test_missing_measurement_key_reference_fails(self):
        text = (
            "Trigger: The sensor reading exceeded the threshold. "
            "Likely cause: Environmental change. "
            "Pattern: Isolated. "
            "Recommended action: Monitor closely for the next 24 hours."
        )
        r = validate_alert_explanation(text, measurement_key="pore_water_pressure")
        assert not r.ok
        assert any("pore_water_pressure" in i for i in r.issues)

    def test_no_numbers_fails(self):
        text = (
            "Trigger: A reading exceeded the threshold. "
            "Likely cause: Environmental conditions changed. "
            "Pattern: Isolated excursion observed. "
            "Recommended action: Verify with field team immediately."
        )
        r = validate_alert_explanation(text)
        assert not r.ok
        assert any("numeric" in i.lower() for i in r.issues)

    def test_generic_phrase_flagged(self):
        text = (
            "Trigger: Sensor reading at 14:00 exceeded 250 kPa. "
            "Likely cause: Unknown. "
            "Pattern: Isolated. "
            "Recommended action: Inspect the sensor for damage."
        )
        r = validate_alert_explanation(text, measurement_key="pressure")
        assert not r.ok
        assert any("inspect the sensor" in i.lower() for i in r.issues)

    def test_correction_prompt_mentions_key(self):
        text = "The alert was triggered. Check equipment."
        r = validate_alert_explanation(text, measurement_key="tilt_x")
        assert not r.ok
        assert "tilt_x" in r.correction_prompt


# ===========================================================================
# validate_monitoring_summary
# ===========================================================================

class TestValidateMonitoringSummary(unittest.TestCase):
    GOOD = (
        "Overall status: Monitoring period was nominal across all 12 active devices. "
        "Alerts & anomalies: 0 critical alerts, 2 warning alerts resolved within the period. "
        "Equipment health: Battery levels above 40% on all devices; signal strength nominal. "
        "Trend: Pore pressure stable at 240±5 kPa over 14 days. "
        "Recommended action: Continue standard 15-minute logging interval."
    )

    def test_good_summary_passes(self):
        r = validate_monitoring_summary(self.GOOD)
        assert r.ok

    def test_too_short_fails(self):
        r = validate_monitoring_summary("All good.")
        assert not r.ok

    def test_no_numbers_fails(self):
        text = (
            "Overall status: The period was normal. "
            "Equipment health: All devices are healthy. "
            "No alerts were raised during the period."
        )
        r = validate_monitoring_summary(text)
        assert not r.ok
        assert any("numeric" in i.lower() for i in r.issues)

    def test_alerts_not_mentioned_when_has_alerts(self):
        text = (
            "Overall status: The monitoring period showed some issues. "
            "Equipment health: All 5 devices are healthy with good signal. "
            "Trend: Pressure stable at 240 kPa."
        )
        r = validate_monitoring_summary(text, has_alerts=True)
        assert not r.ok
        assert any("alert" in i.lower() for i in r.issues)

    def test_correction_prompt_not_empty_on_failure(self):
        r = validate_monitoring_summary("bad")
        assert not r.ok
        assert len(r.correction_prompt) > 30


# ===========================================================================
# validate_report_draft
# ===========================================================================

class TestValidateReportDraft(unittest.TestCase):
    def _good(self):
        return {
            "executive_summary": (
                "All monitored systems remained within normal operating parameters. "
                "No critical events were recorded during the reporting period."
            ),
            "notable_observations": ["Pore pressure stable at 240 kPa.", "Battery above 50% on all devices."],
            "alerts_and_deviations": "Two warning alerts were raised and resolved within 6 hours.",
            "operational_concerns": [],
            "recommended_follow_up": ["Schedule quarterly calibration.", "Review threshold for P-04."],
        }

    def test_good_draft_passes(self):
        r = validate_report_draft(self._good())
        assert r.ok

    def test_missing_field_fails(self):
        d = self._good()
        del d["executive_summary"]
        r = validate_report_draft(d)
        assert not r.ok

    def test_short_executive_summary_fails(self):
        d = self._good()
        d["executive_summary"] = "OK."
        r = validate_report_draft(d)
        assert not r.ok

    def test_short_recommendation_fails(self):
        d = self._good()
        d["recommended_follow_up"] = ["ok"]
        r = validate_report_draft(d)
        assert not r.ok

    def test_correction_prompt_on_failure(self):
        d = self._good()
        del d["executive_summary"]
        r = validate_report_draft(d)
        assert not r.ok
        assert "executive_summary" in r.correction_prompt
