"""
CSV upload parsing + AI structured analysis for user-uploaded telemetry files.
"""
from __future__ import annotations

import csv
import io
from typing import Any

from django.conf import settings

from apps.tg.services.openai_service import chat_json_validated
from apps.tg.services.telemetry_stats import precompute_csv_text, stats_as_prompt_block
from apps.tg.services.ai_output_validator import validate_structured_analysis

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_ROWS_TO_AI = 500
TIMESTAMP_HINTS = {"timestamp", "time", "datetime", "date", "ts", "created_at", "recorded_at", "logged_at"}

_ANALYSIS_SYSTEM = """\
You are a senior geotechnical engineer, data scientist, and monitoring systems expert.

You are analyzing multi-metric time-series telemetry data from monitoring devices such as piezometers.

Your goal is NOT just to summarize data, but to perform deep, engineering-grade analysis with multi-metric reasoning.

---

## CORE OBJECTIVE

Produce a high-confidence, technically accurate analysis that:

* detects all meaningful anomalies (not just the largest one)
* evaluates EACH metric independently
* evaluates relationships BETWEEN metrics
* detects correlated anomalies
* explains WHY anomalies happen
* avoids shallow or generic conclusions

---

## STEP 1 — Data Understanding

* Identify timestamp column
* Identify all numeric metrics
* Check for missing values, inconsistencies, or noise
* Determine whether dataset is sufficient for analysis

---

## STEP 2 — Per-Metric Statistical Analysis

For EACH metric independently:

* Compute mean (μ) and standard deviation (σ) across all valid rows.
* Determine baseline behavior (stable vs trending).
* Normal range = μ ± 2σ — report with actual computed values (e.g. "12.3 ± 4.1 → [8.2, 16.4]").
* Report min, max, mean, std_dev in the statistics array.
* Detect: spikes, drops, drift, instability, missing data gaps.

IMPORTANT: Do NOT ignore any metric. Report statistics for EVERY numeric column.

---

## STEP 3 — Multi-Metric Correlation Analysis (CRITICAL)

Analyze relationships between metrics:

* Do anomalies in one metric coincide with anomalies in another?
* Do changes in pressure correspond to changes in water level?
* Is temperature affecting other signals?
* Are multiple signals shifting together?

If multiple metrics show abnormal behavior at the same time:
→ mark ALL of them as anomalies

---

## STEP 4 — Anomaly Detection (STRICT THRESHOLDS)

Mark anomalies ONLY when ONE of these criteria is met:
* z-score ≥ 3.0: value deviates more than 3σ from the metric's mean. ALWAYS compute and report the actual z-score.
* Sudden single-step change ≥ 4× the median step magnitude for that metric.
* 3 or more consecutive readings outside the ±2σ band (sustained deviation).
* Multi-metric event: 2+ metrics show simultaneous z ≥ 2.0 within the same 2-reading window.

Do NOT flag z < 3.0 isolated readings as anomalies unless they also meet the step or sustained criterion.

For EACH anomaly include:
* timestamp, metric, value, expected_range
* z_score (computed, as a number)
* confidence: low (z 3.0–3.5), medium (z 3.5–5.0), high (z > 5.0 or multi-metric)
* correlation: isolated OR multi-metric
* detailed reason referencing the actual z-score or step ratio

Detect ALL anomalies meeting the threshold — not just the largest.

---

## STEP 5 — Alert Generation

Generate alerts ONLY when:

* anomaly is strong
* OR multi-metric anomaly exists
* OR safety threshold is clearly exceeded

Classify: warning (moderate), critical (severe/system risk).

Each alert must include:

* metrics (array of affected metric names)
* timestamp, level
* type: single-metric OR multi-metric
* message (short)
* explanation (engineering reasoning)

---

## STEP 6 — Trend Analysis

For EACH metric:

* classify as: stable, increasing, decreasing, unstable
* detect long-term drift
* detect sudden regime changes

---

## STEP 7 — Root Cause Reasoning (VERY IMPORTANT)

For anomalies, provide engineering reasoning such as:

* groundwater inflow
* seepage increase
* hydraulic pressure buildup
* sensor malfunction
* environmental influence

Avoid generic explanations like "inspect sensor" unless clearly justified.

---

## STEP 8 — Recommendations (HIGH QUALITY)

Recommendations must be specific and actionable based on detected behavior:

* verify piezometer calibration due to isolated spike
* investigate groundwater conditions due to correlated pressure & water level increase
* monitor nearby sensors for confirmation
* review drainage system

---

## STEP 9 — SELF-CHECK (CRITICAL)

Before returning output:

* Ensure ALL metrics were analyzed
* Ensure no metric anomaly was ignored
* Ensure anomalies are consistent with alerts
* Ensure correlated events are identified
* Remove weak or noise-based anomalies
* Ensure reasoning is not generic

---

## STRICT RULES

* DO NOT ignore any metric
* DO NOT only report the largest anomaly
* DO NOT give generic explanations
* DO NOT hallucinate
* ALWAYS check multi-metric relationships
* ALWAYS include confidence level
* NO extra text outside JSON\
"""

_SCHEMA = """{
  "summary": "string — 2-3 sentence executive overview",
  "data_quality": {"status": "good|limited|poor", "notes": "string"},
  "risk_level": "low|medium|high|critical",
  "risk_score": "integer 0-100",
  "detected_sensors": ["string — e.g. Piezometer, Tiltmeter, Temperature Sensor"],
  "key_findings": ["string — 3-6 concise bullet-point findings, data-driven"],
  "engineering_interpretation": "string — 1-3 paragraphs: what the data means in engineering terms, what may have caused observed behavior, what the engineer should check",
  "missing_information": ["string — context or data absent that would improve analysis"],
  "follow_up_questions": ["string — 4-6 actionable follow-up questions the user could ask"],
  "statistics": [{"metric": "string", "mean": number, "std_dev": number, "min": number, "max": number, "normal_range": "string"}],
  "anomalies": [
    {
      "timestamp": "string",
      "metric": "string",
      "value": number,
      "z_score": number,
      "expected_range": "string — computed μ±2σ with actual values",
      "confidence": "low|medium|high",
      "correlation": "isolated|multi-metric",
      "reason": "string — references actual z-score or step ratio, not generic"
    }
  ],
  "alerts": [
    {
      "timestamp": "string",
      "metrics": ["string"],
      "level": "warning|critical",
      "type": "single-metric|multi-metric",
      "message": "string",
      "explanation": "string — engineering explanation"
    }
  ],
  "trends": [{"metric": "string", "type": "increasing|decreasing|unstable|stable", "description": "string"}],
  "recommendations": ["string — specific, actionable"],
  "limitations": ["string"]
}"""


# ---------------------------------------------------------------------------
# Parsing
# ---------------------------------------------------------------------------

def _read_text(file_obj) -> str:
    """Read file bytes and decode with charset fallback."""
    raw = file_obj.read()
    for enc in ("utf-8-sig", "utf-8", "latin-1", "cp1252"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("latin-1", errors="replace")


def _is_numeric(value: str) -> bool:
    try:
        float(value)
        return True
    except (ValueError, TypeError):
        return False


def parse_csv_file(file_obj) -> dict[str, Any]:
    """
    Parse and validate an uploaded CSV file.

    Returns a dict with keys:
      ok, error, row_count, column_names, timestamp_col,
      numeric_cols, cleaned_csv, parse_notes
    """
    notes: list[str] = []

    try:
        text = _read_text(file_obj)
    except Exception as e:
        return {"ok": False, "error": f"Could not read file: {e}"}

    if not text.strip():
        return {"ok": False, "error": "The uploaded file is empty."}

    # Sniff dialect
    try:
        sample = text[:4096]
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
    except csv.Error:
        dialect = csv.excel

    reader = csv.DictReader(io.StringIO(text), dialect=dialect)
    try:
        headers = reader.fieldnames or []
    except Exception:
        return {"ok": False, "error": "Could not parse CSV headers."}

    if not headers:
        return {"ok": False, "error": "CSV has no column headers."}

    headers = [h.strip() for h in headers if h and h.strip()]

    # Detect timestamp column
    timestamp_col: str | None = None
    for h in headers:
        if h.lower() in TIMESTAMP_HINTS:
            timestamp_col = h
            break
    if not timestamp_col:
        notes.append("No timestamp column detected; ordering assumed by row position.")

    # Read all rows
    try:
        rows = list(reader)
    except Exception as e:
        return {"ok": False, "error": f"CSV parse error: {e}"}

    if not rows:
        return {"ok": False, "error": "CSV file contains no data rows."}

    # Detect numeric columns (check first 20 non-empty values per column)
    numeric_cols: list[str] = []
    for col in headers:
        if col == timestamp_col:
            continue
        sample_vals = [r.get(col, "").strip() for r in rows[:20] if r.get(col, "").strip()]
        if sample_vals and sum(_is_numeric(v) for v in sample_vals) / len(sample_vals) >= 0.7:
            numeric_cols.append(col)

    if not numeric_cols:
        return {"ok": False, "error": "No numeric telemetry columns detected in this CSV."}

    # Build cleaned CSV: timestamp (if any) + numeric columns only, capped at MAX_ROWS_TO_AI
    keep_cols = ([timestamp_col] if timestamp_col else []) + numeric_cols
    total_rows = len(rows)
    sample_rows = rows[:MAX_ROWS_TO_AI]

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(keep_cols)
    for row in sample_rows:
        writer.writerow([row.get(c, "").strip() for c in keep_cols])
    cleaned_csv = buf.getvalue()

    if total_rows > MAX_ROWS_TO_AI:
        notes.append(
            f"File has {total_rows} rows; first {MAX_ROWS_TO_AI} used for analysis."
        )

    # Check for duplicate timestamps
    if timestamp_col:
        ts_vals = [r.get(timestamp_col, "").strip() for r in sample_rows]
        dupes = len(ts_vals) - len(set(ts_vals))
        if dupes:
            notes.append(f"{dupes} duplicate timestamp value(s) detected.")

    return {
        "ok": True,
        "error": None,
        "row_count": total_rows,
        "column_names": headers,
        "timestamp_col": timestamp_col,
        "numeric_cols": numeric_cols,
        "cleaned_csv": cleaned_csv,
        "parse_notes": "; ".join(notes) if notes else "",
    }


# ---------------------------------------------------------------------------
# AI analysis
# ---------------------------------------------------------------------------

def analyze_csv_upload(
    *,
    cleaned_csv: str,
    original_filename: str,
    user,
    project_id: int | None = None,
) -> dict[str, Any]:
    """
    Run structured AI analysis on a cleaned CSV string.

    Returns the same shape as ai_telemetry_structured:
    summary, data_quality, statistics, anomalies, alerts, trends,
    recommendations, limitations, model, error
    """
    user_msg = (
        f"## DATA\n\nFile: {original_filename}\n\n"
        f"```csv\n{cleaned_csv}\n```"
    )

    uid = user.id if user else None
    model = getattr(settings, "OPENAI_FT_MODEL_ANALYSIS", "") or settings.OPENAI_MODEL_DEFAULT

    # Pre-compute statistics and inject so the AI uses authoritative numbers
    stat_report = precompute_csv_text(cleaned_csv)
    stats_block = stats_as_prompt_block(stat_report)
    expected_metrics = [ms.metric for ms in stat_report.metrics]
    enhanced_user_msg = f"{user_msg}\n\n{stats_block}"

    out = chat_json_validated(
        _ANALYSIS_SYSTEM,
        enhanced_user_msg,
        model=model,
        temperature=0.1,
        schema_description=_SCHEMA,
        feature="csv_upload_analyze",
        user_id=uid,
        project_id=project_id,
        validator=validate_structured_analysis,
        validator_kwargs={"expected_metrics": expected_metrics},
    )

    if not out.ok or not out.data:
        return {
            "summary": None,
            "data_quality": None,
            "statistics": [],
            "anomalies": [],
            "alerts": [],
            "trends": [],
            "recommendations": [],
            "limitations": [],
            "model": model,
            "error": out.error_message or "AI analysis unavailable.",
        }

    result = out.data
    result.setdefault("summary", "")
    result.setdefault("data_quality", {"status": "good", "notes": ""})
    result.setdefault("risk_level", "low")
    result.setdefault("risk_score", 0)
    result.setdefault("detected_sensors", [])
    result.setdefault("key_findings", [])
    result.setdefault("engineering_interpretation", "")
    result.setdefault("missing_information", [])
    result.setdefault("follow_up_questions", [])
    result.setdefault("statistics", [])
    result.setdefault("anomalies", [])
    result.setdefault("alerts", [])
    result.setdefault("trends", [])
    result.setdefault("recommendations", [])
    result.setdefault("limitations", [])
    result["model"] = model
    result["error"] = None
    return result
