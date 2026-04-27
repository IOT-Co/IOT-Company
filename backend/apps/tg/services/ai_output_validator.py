"""
AI output validation + self-correction layer.

Validates structured JSON outputs against quality rules and returns
a targeted correction prompt when violations are found. Callers
should pass the correction prompt back to the model for one repair round.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any


@dataclass
class ValidationResult:
    ok: bool
    score: float              # 0.0–1.0 quality score
    issues: list[str] = field(default_factory=list)
    correction_prompt: str = ""


# ---------------------------------------------------------------------------
# Structured analysis validator
# ---------------------------------------------------------------------------

def validate_structured_analysis(
    data: dict[str, Any],
    *,
    expected_metrics: list[str] | None = None,
    z_threshold: float = 3.0,
) -> ValidationResult:
    """
    Validate a structured telemetry analysis JSON against quality rules.
    Returns issues and a correction prompt when violations found.
    """
    issues: list[str] = []

    # Required top-level keys
    for key in ("summary", "statistics", "anomalies", "alerts", "trends", "recommendations"):
        if key not in data:
            issues.append(f"Missing required field: '{key}'")

    summary = data.get("summary") or ""
    if isinstance(summary, str) and len(summary.strip()) < 20:
        issues.append("'summary' is too short — must be at least 20 characters.")

    # Statistics completeness
    stats = data.get("statistics") or []
    if expected_metrics and len(stats) < len(expected_metrics):
        found = {s.get("metric") for s in stats if isinstance(s, dict)}
        missing = [m for m in expected_metrics if m not in found]
        if missing:
            issues.append(f"Missing statistics for metrics: {missing}")

    for stat in stats:
        if not isinstance(stat, dict):
            continue
        for field_name in ("mean", "std_dev", "min", "max"):
            v = stat.get(field_name)
            if v is None:
                issues.append(f"Statistic for '{stat.get('metric', '?')}' is missing '{field_name}'.")
            elif not isinstance(v, (int, float)):
                issues.append(
                    f"Statistic '{field_name}' for '{stat.get('metric', '?')}' "
                    f"must be a number, got {type(v).__name__}."
                )
        if not stat.get("normal_range"):
            issues.append(f"Statistic for '{stat.get('metric', '?')}' is missing 'normal_range'.")

    # Anomaly quality
    anomalies = data.get("anomalies") or []
    for anom in anomalies:
        if not isinstance(anom, dict):
            continue
        z = anom.get("z_score")
        metric = anom.get("metric", "?")
        ts = anom.get("timestamp", "?")

        # z_score field must exist and be numeric
        if z is None:
            issues.append(f"Anomaly at {ts} for '{metric}' is missing 'z_score'.")
        elif not isinstance(z, (int, float)):
            issues.append(f"Anomaly 'z_score' for '{metric}' must be a number, got {type(z).__name__}.")
        elif float(z) < z_threshold:
            issues.append(
                f"Anomaly at {ts} for '{metric}' has z_score={z:.2f}, "
                f"which is below the required threshold of {z_threshold}. "
                f"Only flag anomalies with z ≥ {z_threshold}."
            )

        if not anom.get("reason") or len(str(anom.get("reason", ""))) < 15:
            issues.append(
                f"Anomaly at {ts} for '{metric}' has a missing or too-short 'reason'. "
                "The reason must reference the actual z-score or step ratio."
            )

        if not anom.get("expected_range"):
            issues.append(f"Anomaly at {ts} for '{metric}' is missing 'expected_range'.")

    # Trends completeness
    trends = data.get("trends") or []
    for t in trends:
        if not isinstance(t, dict):
            continue
        if t.get("type") not in ("stable", "increasing", "decreasing", "unstable"):
            issues.append(
                f"Trend for '{t.get('metric', '?')}' has invalid type '{t.get('type')}'. "
                "Must be one of: stable, increasing, decreasing, unstable."
            )

    # Recommendations specificity
    recs = data.get("recommendations") or []
    for r in recs:
        if isinstance(r, str) and len(r.strip()) < 15:
            issues.append(f"Recommendation too short: '{r}'. Must be specific and actionable.")

    if not issues:
        return ValidationResult(ok=True, score=1.0)

    score = max(0.0, 1.0 - len(issues) * 0.12)
    correction = _build_structured_correction(issues, z_threshold)
    return ValidationResult(ok=False, score=score, issues=issues, correction_prompt=correction)


def _build_structured_correction(issues: list[str], z_threshold: float) -> str:
    bullet_issues = "\n".join(f"- {i}" for i in issues)
    return (
        f"Your previous JSON output had {len(issues)} quality issue(s):\n\n"
        f"{bullet_issues}\n\n"
        f"Fix ALL of these issues and return a corrected JSON object. "
        f"Rules to follow:\n"
        f"1. Every anomaly MUST have z_score ≥ {z_threshold} OR meet the step/sustained criterion. Remove any that don't.\n"
        f"2. Every statistic entry MUST have mean, std_dev, min, max, and normal_range as numbers.\n"
        f"3. Every anomaly MUST have timestamp, metric, value (number), z_score (number), expected_range, and a reason referencing the actual z-score.\n"
        f"4. Return ONLY the corrected JSON — no preamble, no markdown.\n"
    )


# ---------------------------------------------------------------------------
# Alert explanation validator
# ---------------------------------------------------------------------------

_FOUR_PART_LABELS = ("trigger", "likely cause", "pattern", "recommended action")


def validate_alert_explanation(
    text: str,
    *,
    measurement_key: str | None = None,
    actual_value: float | None = None,
    threshold_value: float | None = None,
) -> ValidationResult:
    """
    Validate that an alert explanation follows the 4-part structure
    and references concrete values from the alert context.
    """
    issues: list[str] = []
    low = text.lower()

    if len(text.strip()) < 80:
        issues.append("Explanation is too short. Minimum 80 characters required.")

    # Check 4-part structure (at least 3 of 4 must be present)
    found_parts = sum(1 for label in _FOUR_PART_LABELS if label in low)
    if found_parts < 2:
        issues.append(
            f"Explanation must follow the 4-part RESPONSE STRUCTURE "
            f"(Trigger → Likely Cause → Pattern → Recommended Action). "
            f"Only {found_parts} parts were detected."
        )

    # Must reference measurement key (accept underscores or spaces)
    if measurement_key:
        key_lower = measurement_key.lower()
        key_spaced = key_lower.replace("_", " ")
        if key_lower not in low and key_spaced not in low:
            issues.append(
                f"Explanation does not reference the measurement key '{measurement_key}'. "
                "Always cite the specific measurement key."
            )

    # Must reference an actual numeric value
    has_numbers = bool(re.search(r"\d+(?:\.\d+)?", text))
    if not has_numbers:
        issues.append("Explanation contains no numeric values. Reference the actual reading and threshold.")

    # Check for generic phrases that indicate hallucination
    generic_phrases = [
        "inspect the sensor",
        "check the equipment",
        "contact maintenance",
        "further investigation required",
        "monitor the system",
    ]
    for phrase in generic_phrases:
        if phrase in low:
            issues.append(
                f"Generic phrase detected: '{phrase}'. Replace with a specific recommendation "
                "tied to the measurement type and alert context."
            )

    if not issues:
        return ValidationResult(ok=True, score=1.0)

    score = max(0.0, 1.0 - len(issues) * 0.15)
    ctx_parts = []
    if measurement_key:
        ctx_parts.append(f"measurement_key={measurement_key}")
    if actual_value is not None:
        ctx_parts.append(f"actual_value={actual_value}")
    if threshold_value is not None:
        ctx_parts.append(f"threshold={threshold_value}")
    ctx_str = ", ".join(ctx_parts) if ctx_parts else "see context"

    correction = (
        f"Your alert explanation had {len(issues)} issue(s):\n"
        + "\n".join(f"- {i}" for i in issues)
        + f"\n\nRewrite following the 4-part structure: "
        f"TRIGGER → LIKELY CAUSE → PATTERN → RECOMMENDED ACTION. "
        f"Reference the specific values: {ctx_str}. "
        "Return only the corrected explanation text."
    )
    return ValidationResult(ok=False, score=score, issues=issues, correction_prompt=correction)


# ---------------------------------------------------------------------------
# Monitoring summary validator
# ---------------------------------------------------------------------------

_SUMMARY_REQUIRED = ("overall status", "alert", "equipment", "recommend")


def validate_monitoring_summary(
    text: str,
    *,
    has_alerts: bool = False,
    has_devices: bool = True,
) -> ValidationResult:
    """
    Validate that a monitoring summary follows the 5-part output structure
    and is data-grounded.
    """
    issues: list[str] = []
    low = text.lower()

    if len(text.strip()) < 60:
        issues.append("Summary is too short. Minimum 60 characters.")

    found_parts = sum(1 for part in _SUMMARY_REQUIRED if part in low)
    if found_parts < 2:
        issues.append(
            "Summary does not follow the required OUTPUT STRUCTURE "
            "(Overall Status → Alerts & Anomalies → Equipment Health → Trend Note → Recommended Action). "
            f"Only {found_parts} sections were detected."
        )

    has_numbers = bool(re.search(r"\d+", text))
    if not has_numbers:
        issues.append("Summary contains no numeric values. Reference device counts, alert counts, or readings.")

    if has_alerts and "alert" not in low and "anomal" not in low:
        issues.append("Context includes alerts but the summary does not mention them.")

    if not issues:
        return ValidationResult(ok=True, score=1.0)

    score = max(0.0, 1.0 - len(issues) * 0.2)
    correction = (
        f"Your monitoring summary had {len(issues)} issue(s):\n"
        + "\n".join(f"- {i}" for i in issues)
        + "\n\nRewrite following the 5-part OUTPUT STRUCTURE. Reference specific numeric values "
        "from the context (counts, measurement keys, device serials). Return only the corrected text."
    )
    return ValidationResult(ok=False, score=score, issues=issues, correction_prompt=correction)


# ---------------------------------------------------------------------------
# Report draft validator
# ---------------------------------------------------------------------------

def validate_report_draft(data: dict[str, Any]) -> ValidationResult:
    """Validate a report draft JSON for completeness and specificity."""
    issues: list[str] = []

    for key in ("executive_summary", "notable_observations", "alerts_and_deviations",
                "operational_concerns", "recommended_follow_up"):
        if key not in data:
            issues.append(f"Missing required field: '{key}'")

    es = data.get("executive_summary") or ""
    if isinstance(es, str) and len(es.strip()) < 30:
        issues.append("'executive_summary' is too short. Must be 2–3 substantive sentences.")

    for list_field in ("notable_observations", "recommended_follow_up"):
        val = data.get(list_field)
        if isinstance(val, list):
            for item in val:
                if isinstance(item, str) and len(item.strip()) < 10:
                    issues.append(
                        f"Item in '{list_field}' is too short: '{item}'. "
                        "Items must be specific and grounded in the data."
                    )

    if not issues:
        return ValidationResult(ok=True, score=1.0)

    score = max(0.0, 1.0 - len(issues) * 0.1)
    correction = (
        f"Your report draft had {len(issues)} issue(s):\n"
        + "\n".join(f"- {i}" for i in issues)
        + "\n\nFix all issues and return ONLY the corrected JSON object. No preamble."
    )
    return ValidationResult(ok=False, score=score, issues=issues, correction_prompt=correction)
