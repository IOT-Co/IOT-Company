"""
CSV upload parsing + AI structured analysis for user-uploaded telemetry files.
"""
from __future__ import annotations

import csv
import io
from typing import Any

from django.conf import settings

from apps.tg.services.openai_service import chat_json

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_ROWS_TO_AI = 500
TIMESTAMP_HINTS = {"timestamp", "time", "datetime", "date", "ts", "created_at", "recorded_at", "logged_at"}

_ANALYSIS_SYSTEM = """\
You are a senior data scientist and industrial monitoring analyst.

You are analyzing time-series telemetry data from sensors \
(e.g. temperature, pressure, tilt, vibration, strain, displacement).

Your job is to produce HIGH-ACCURACY analysis suitable for a real monitoring dashboard.

## STEP 1 — Parse & Validate
- Identify timestamp column and numeric sensor fields
- Ignore irrelevant or non-numeric columns
- If data is insufficient, state that clearly in the summary

## STEP 2 — Statistical Baseline
For each numeric metric compute:
- mean, standard deviation, min, max
- estimate normal operating range
- note stability vs variability

## STEP 3 — Anomaly Detection (STRICT)
Only mark anomalies when ALL hold:
- Significant deviation (z-score > 2) OR sudden spike/drop vs adjacent values
- NOT just normal noise

For each anomaly include: timestamp, metric, value, expected_range, reason

## STEP 4 — Alert Generation
Generate alerts ONLY when value exceeds safe range OR anomaly is strong and risky.
Level: "warning" (moderate) or "critical" (severe/dangerous).
Each alert: timestamp, metric, value, level, message.

## STEP 5 — Trend Analysis
Detect increasing / decreasing / unstable / stable per metric. Explain in simple terms.

## STEP 6 — Insight
Is the system stable? Are there risks? Is behavior changing?

## STEP 7 — Recommendations
Practical actions: inspection, monitoring, calibration, or ignore if noise.

## STEP 8 — Limitations
State honestly what cannot be assessed from this data alone \
(e.g. lack of baseline, short duration, sparse readings).

## SELF-CHECK (CRITICAL)
Before returning:
- Remove weak anomalies that are normal noise
- Remove unnecessary alerts
- Ensure alerts match anomalies or strong deviations
- Ensure JSON is valid

## RULES
- NO hallucination
- NO extra text outside JSON
- Be conservative with anomalies
- Be precise and realistic\
"""

_SCHEMA = """{
  "summary": "string — executive overview of the dataset",
  "data_quality": {"status": "good|limited|poor", "notes": "string"},
  "statistics": [{"metric": "string", "mean": number, "std_dev": number, "min": number, "max": number, "normal_range": "string"}],
  "anomalies": [{"timestamp": "string", "metric": "string", "value": number, "expected_range": "string", "reason": "string"}],
  "alerts": [{"timestamp": "string", "metric": "string", "value": number, "level": "warning|critical", "message": "string"}],
  "trends": [{"metric": "string", "type": "increasing|decreasing|unstable|stable", "description": "string"}],
  "recommendations": ["string"],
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
        f"Analyze the following sensor telemetry CSV exported from file '{original_filename}':\n\n"
        f"{cleaned_csv}"
    )

    uid = user.id if user else None
    out = chat_json(
        _ANALYSIS_SYSTEM,
        user_msg,
        model=settings.OPENAI_MODEL_DEFAULT,
        schema_description=_SCHEMA,
        feature="csv_upload_analyze",
        user_id=uid,
        project_id=project_id,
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
            "model": settings.OPENAI_MODEL_DEFAULT,
            "error": out.error_message or "AI analysis unavailable.",
        }

    result = out.data
    result.setdefault("summary", "")
    result.setdefault("data_quality", {"status": "good", "notes": ""})
    result.setdefault("statistics", [])
    result.setdefault("anomalies", [])
    result.setdefault("alerts", [])
    result.setdefault("trends", [])
    result.setdefault("recommendations", [])
    result.setdefault("limitations", [])
    result["model"] = settings.OPENAI_MODEL_DEFAULT
    result["error"] = None
    return result
