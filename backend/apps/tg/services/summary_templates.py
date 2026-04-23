"""
Deterministic narrative templates for monitoring summaries (engineering tone).
Placeholders use Python str.format with named keys.
"""

PROJECT_PERIOD = """TESTOGAUGE — Project summary ({project_name})
Period: {period_start} to {period_end}

Readings: {reading_count} samples across {device_count} devices. \
Average sampling cadence is approximate from stored timestamps.

Alerts: {alert_count} total ({critical_count} critical, {warning_count} warning). \
Unresolved new/acknowledged: {open_alerts}.

Anomalies: {anomaly_count} events recorded ({anomaly_open} open).

Device health: lowest reported battery {min_battery}% (if available). \
Signal strength observations are available in device records for follow-up.

Notable behaviour: {trend_note}

This summary is generated from operational data; it is not a substitute for engineering judgment.
"""

WEEKLY = """TESTOGAUGE — Weekly monitoring summary — {project_name}

Over the seven-day window, {reading_count} readings were ingested. \
{alert_sentence} {anomaly_sentence}

{trend_note}

Recommended attention: {attention_note}
"""
