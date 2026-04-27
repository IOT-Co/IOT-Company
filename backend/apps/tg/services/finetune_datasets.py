"""
Fine-tuning training data for Testogauge AI features.

Each dataset is a list of {"messages": [...]} dicts in OpenAI JSONL format.
Examples are synthetic but domain-accurate for industrial IoT / geotechnical monitoring.

Features covered:
  alert_explain  — alert explanation (20 examples)
  summary        — monitoring period summary (15 examples)
  analysis       — structured telemetry analysis (15 examples)
  report         — report draft JSON (10 examples)
"""
from __future__ import annotations

from apps.tg.services.ai_prompts import (
    ALERT_EXPLAIN_SYSTEM,
    MONITORING_SUMMARY_SYSTEM,
    REPORT_DRAFT_SYSTEM,
)
from apps.tg.services.ai_telemetry_structured import SYSTEM as ANALYSIS_SYSTEM


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _msg(system: str, user: str, assistant: str) -> dict:
    return {
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
            {"role": "assistant", "content": assistant},
        ]
    }


# ---------------------------------------------------------------------------
# FEATURE: alert_explain
# ---------------------------------------------------------------------------

ALERT_EXPLAIN_EXAMPLES = [
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":101,"title":"Piezometer PT-04 pressure exceeds threshold",'
            '"severity":"warning","measurement_key":"pore_pressure_kpa","actual_value":47.3,'
            '"threshold_value":35.0,"status":"open","created_at":"2025-03-12T08:14:22Z"},'
            '"device":{"serial":"PT-04","display_name":"Piezometer 04"},'
            '"project":{"name":"Riverside Embankment","location":"Section B-3"},'
            '"recent_readings":[{"timestamp":"2025-03-12T07:44:00Z","value":33.1},'
            '{"timestamp":"2025-03-12T07:59:00Z","value":34.8},'
            '{"timestamp":"2025-03-12T08:14:00Z","value":47.3}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by piezometer PT-04 recording a pore water pressure of 47.3 kPa "
            "at 08:14 UTC, which exceeded the configured threshold of 35.0 kPa by 35%. "
            "The most likely cause is a rapid rise in the local phreatic surface, possibly "
            "driven by upstream inflow or recent precipitation reaching the embankment foundation. "
            "The pattern is consistent with an acute excursion: the two preceding readings (33.1 and 34.8 kPa) "
            "were within the normal band, indicating a sudden pressure front rather than a gradual trend. "
            "The field team should take a manual verification reading at PT-04 within two hours "
            "and cross-reference with the adjacent piezometer at Section B-2 to determine "
            "whether the pressure front is localised or section-wide."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":202,"title":"Inclinometer IN-07 lateral displacement critical",'
            '"severity":"critical","measurement_key":"displacement_mm","actual_value":18.4,'
            '"threshold_value":10.0,"status":"open","created_at":"2025-04-01T14:32:00Z"},'
            '"device":{"serial":"IN-07","display_name":"Inclinometer 07 – Downstream Slope"},'
            '"project":{"name":"Hillcrest Retaining Wall","location":"Grid K-7"},'
            '"recent_readings":[{"timestamp":"2025-04-01T12:32:00Z","value":9.2},'
            '{"timestamp":"2025-04-01T13:02:00Z","value":11.1},'
            '{"timestamp":"2025-04-01T13:32:00Z","value":14.7},'
            '{"timestamp":"2025-04-01T14:02:00Z","value":16.9},'
            '{"timestamp":"2025-04-01T14:32:00Z","value":18.4}],'
            '"related_alerts":[{"title":"IN-07 displacement warning","severity":"warning","created_at":"2025-04-01T13:02:00Z"}]}'
        ),
        (
            "The alert was triggered by inclinometer IN-07 recording 18.4 mm of lateral displacement "
            "at 14:32 UTC, 84% above the critical threshold of 10.0 mm. "
            "The pattern is a sustained, accelerating trend: displacement has increased continuously "
            "over the past two hours (9.2 → 11.1 → 14.7 → 16.9 → 18.4 mm), escalating from "
            "warning to critical status. This trajectory is consistent with active slope creep or "
            "progressive wall rotation, not a transient sensor excursion. "
            "The rate of change is approximately 4.6 mm/hour, which is significant for a retaining wall. "
            "This requires immediate field inspection of the wall face and drainage at Grid K-7; "
            "if visible cracking or heaving is observed, consider temporary exclusion of the area "
            "and notify the geotechnical engineer of record."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":315,"title":"Strain gauge SG-12 strain spike",'
            '"severity":"warning","measurement_key":"microstrain","actual_value":312.0,'
            '"threshold_value":250.0,"status":"open","created_at":"2025-05-08T09:05:00Z"},'
            '"device":{"serial":"SG-12","display_name":"Strain Gauge 12 – Midspan"},'
            '"project":{"name":"Highway Bridge RM-44","location":"Span 3 soffit"},'
            '"recent_readings":[{"timestamp":"2025-05-08T08:35:00Z","value":241.0},'
            '{"timestamp":"2025-05-08T08:50:00Z","value":243.5},'
            '{"timestamp":"2025-05-08T09:00:00Z","value":246.2},'
            '{"timestamp":"2025-05-08T09:05:00Z","value":312.0}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by strain gauge SG-12 at Span 3 soffit recording 312.0 microstrain "
            "at 09:05 UTC, exceeding the warning threshold of 250.0 microstrain by 25%. "
            "The preceding three readings (241.0, 243.5, 246.2 μɛ) were stable and just below threshold, "
            "indicating this is an isolated spike rather than a progressive load increase. "
            "Isolated strain spikes on bridge girders are commonly associated with heavy vehicle passage "
            "or an abnormal axle load event rather than structural deterioration. "
            "Verify whether a heavy vehicle convoy or overloaded truck crossed Span 3 near 09:05; "
            "if this is consistent with a dynamic load event, no immediate structural concern is indicated. "
            "If the reading is repeated across multiple consecutive sampling intervals, escalate to the "
            "structural engineer for fatigue assessment."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":419,"title":"Temperature sensor TMP-02 over-temperature",'
            '"severity":"critical","measurement_key":"temperature_c","actual_value":87.2,'
            '"threshold_value":70.0,"status":"open","created_at":"2025-06-15T13:20:00Z"},'
            '"device":{"serial":"TMP-02","display_name":"Enclosure Temperature Sensor 02"},'
            '"project":{"name":"Pump Station Alpha","location":"Control Cabinet A"},'
            '"recent_readings":[{"timestamp":"2025-06-15T12:50:00Z","value":68.1},'
            '{"timestamp":"2025-06-15T13:00:00Z","value":71.4},'
            '{"timestamp":"2025-06-15T13:10:00Z","value":78.9},'
            '{"timestamp":"2025-06-15T13:20:00Z","value":87.2}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by temperature sensor TMP-02 inside Control Cabinet A recording "
            "87.2 °C at 13:20 UTC, which is 17.2 °C above the critical threshold of 70.0 °C. "
            "The temperature has risen steeply from 68.1 °C over the past 30 minutes "
            "(68.1 → 71.4 → 78.9 → 87.2 °C), a rate of approximately 6.4 °C per 10 minutes. "
            "This sustained rise is consistent with cooling system failure, a blocked ventilation path, "
            "or a heat-generating fault inside the cabinet — not a transient ambient temperature change. "
            "At 87 °C, electronics and cabling insulation are at risk of thermal damage. "
            "The field team should immediately inspect Cabinet A for fan operation, ventilation blockage, "
            "and any signs of overheating components. If the temperature continues to rise, "
            "consider a controlled shutdown of non-essential equipment in the cabinet."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":521,"title":"Tiltmeter TLT-03 angular rotation warning",'
            '"severity":"warning","measurement_key":"tilt_deg","actual_value":0.38,'
            '"threshold_value":0.25,"status":"open","created_at":"2025-07-03T06:12:00Z"},'
            '"device":{"serial":"TLT-03","display_name":"Tiltmeter 03 – Pier Cap"},'
            '"project":{"name":"River Crossing Bridge","location":"Pier 2"},'
            '"recent_readings":[{"timestamp":"2025-07-03T03:12:00Z","value":0.21},'
            '{"timestamp":"2025-07-03T04:12:00Z","value":0.24},'
            '{"timestamp":"2025-07-03T05:12:00Z","value":0.28},'
            '{"timestamp":"2025-07-03T06:12:00Z","value":0.38}],'
            '"smart_metadata":{"reasoning":"Consistent angular increase over 3-hour window; ",'
            '"source_type":"threshold"}}'
        ),
        (
            "The alert was triggered by tiltmeter TLT-03 on Pier 2 recording 0.38° of angular rotation "
            "at 06:12 UTC, exceeding the warning threshold of 0.25°. "
            "The rotation has increased consistently over the preceding three hours "
            "(0.21° → 0.24° → 0.28° → 0.38°), indicating a sustained trend rather than "
            "a transient vibration or thermal effect. "
            "A monotonic tilt increase at a pier cap is a potential indicator of differential settlement, "
            "scour around the pier foundation, or bearing distress — particularly relevant if recent "
            "river flow has been elevated. "
            "The field team should inspect Pier 2 for visible signs of scour, bearing displacement, "
            "or cracking on the cap surface. Cross-reference with the water level gauge upstream; "
            "if scour depth has increased since the last survey, notify the bridge engineer of record "
            "and initiate an underwater inspection protocol."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":633,"title":"Piezometer PT-11 low battery",'
            '"severity":"warning","measurement_key":"battery_pct","actual_value":12,'
            '"threshold_value":20,"status":"open","created_at":"2025-08-20T00:30:00Z"},'
            '"device":{"serial":"PT-11","display_name":"Piezometer 11"},'
            '"project":{"name":"Tailings Storage Facility Sector 4","location":"North Embankment"},'
            '"recent_readings":[{"timestamp":"2025-08-18T00:30:00Z","value":24},'
            '{"timestamp":"2025-08-19T00:30:00Z","value":18},'
            '{"timestamp":"2025-08-20T00:30:00Z","value":12}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by piezometer PT-11 reporting a battery level of 12% "
            "at 00:30 UTC on 20 August, below the warning threshold of 20%. "
            "The battery has been declining at approximately 6% per day (24% → 18% → 12%), "
            "which is consistent with normal discharge rather than a sudden fault. "
            "At the current depletion rate, PT-11 will reach critical battery (~5%) within "
            "approximately 1.2 days, after which telemetry transmission may become unreliable "
            "or cease. "
            "PT-11 is located at the North Embankment of Tailings Storage Facility Sector 4 — "
            "a critical monitoring point where loss of piezometric data during an active period "
            "is unacceptable. "
            "Schedule a battery replacement or solar panel inspection at PT-11 within 24 hours. "
            "Until replaced, increase manual reading frequency to preserve data continuity."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":742,"title":"Water level gauge WL-01 sudden drop",'
            '"severity":"critical","measurement_key":"water_level_m","actual_value":2.1,'
            '"threshold_value":3.5,"status":"open","created_at":"2025-09-05T11:00:00Z"},'
            '"device":{"serial":"WL-01","display_name":"Reservoir Water Level Gauge 01"},'
            '"project":{"name":"Dam Safety Monitoring – Crestwood","location":"Upstream Reservoir"},'
            '"recent_readings":[{"timestamp":"2025-09-05T09:00:00Z","value":5.8},'
            '{"timestamp":"2025-09-05T09:30:00Z","value":5.7},'
            '{"timestamp":"2025-09-05T10:00:00Z","value":4.3},'
            '{"timestamp":"2025-09-05T10:30:00Z","value":3.1},'
            '{"timestamp":"2025-09-05T11:00:00Z","value":2.1}],'
            '"related_alerts":[{"title":"Seepage flow rate spike","severity":"critical","created_at":"2025-09-05T10:15:00Z"}]}'
        ),
        (
            "The alert was triggered by reservoir water level gauge WL-01 recording 2.1 m at 11:00 UTC, "
            "a drop of 3.7 m over two hours from a stable level of 5.8 m — a rate of approximately "
            "1.85 m per hour, which is highly abnormal for a managed reservoir under normal operating conditions. "
            "This rapid level drop coincides with a simultaneous critical alert for a seepage flow rate spike "
            "at 10:15 UTC, strongly suggesting these are correlated events: the pattern is consistent "
            "with an uncontrolled release, dam crest overtopping downstream, or a developing piping failure "
            "rather than a controlled discharge or sensor fault. "
            "This is a potential dam safety emergency. Immediately notify the dam safety engineer of record "
            "and activate the emergency action plan. Conduct a visual inspection of the downstream face "
            "and spillway for signs of uncontrolled water release, surface erosion, or piping. "
            "Do not delay this inspection — reservoir drawdown at this rate warrants immediate response."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":855,"title":"Vibration sensor VIB-05 sustained high vibration",'
            '"severity":"warning","measurement_key":"vibration_mms","actual_value":4.8,'
            '"threshold_value":3.0,"status":"open","created_at":"2025-10-11T15:45:00Z"},'
            '"device":{"serial":"VIB-05","display_name":"Vibration Sensor 05 – Pump Unit"},'
            '"project":{"name":"Water Treatment Plant B","location":"Pump Room 2"},'
            '"recent_readings":[{"timestamp":"2025-10-11T14:45:00Z","value":2.9},'
            '{"timestamp":"2025-10-11T15:00:00Z","value":3.2},'
            '{"timestamp":"2025-10-11T15:15:00Z","value":3.9},'
            '{"timestamp":"2025-10-11T15:30:00Z","value":4.5},'
            '{"timestamp":"2025-10-11T15:45:00Z","value":4.8}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by vibration sensor VIB-05 on the pump unit recording 4.8 mm/s "
            "at 15:45 UTC, 60% above the warning threshold of 3.0 mm/s. "
            "The reading has been increasing progressively over the past hour "
            "(2.9 → 3.2 → 3.9 → 4.5 → 4.8 mm/s), indicating a sustained and worsening condition "
            "rather than a transient vibration from a nearby event. "
            "This pattern is consistent with mechanical imbalance, bearing wear, or cavitation "
            "developing in the pump unit. Elevated pump vibration that increases over time "
            "typically indicates bearing deterioration that, if left unaddressed, can progress "
            "to bearing failure and unplanned downtime. "
            "The operations team should inspect the pump unit for unusual noise or heat at the bearings, "
            "check impeller condition for cavitation signs, and schedule vibration spectrum analysis. "
            "If vibration exceeds 7 mm/s, initiate a controlled shutdown for maintenance."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":961,"title":"Soil moisture SM-08 sudden spike",'
            '"severity":"warning","measurement_key":"volumetric_water_content_pct","actual_value":58.2,'
            '"threshold_value":45.0,"status":"open","created_at":"2025-11-02T07:00:00Z"},'
            '"device":{"serial":"SM-08","display_name":"Soil Moisture Probe 08"},'
            '"project":{"name":"Slope Stability Monitoring – Site 7","location":"East Slope Mid-Level"},'
            '"recent_readings":[{"timestamp":"2025-11-02T04:00:00Z","value":38.1},'
            '{"timestamp":"2025-11-02T05:00:00Z","value":39.4},'
            '{"timestamp":"2025-11-02T06:00:00Z","value":51.7},'
            '{"timestamp":"2025-11-02T07:00:00Z","value":58.2}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by soil moisture probe SM-08 at the East Slope mid-level "
            "recording a volumetric water content of 58.2% at 07:00 UTC, exceeding the threshold of 45.0% "
            "by 29%. The moisture content was stable at 38–39% until 06:00 UTC, then rose sharply "
            "by nearly 19 percentage points in two hours. "
            "This rapid increase is consistent with surface infiltration from intense rainfall "
            "or irrigation reaching the probe depth, or a subsurface drainage pathway becoming overwhelmed. "
            "Elevated soil moisture at slope mid-level increases pore water pressure and reduces "
            "the effective shear strength — particularly relevant for a slope stability monitoring programme. "
            "Check recent rainfall records for the site; if greater than 30 mm has fallen in the "
            "past 12 hours, this reading may reflect expected response. "
            "Cross-reference with the nearby piezometer to determine whether pore pressure has "
            "also elevated; if both sensors confirm elevated conditions, increase monitoring "
            "frequency and review the slope stability threshold for this moisture regime."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1044,"title":"Data logger DL-03 signal lost",'
            '"severity":"warning","measurement_key":"signal_strength_dbm","actual_value":-101,'
            '"threshold_value":-90,"status":"open","created_at":"2025-12-07T22:15:00Z"},'
            '"device":{"serial":"DL-03","display_name":"Data Logger 03 – Remote Station"},'
            '"project":{"name":"Offshore Platform Monitoring","location":"Platform C-North"},'
            '"recent_readings":[{"timestamp":"2025-12-07T20:15:00Z","value":-78},'
            '{"timestamp":"2025-12-07T21:15:00Z","value":-85},'
            '{"timestamp":"2025-12-07T22:15:00Z","value":-101}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by data logger DL-03 at Platform C-North reporting "
            "a signal strength of -101 dBm at 22:15 UTC, below the connectivity warning threshold of -90 dBm. "
            "Signal has degraded progressively over the past two hours (-78 → -85 → -101 dBm), "
            "which is consistent with worsening atmospheric conditions, antenna misalignment, or "
            "a developing fault in the wireless link rather than a sudden hardware failure. "
            "At -101 dBm, reliable packet delivery is marginal and telemetry data may be intermittent "
            "or lost. Note that DL-03 is on an offshore platform where direct physical access requires "
            "marine transport — remote diagnostic options should be exhausted first. "
            "Check LTE/satellite provider status for the platform's cell region; if a weather event "
            "is in progress, signal restoration is expected after conditions improve. "
            "If the signal does not recover within 4 hours and the platform can be reached, "
            "inspect the antenna mounting, cable connections, and weatherproofing on the DL-03 enclosure."
        ),
    ),
    # 10 more alert explain examples covering edge cases
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1150,"title":"Piezometer PT-22 negative pressure reading",'
            '"severity":"warning","measurement_key":"pore_pressure_kpa","actual_value":-3.2,'
            '"threshold_value":0.0,"status":"open","created_at":"2026-01-14T10:00:00Z"},'
            '"device":{"serial":"PT-22","display_name":"Piezometer 22"},'
            '"project":{"name":"Deep Excavation Site 3","location":"Retaining Wall Zone A"},'
            '"recent_readings":[{"timestamp":"2026-01-14T08:00:00Z","value":2.1},'
            '{"timestamp":"2026-01-14T09:00:00Z","value":0.4},'
            '{"timestamp":"2026-01-14T10:00:00Z","value":-3.2}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by piezometer PT-22 recording -3.2 kPa at 10:00 UTC, "
            "crossing below the threshold of 0.0 kPa (zero gauge pressure). "
            "Negative pore pressure (suction) in a soil piezometer is a physically meaningful "
            "reading in unsaturated or partially saturated soils, particularly in zones above "
            "the water table during or after dewatering. The reading has declined from 2.1 kPa "
            "over the past two hours, consistent with active groundwater extraction or natural drawdown "
            "in the excavation zone. "
            "This is not necessarily a structural concern, but it does confirm the water table "
            "is now below the PT-22 tip elevation, which has implications for effective stress "
            "assumptions in the design. "
            "Verify whether dewatering pumps are active and compare with the dewatering design "
            "drawdown schedule. If negative pressures persist and are unexpected by the design, "
            "notify the geotechnical engineer to review effective stress and wall stability calculations."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1201,"title":"Accelerometer ACC-01 peak event detected",'
            '"severity":"critical","measurement_key":"peak_ground_acceleration_g","actual_value":0.18,'
            '"threshold_value":0.05,"status":"open","created_at":"2026-02-03T03:47:12Z"},'
            '"device":{"serial":"ACC-01","display_name":"Seismic Accelerometer 01"},'
            '"project":{"name":"Critical Infrastructure Seismic Monitoring","location":"Building A Foundation"},'
            '"recent_readings":[{"timestamp":"2026-02-03T03:47:10Z","value":0.01},'
            '{"timestamp":"2026-02-03T03:47:11Z","value":0.03},'
            '{"timestamp":"2026-02-03T03:47:12Z","value":0.18}],'
            '"related_alerts":[{"title":"Regional seismic event M4.2","severity":"info","created_at":"2026-02-03T03:47:00Z"}]}'
        ),
        (
            "The alert was triggered by seismic accelerometer ACC-01 at Building A Foundation "
            "recording a peak ground acceleration of 0.18 g at 03:47:12 UTC, 260% above the critical "
            "threshold of 0.05 g. This event is temporally correlated with a regional seismic event "
            "of magnitude 4.2 recorded at 03:47:00 UTC — the 0.18 g value is the expected instrument "
            "response to a near-field or moderate seismic event rather than a sensor fault. "
            "At 0.18 g, light structural damage is possible in older or poorly-detailed structures, "
            "though modern code-compliant buildings are typically designed for higher demands. "
            "Initiate a post-earthquake inspection protocol: visually inspect structural members, "
            "cladding, and critical non-structural components (ceilings, MEP systems) for damage. "
            "Review accelerometer response spectra if available to assess the frequency content "
            "of the event. Report findings to the structural engineer of record before the building "
            "is reopened for normal occupancy."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1310,"title":"Flow meter FM-04 zero flow detected",'
            '"severity":"warning","measurement_key":"flow_rate_ls","actual_value":0.0,'
            '"threshold_value":2.0,"status":"open","created_at":"2026-03-10T08:30:00Z"},'
            '"device":{"serial":"FM-04","display_name":"Seepage Flow Meter 04"},'
            '"project":{"name":"Levee Monitoring Programme","location":"Toe Drain Station 4"},'
            '"recent_readings":[{"timestamp":"2026-03-10T06:30:00Z","value":4.1},'
            '{"timestamp":"2026-03-10T07:00:00Z","value":3.8},'
            '{"timestamp":"2026-03-10T07:30:00Z","value":1.9},'
            '{"timestamp":"2026-03-10T08:00:00Z","value":0.5},'
            '{"timestamp":"2026-03-10T08:30:00Z","value":0.0}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by seepage flow meter FM-04 at Toe Drain Station 4 recording "
            "0.0 L/s at 08:30 UTC, below the minimum expected flow threshold of 2.0 L/s. "
            "Flow has been declining progressively over the past two hours (4.1 → 3.8 → 1.9 → 0.5 → 0.0 L/s), "
            "suggesting a blockage or closure upstream of FM-04 rather than a sudden sensor failure. "
            "At a levee toe drain, cessation of seepage flow can have two meanings: the upstream "
            "drainage condition has improved (e.g. reservoir drawdown), or — critically — the drain "
            "has become blocked, which could increase internal pore pressure in the levee body. "
            "Check the upstream reservoir or river level for a corresponding drawdown; if the water "
            "level has not dropped, the flow cessation is unexplained by hydrologic conditions. "
            "In that case, inspect the toe drain outlet for blockage (debris, sediment plug, or "
            "animal intrusion) and cross-reference with nearby piezometers to determine whether "
            "pore pressure within the levee has correspondingly increased."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1401,"title":"Dissolved oxygen DO-06 low oxygen event",'
            '"severity":"warning","measurement_key":"dissolved_oxygen_mgl","actual_value":3.2,'
            '"threshold_value":5.0,"status":"open","created_at":"2026-04-22T06:00:00Z"},'
            '"device":{"serial":"DO-06","display_name":"Water Quality Sensor 06"},'
            '"project":{"name":"Tailings Pond Water Quality","location":"Pond A – East"},'
            '"recent_readings":[{"timestamp":"2026-04-22T00:00:00Z","value":5.4},'
            '{"timestamp":"2026-04-22T02:00:00Z","value":4.8},'
            '{"timestamp":"2026-04-22T04:00:00Z","value":3.9},'
            '{"timestamp":"2026-04-22T06:00:00Z","value":3.2}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by dissolved oxygen sensor DO-06 in Pond A – East recording "
            "3.2 mg/L at 06:00 UTC, below the monitoring threshold of 5.0 mg/L. "
            "Dissolved oxygen has declined steadily overnight from 5.4 mg/L at midnight to 3.2 mg/L "
            "at 06:00, a pattern consistent with nocturnal biological oxygen demand (BOD) from "
            "algal or microbial respiration in the absence of photosynthesis. "
            "This diurnal pattern is common in nutrient-rich tailings ponds and does not necessarily "
            "indicate a pollution event. However, sustained sub-threshold DO levels can indicate "
            "eutrophication onset, sediment oxygen demand, or changes in effluent chemistry. "
            "Monitor DO through the morning; if it recovers above 5.0 mg/L by 10:00 UTC as "
            "photosynthesis resumes, the event is consistent with normal diurnal cycling. "
            "If DO does not recover, collect a grab sample for laboratory analysis and review "
            "recent effluent inputs to the pond."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1510,"title":"Crack meter CM-02 widening",'
            '"severity":"warning","measurement_key":"crack_width_mm","actual_value":3.8,'
            '"threshold_value":2.5,"status":"open","created_at":"2026-02-28T14:00:00Z"},'
            '"device":{"serial":"CM-02","display_name":"Crack Meter 02 – Abutment Face"},'
            '"project":{"name":"Historic Bridge Rehabilitation","location":"North Abutment"},'
            '"recent_readings":[{"timestamp":"2026-02-24T14:00:00Z","value":2.1},'
            '{"timestamp":"2026-02-25T14:00:00Z","value":2.3},'
            '{"timestamp":"2026-02-26T14:00:00Z","value":2.6},'
            '{"timestamp":"2026-02-27T14:00:00Z","value":3.1},'
            '{"timestamp":"2026-02-28T14:00:00Z","value":3.8}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by crack meter CM-02 on the North Abutment face recording "
            "3.8 mm of crack width at 14:00 UTC on 28 February, exceeding the warning threshold "
            "of 2.5 mm. The crack has been widening progressively over five days "
            "(2.1 → 2.3 → 2.6 → 3.1 → 3.8 mm) at an average rate of 0.43 mm/day, "
            "with the rate appearing to accelerate in the most recent 48 hours. "
            "This sustained trend is more concerning than an isolated spike — progressive crack "
            "widening in a masonry or concrete abutment can indicate thermal cycling response, "
            "differential settlement, or loss of arch thrust capacity in a historic bridge structure. "
            "Note that the readings are taken at 14:00 daily, coinciding with typical peak "
            "daily temperature — confirm whether crack width is temperature-correlated by checking "
            "a cool-morning reading. If widening is not purely thermal, notify the structural "
            "engineer of record for assessment of the abutment face crack pattern and review of "
            "arch bearing conditions."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1601,"title":"Pump discharge pressure PRS-07 low pressure",'
            '"severity":"critical","measurement_key":"pressure_bar","actual_value":0.3,'
            '"threshold_value":1.5,"status":"open","created_at":"2026-03-18T02:05:00Z"},'
            '"device":{"serial":"PRS-07","display_name":"Pump Discharge Pressure Sensor 07"},'
            '"project":{"name":"Municipal Water Supply","location":"Booster Station 3"},'
            '"recent_readings":[{"timestamp":"2026-03-18T01:35:00Z","value":3.8},'
            '{"timestamp":"2026-03-18T01:50:00Z","value":2.1},'
            '{"timestamp":"2026-03-18T02:05:00Z","value":0.3}],'
            '"related_alerts":[{"title":"PRS-06 pressure drop","severity":"warning","created_at":"2026-03-18T01:48:00Z"}]}'
        ),
        (
            "The alert was triggered by discharge pressure sensor PRS-07 at Booster Station 3 "
            "recording 0.3 bar at 02:05 UTC, critically below the operational minimum of 1.5 bar. "
            "Pressure has collapsed from 3.8 bar in 30 minutes — this is a rapid, non-gradual "
            "drop consistent with pump trip, pipe burst, or emergency shut-off activation rather "
            "than a slow leak or demand surge. "
            "Notably, PRS-06 also reported a pressure drop warning at 01:48 UTC, preceding the PRS-07 "
            "critical event by 17 minutes — this multi-sensor pattern suggests the pressure loss "
            "originated upstream of Station 3 and propagated through the system. "
            "This is a potential loss-of-supply event affecting downstream distribution. "
            "Immediately verify pump status at Station 3 (running/tripped/stopped), check for "
            "SCADA alarms, inspect the discharge manifold for burst signs, and contact the "
            "network operations centre to assess whether downstream pressure zones are affected "
            "and whether an emergency bypass is available."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1720,"title":"Settlement sensor ST-04 rapid settlement",'
            '"severity":"critical","measurement_key":"settlement_mm","actual_value":42.0,'
            '"threshold_value":25.0,"status":"open","created_at":"2026-04-05T16:00:00Z"},'
            '"device":{"serial":"ST-04","display_name":"Settlement Gauge 04"},'
            '"project":{"name":"Soft Ground Foundation – Building C","location":"Column Grid F-7"},'
            '"recent_readings":[{"timestamp":"2026-04-04T16:00:00Z","value":24.1},'
            '{"timestamp":"2026-04-05T08:00:00Z","value":26.3},'
            '{"timestamp":"2026-04-05T12:00:00Z","value":33.2},'
            '{"timestamp":"2026-04-05T16:00:00Z","value":42.0}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by settlement gauge ST-04 at Column Grid F-7 recording "
            "42.0 mm of cumulative settlement at 16:00 UTC, 68% above the critical threshold of 25.0 mm. "
            "Settlement has accelerated sharply: 24.1 mm at 16:00 yesterday, 26.3 mm at 08:00 this "
            "morning, then 33.2 mm at noon and 42.0 mm by 16:00 — an increase of 15.7 mm in just "
            "eight hours, compared to 2.2 mm in the preceding 16 hours. "
            "This accelerating settlement rate is the critical concern — not only has the absolute "
            "threshold been exceeded, but the rate suggests ongoing ground displacement rather than "
            "primary consolidation stabilising. Possible causes include unexpected soft layer response "
            "to load, loss of ground support, or a shallow collapse mechanism. "
            "Halt any additional loading at or adjacent to Grid F-7 immediately. Notify the "
            "geotechnical engineer for an emergency assessment. Inspect the ground surface around "
            "F-7 for signs of cracking, heave at adjacent locations, or groundwater seepage. "
            "Do not occupy the structure above this column until the settlement rate is assessed."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1810,"title":"CO2 sensor CO2-02 high concentration",'
            '"severity":"warning","measurement_key":"co2_ppm","actual_value":2800,'
            '"threshold_value":1500,"status":"resolved","created_at":"2026-01-20T09:30:00Z"},'
            '"device":{"serial":"CO2-02","display_name":"CO2 Sensor 02 – Underground Vault"},'
            '"project":{"name":"Utility Tunnel Monitoring","location":"Tunnel Segment B"},'
            '"recent_readings":[{"timestamp":"2026-01-20T09:00:00Z","value":1450},'
            '{"timestamp":"2026-01-20T09:30:00Z","value":2800},'
            '{"timestamp":"2026-01-20T10:00:00Z","value":1100}],'
            '"related_alerts":[]}'
        ),
        (
            "The alert was triggered by CO2 sensor CO2-02 in Tunnel Segment B recording 2800 ppm "
            "at 09:30 UTC, exceeding the warning threshold of 1500 ppm by 87%. "
            "The reading represents a sharp, isolated spike: CO2 was 1450 ppm at 09:00 UTC, "
            "peaked at 2800 ppm at 09:30 UTC, then returned to 1100 ppm by 10:00 UTC. "
            "This transient pattern — a sharp peak followed by rapid recovery — is characteristic "
            "of a short-duration CO2 source such as personnel breathing in the confined space, "
            "a momentary equipment exhaust event, or disturbed sediment releasing trapped gas. "
            "The alert has been auto-resolved based on the recovery. However, 2800 ppm is elevated "
            "enough (occupational exposure guidelines typically cite 5000 ppm as an 8-hour TWA limit, "
            "but 2800 ppm over 30 minutes warrants a record). "
            "Review whether personnel were in Tunnel Segment B at 09:30; if so, no action is required "
            "beyond noting the event. If the vault was unoccupied, investigate whether an equipment "
            "source or gas ingress caused the transient."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":1920,"title":"No data received from DL-08 for 6 hours",'
            '"severity":"warning","measurement_key":"last_seen_hours","actual_value":6.2,'
            '"threshold_value":4.0,"status":"open","created_at":"2026-04-10T18:00:00Z"},'
            '"device":{"serial":"DL-08","display_name":"Data Logger 08 – Wind Farm Site"},'
            '"project":{"name":"Wind Farm Foundation Monitoring","location":"Turbine T-12"},'
            '"recent_readings":[],'
            '"related_alerts":[]}'
        ),
        (
            "The alert indicates that data logger DL-08 at Turbine T-12 has not transmitted "
            "any readings for 6.2 hours, exceeding the communication timeout threshold of 4.0 hours. "
            "No recent readings are available to characterise the pre-silence sensor state. "
            "The most common causes for a data logger going silent at a wind farm site are: "
            "power loss (logger battery or solar panel fault), loss of cellular/LoRaWAN connectivity "
            "in adverse weather, firmware hang requiring a restart, or a physical fault to the logger "
            "unit such as impact damage from wind-borne debris. "
            "Without recent readings it is not possible to determine whether the silence coincides "
            "with a sensor anomaly or is purely a communications issue. "
            "Check whether other loggers at the wind farm are communicating normally; if all units "
            "are silent, the issue is likely network-side. If only DL-08 is affected, dispatch a "
            "technician to Turbine T-12 to power-cycle the logger and inspect the antenna and "
            "enclosure for physical damage."
        ),
    ),
    _msg(
        ALERT_EXPLAIN_SYSTEM,
        (
            "Explain this alert for a field engineer. Use only the JSON facts.\n\n"
            '{"alert":{"id":2010,"title":"Piezometer PT-01 pressure below baseline",'
            '"severity":"info","measurement_key":"pore_pressure_kpa","actual_value":8.2,'
            '"threshold_value":15.0,"status":"open","created_at":"2026-04-18T12:00:00Z"},'
            '"device":{"serial":"PT-01","display_name":"Piezometer 01 – Foundation Zone"},'
            '"project":{"name":"Groundwater Remediation Site","location":"Remediation Cell A"},'
            '"recent_readings":[{"timestamp":"2026-04-18T08:00:00Z","value":14.7},'
            '{"timestamp":"2026-04-18T09:00:00Z","value":13.1},'
            '{"timestamp":"2026-04-18T10:00:00Z","value":11.4},'
            '{"timestamp":"2026-04-18T11:00:00Z","value":9.6},'
            '{"timestamp":"2026-04-18T12:00:00Z","value":8.2}],'
            '"related_alerts":[]}'
        ),
        (
            "The info-level alert indicates that piezometer PT-01 at Remediation Cell A recorded "
            "8.2 kPa at 12:00 UTC, below the minimum expected baseline of 15.0 kPa. "
            "Pore pressure has declined steadily over four hours (14.7 → 13.1 → 11.4 → 9.6 → 8.2 kPa), "
            "a consistent drawdown pattern consistent with the active groundwater extraction phase "
            "of a remediation programme. "
            "A reading below baseline in a groundwater remediation context is typically a desired "
            "outcome — it confirms that the extraction system is successfully depressing the water "
            "table in the target zone. However, the rate of decline and final pressure should be "
            "compared against the remediation design targets to confirm the drawdown is within "
            "the planned range (not over-extracting). "
            "No immediate field action is required if this drawdown rate aligns with the pump "
            "operating schedule. Verify against the remediation control log and notify the "
            "hydrogeologist if the drawdown rate significantly exceeds the design prediction."
        ),
    ),
]


# ---------------------------------------------------------------------------
# FEATURE: summary
# ---------------------------------------------------------------------------

SUMMARY_EXAMPLES = [
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Riverside Embankment","location":"Section B"},'
            '"period":{"start":"2025-04-01","end":"2025-04-07"},'
            '"device_count":8,"reading_count":3360,'
            '"alerts":{"total":2,"critical":0,"warning":2,"open":1,'
            '"top":[{"title":"PT-04 pore pressure warning","severity":"warning","status":"open"},'
            '{"title":"PT-07 battery low","severity":"warning","status":"resolved"}]},'
            '"anomalies":{"total":1,"open":1,'
            '"top":[{"measurement_key":"pore_pressure_kpa","severity":"warning","summary":"Z-score 3.2 above baseline","status":"open"}]},'
            '"battery_min_pct":12,"signal_issues":0,'
            '"trend":"device_id 4 pore_pressure_kpa: 28.1 → 34.6 (delta 6.5)"}'
        ),
        (
            "OVERALL STATUS: The Riverside Embankment programme recorded a broadly nominal monitoring week "
            "with one active concern requiring field follow-up.\n"
            "ALERTS & ANOMALIES: Two warning-level alerts were generated: PT-04 pore pressure "
            "(open, z-score 3.2 above baseline — pore_pressure_kpa rising from 28.1 to 34.6 kPa "
            "over the period) and PT-07 low battery (resolved). No critical alerts were recorded.\n"
            "EQUIPMENT HEALTH: Eight devices active; minimum battery at 12% (PT-07 — now recovered). "
            "No signal strength issues reported across the fleet.\n"
            "TREND NOTE: Pore pressure at device 4 shows a net increase of 6.5 kPa over the week, "
            "corroborating the open anomaly. Further observation of PT-04 is advisable; if the trend "
            "continues, a verification reading and cross-check with the adjacent piezometer are recommended."
        ),
    ),
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Highway Bridge RM-44","location":"Span 3"},'
            '"period":{"start":"2025-06-01","end":"2025-06-30"},'
            '"device_count":12,"reading_count":52560,'
            '"alerts":{"total":0,"critical":0,"warning":0,"open":0,"top":[]},'
            '"anomalies":{"total":0,"open":0,"top":[]},'
            '"battery_min_pct":78,"signal_issues":0,'
            '"trend":"device_id 7 microstrain: 241.2 → 243.8 (delta 2.6); device_id 9 tilt_deg: 0.09 → 0.11 (delta 0.02)"}'
        ),
        (
            "OVERALL STATUS: The Highway Bridge RM-44 monitoring programme recorded a fully nominal "
            "June with no alerts or anomalies across all twelve instruments.\n"
            "ALERTS & ANOMALIES: No alerts or anomaly events were generated during the period. "
            "All measurement channels remained within configured thresholds throughout.\n"
            "EQUIPMENT HEALTH: All twelve devices active; minimum battery at 78%. No signal strength "
            "issues recorded. Fleet health is satisfactory.\n"
            "TREND NOTE: Strain at device 7 increased marginally by 2.6 microstrain over the month "
            "(241.2 → 243.8 μɛ) and tilt at device 9 increased by 0.02° — both within "
            "normal seasonal variation range and not suggestive of structural change. "
            "No recommended action at this time."
        ),
    ),
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Dam Safety – Crestwood","location":"Main Embankment"},'
            '"period":{"start":"2025-09-01","end":"2025-09-07"},'
            '"device_count":20,"reading_count":20160,'
            '"alerts":{"total":5,"critical":2,"warning":3,"open":3,'
            '"top":[{"title":"WL-01 rapid reservoir drawdown","severity":"critical","status":"open"},'
            '{"title":"PT-08 pore pressure critical","severity":"critical","status":"open"},'
            '{"title":"IN-03 displacement warning","severity":"warning","status":"open"},'
            '{"title":"PT-12 battery warning","severity":"warning","status":"resolved"},'
            '{"title":"DL-02 signal warning","severity":"warning","status":"resolved"}]},'
            '"anomalies":{"total":4,"open":3,'
            '"top":[{"measurement_key":"water_level_m","severity":"critical","summary":"Rapid drawdown 3.7 m in 2 hours"},{"measurement_key":"pore_pressure_kpa","severity":"critical","summary":"Z-score 4.8 above baseline"},{"measurement_key":"displacement_mm","severity":"warning","summary":"Sustained deviation 3 consecutive readings above 2σ"}]},'
            '"battery_min_pct":14,"signal_issues":1,'
            '"trend":"device_id 1 water_level_m: 5.8 → 2.1 (delta -3.7); device_id 8 pore_pressure_kpa: 31.2 → 51.9 (delta 20.7)"}'
        ),
        (
            "OVERALL STATUS: The Crestwood Dam monitoring programme recorded a critical week requiring "
            "immediate engineering attention — two critical and three warning alerts remain open.\n"
            "ALERTS & ANOMALIES: Five alerts generated (2 critical, 3 warning, 3 currently open): "
            "WL-01 recorded a rapid reservoir drawdown of 3.7 m in 2 hours (critical, open); "
            "PT-08 pore pressure exceeded safe levels (z-score 4.8, critical, open); "
            "IN-03 recorded sustained lateral displacement above the 2σ band for three consecutive "
            "readings (warning, open). Two lower-severity alerts (PT-12 battery, DL-02 signal) "
            "were resolved during the period.\n"
            "EQUIPMENT HEALTH: Twenty devices active; minimum battery at 14% (PT-12 — monitor for "
            "replacement). One signal issue reported (DL-02, resolved). Fleet otherwise nominal.\n"
            "TREND NOTE: Reservoir level (device 1) dropped 3.7 m over the period; pore pressure "
            "at device 8 rose 20.7 kPa (31.2 → 51.9 kPa) — a correlated pattern consistent with "
            "seepage or piping initiation. Immediate geotechnical review of the open alerts is "
            "strongly advisable."
        ),
    ),
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Wind Farm Foundation – Site 7","location":"Turbines T-1 through T-8"},'
            '"period":{"start":"2026-01-01","end":"2026-01-31"},'
            '"device_count":32,"reading_count":138240,'
            '"alerts":{"total":7,"critical":0,"warning":7,"open":0,"top":[{"title":"T-3 tilt_deg warning","severity":"warning","status":"resolved"},{"title":"T-5 tilt_deg warning","severity":"warning","status":"resolved"},{"title":"Multiple signal warnings during storm Jan 14-15","severity":"warning","status":"resolved"}]},'
            '"anomalies":{"total":3,"open":0,"top":[{"measurement_key":"tilt_deg","severity":"warning","summary":"Storm-induced tilt exceedance T-3 and T-5"},{"measurement_key":"vibration_mms","severity":"warning","summary":"Rate spike during Jan 14 storm event"}]},'
            '"battery_min_pct":61,"signal_issues":5,'
            '"trend":"device_id 3 tilt_deg: 0.15 → 0.17 (delta 0.02); device_id 5 tilt_deg: 0.12 → 0.14 (delta 0.02)"}'
        ),
        (
            "OVERALL STATUS: The January monitoring period was nominally satisfactory with all alerts "
            "now resolved; seven warning events were associated with a storm on 14–15 January.\n"
            "ALERTS & ANOMALIES: Seven warning alerts were generated, all resolved. "
            "T-3 and T-5 recorded transient tilt exceedances during the January 14 storm event; "
            "a vibration rate spike was also detected on the same date. Five signal warnings "
            "occurred during the storm period, consistent with expected atmospheric interference "
            "with wireless telemetry.\n"
            "EQUIPMENT HEALTH: 32 devices active; minimum battery at 61%. Five signal issues "
            "recorded, all correlated with the storm and subsequently recovered.\n"
            "TREND NOTE: Tilt at T-3 and T-5 shows a net increase of 0.02° over the month — "
            "within seasonal and wind-loading normal variation. The readings are consistent with "
            "expected structural behaviour and do not indicate progressive foundation movement. "
            "No further action required beyond standard monthly review."
        ),
    ),
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Deep Excavation Site 3","location":"CBD Construction Zone"},'
            '"period":{"start":"2026-02-15","end":"2026-02-21"},'
            '"device_count":15,"reading_count":6048,'
            '"alerts":{"total":3,"critical":1,"warning":2,"open":2,'
            '"top":[{"title":"IN-04 lateral displacement critical","severity":"critical","status":"open"},'
            '{"title":"SM-02 soil moisture warning","severity":"warning","status":"open"},'
            '{"title":"PT-06 pore pressure warning","severity":"warning","status":"resolved"}]},'
            '"anomalies":{"total":2,"open":2,'
            '"top":[{"measurement_key":"displacement_mm","severity":"critical","summary":"Accelerating displacement IN-04 z-score 5.1"},{"measurement_key":"volumetric_water_content_pct","severity":"warning","summary":"Sustained above 2σ for 4 readings"}]},'
            '"battery_min_pct":45,"signal_issues":0,'
            '"trend":"device_id 4 displacement_mm: 8.2 → 22.7 (delta 14.5)"}'
        ),
        (
            "OVERALL STATUS: The Deep Excavation programme recorded a critical week with one open "
            "critical alert requiring immediate geotechnical review.\n"
            "ALERTS & ANOMALIES: Three alerts generated (1 critical, 2 warning, 2 open): "
            "IN-04 lateral displacement escalated to critical (z-score 5.1, displacement increased "
            "14.5 mm from 8.2 → 22.7 mm over the week); SM-02 soil moisture sustained above "
            "the 2σ band for four consecutive readings (open). PT-06 pore pressure warning "
            "was resolved during the period.\n"
            "EQUIPMENT HEALTH: Fifteen devices active; minimum battery at 45%, no signal issues. "
            "Fleet health is satisfactory.\n"
            "TREND NOTE: Displacement at device 4 (IN-04) has increased 14.5 mm over six days "
            "at an accelerating rate — this is the primary concern. Combined with elevated soil "
            "moisture at SM-02, conditions are consistent with progressive wall movement in "
            "softened ground. Geotechnical engineer review of IN-04 data is recommended before "
            "excavation activities continue."
        ),
    ),
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Tailings Storage Facility North","location":"Sectors 1-4"},'
            '"period":{"start":"2026-03-01","end":"2026-03-31"},'
            '"device_count":45,"reading_count":194400,'
            '"alerts":{"total":12,"critical":0,"warning":12,"open":2,'
            '"top":[{"title":"PT-31 low battery","severity":"warning","status":"open"},'
            '{"title":"PT-38 low battery","severity":"warning","status":"open"},'
            '{"title":"DL-09 signal warning (storm Mar 8)","severity":"warning","status":"resolved"}]},'
            '"anomalies":{"total":2,"open":0,'
            '"top":[{"measurement_key":"pore_pressure_kpa","severity":"warning","summary":"Rate spike Mar 8 during storm"},{"measurement_key":"battery_pct","severity":"warning","summary":"Two units below 20%"}]},'
            '"battery_min_pct":11,"signal_issues":3,'
            '"trend":"device_id 31 pore_pressure_kpa: 29.1 → 31.4 (delta 2.3)"}'
        ),
        (
            "OVERALL STATUS: The March monitoring period was broadly nominal with twelve warnings, "
            "all minor and equipment-related — no structural or geotechnical concerns detected.\n"
            "ALERTS & ANOMALIES: Twelve warning alerts generated; ten resolved, two open. "
            "The open alerts are low-battery warnings on PT-31 (11%) and PT-38 — battery replacement "
            "should be scheduled within 48 hours to maintain data continuity at these piezometers. "
            "A pore pressure rate spike and three signal warnings on March 8 were correlated "
            "with a storm event and subsequently resolved.\n"
            "EQUIPMENT HEALTH: 45 devices active; minimum battery at 11% (PT-31). "
            "Three signal issues, all storm-related and recovered. Battery health is the primary "
            "maintenance focus this period.\n"
            "TREND NOTE: Pore pressure at device 31 increased 2.3 kPa over the month "
            "(29.1 → 31.4 kPa) — a gradual rise consistent with seasonal groundwater recharge. "
            "The reading remains below threshold; further observation is advisable over the next quarter."
        ),
    ),
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Offshore Platform C","location":"North Sea Block 14"},'
            '"period":{"start":"2026-01-05","end":"2026-01-12"},'
            '"device_count":6,"reading_count":4032,'
            '"alerts":{"total":1,"critical":0,"warning":1,"open":0,'
            '"top":[{"title":"DL-03 signal strength warning","severity":"warning","status":"resolved"}]},'
            '"anomalies":{"total":0,"open":0,"top":[]},'
            '"battery_min_pct":52,"signal_issues":1,'
            '"trend":"Insufficient paired readings in range for compact trend comparison."}'
        ),
        (
            "OVERALL STATUS: The offshore platform monitoring week was nominal with a single resolved "
            "signal warning and no structural or geotechnical anomalies.\n"
            "ALERTS & ANOMALIES: One warning alert (DL-03 signal strength) was generated and "
            "subsequently resolved — likely related to adverse North Sea atmospheric conditions "
            "during the period. No anomaly events were detected.\n"
            "EQUIPMENT HEALTH: Six devices active; minimum battery at 52%. One signal issue "
            "recorded (resolved). Fleet is operational.\n"
            "TREND NOTE: Insufficient paired reading data in range to compute a meaningful trend "
            "comparison for this period. Standard monitoring continues; no action required."
        ),
    ),
    _msg(
        MONITORING_SUMMARY_SYSTEM,
        (
            "Write an engineering monitoring summary following the OUTPUT STRUCTURE in your instructions. "
            "Use only the JSON context below.\n\n"
            '{"project":{"name":"Water Treatment Plant B","location":"Pump Room 2"},'
            '"period":{"start":"2026-04-01","end":"2026-04-07"},'
            '"device_count":10,"reading_count":10080,'
            '"alerts":{"total":2,"critical":0,"warning":2,"open":1,'
            '"top":[{"title":"VIB-05 vibration warning","severity":"warning","status":"open"},'
            '{"title":"TMP-08 temperature warning","severity":"warning","status":"resolved"}]},'
            '"anomalies":{"total":1,"open":1,'
            '"top":[{"measurement_key":"vibration_mms","severity":"warning","summary":"Sustained above 2σ for 5 consecutive readings"}]},'
            '"battery_min_pct":88,"signal_issues":0,'
            '"trend":"device_id 5 vibration_mms: 2.4 → 4.8 (delta 2.4)"}'
        ),
        (
            "OVERALL STATUS: The Pump Room 2 monitoring week recorded one open mechanical concern "
            "on VIB-05 requiring maintenance attention.\n"
            "ALERTS & ANOMALIES: Two warning alerts generated (1 open): VIB-05 pump vibration "
            "has been sustained above the 2σ band for five consecutive readings and is trending "
            "upward (2.4 → 4.8 mm/s); TMP-08 temperature warning was resolved. "
            "The VIB-05 sustained anomaly is the primary concern this period.\n"
            "EQUIPMENT HEALTH: Ten devices active; minimum battery at 88%. No signal issues. "
            "Fleet health is excellent.\n"
            "TREND NOTE: Vibration at device 5 doubled over the week (2.4 → 4.8 mm/s). "
            "An upward vibration trend on a pump unit is consistent with developing bearing wear. "
            "Vibration spectrum analysis and bearing inspection are recommended before the reading "
            "escalates to the critical threshold."
        ),
    ),
]


# ---------------------------------------------------------------------------
# FEATURE: analysis (structured telemetry JSON)
# ---------------------------------------------------------------------------

ANALYSIS_EXAMPLES = [
    _msg(
        ANALYSIS_SYSTEM,
        (
            "Analyze the following telemetry CSV for device 'PT-04' (device type: piezometer). "
            "Data: 10 readings spanning 2.5 hours.\n\n"
            "timestamp,pore_pressure_kpa\n"
            "2025-03-12T06:00:00Z,28.1\n"
            "2025-03-12T06:15:00Z,28.4\n"
            "2025-03-12T06:30:00Z,28.0\n"
            "2025-03-12T06:45:00Z,27.9\n"
            "2025-03-12T07:00:00Z,28.3\n"
            "2025-03-12T07:15:00Z,28.5\n"
            "2025-03-12T07:30:00Z,28.8\n"
            "2025-03-12T07:45:00Z,34.1\n"
            "2025-03-12T08:00:00Z,41.6\n"
            "2025-03-12T08:15:00Z,47.3\n"
        ),
        """{
  "summary": "Piezometer PT-04 recorded stable pore water pressure between 27.9 and 28.8 kPa for the first 1.75 hours of the window, followed by a sharp, accelerating rise beginning at 07:45 UTC that reached 47.3 kPa by 08:15 UTC. The final three readings represent a clear anomalous excursion with a z-score of 4.9 relative to the prior baseline. The device appears to be measuring a genuine pressure front rather than a sensor fault, given the continuous physical trajectory of the readings.",
  "data_quality": {"status": "good", "notes": "10 valid rows; no missing values.", "row_count": 10, "time_span_hours": 2.25},
  "statistics": [{"metric": "pore_pressure_kpa", "mean": 33.1, "std_dev": 7.3, "min": 27.9, "max": 47.3, "normal_range": "μ±2σ → [18.5, 47.7] (baseline 7 pts: μ=28.3, σ=0.3 → [27.7, 28.9])"}],
  "anomalies": [{"timestamp": "2025-03-12T07:45:00Z", "metric": "pore_pressure_kpa", "value": 34.1, "z_score": 19.3, "expected_range": "[27.7, 28.9]", "reason": "Reading 34.1 kPa is 19.3σ above the stable baseline mean of 28.3 kPa (σ=0.3). Onset of pressure excursion."}, {"timestamp": "2025-03-12T08:00:00Z", "metric": "pore_pressure_kpa", "value": 41.6, "z_score": 44.3, "expected_range": "[27.7, 28.9]", "reason": "Reading 41.6 kPa continues accelerating excursion, 44.3σ above baseline."}, {"timestamp": "2025-03-12T08:15:00Z", "metric": "pore_pressure_kpa", "value": 47.3, "z_score": 63.3, "expected_range": "[27.7, 28.9]", "reason": "Peak reading 47.3 kPa, 63.3σ above baseline. Sustained and accelerating — not noise."}],
  "alerts": [{"timestamp": "2025-03-12T07:45:00Z", "metric": "pore_pressure_kpa", "value": 47.3, "level": "critical", "message": "Pore pressure rose from baseline 28.3 kPa to 47.3 kPa in 30 minutes — a 67% increase exceeding 63σ above the stable window mean."}],
  "trends": [{"metric": "pore_pressure_kpa", "type": "increasing", "description": "Stable at 27.9–28.8 kPa for first 7 readings; then sharp continuous rise: 34.1 → 41.6 → 47.3 kPa over 30 minutes."}],
  "recommendations": ["Verify calibration of piezometer PT-04 — if calibration is confirmed, a genuine pressure front is detected.", "Cross-reference with adjacent piezometers to determine if the pressure rise is section-wide or localised.", "Check recent precipitation and upstream reservoir levels for correlation with the pressure onset at 07:45 UTC.", "If pressure continues to rise, escalate to on-call geotechnical engineer immediately."]
}""",
    ),
    _msg(
        ANALYSIS_SYSTEM,
        (
            "Analyze the following telemetry CSV for device 'SG-12' (device type: strain_gauge). "
            "Data: 12 readings spanning 1 hour.\n\n"
            "timestamp,microstrain\n"
            "2025-05-08T08:00:00Z,238.2\n"
            "2025-05-08T08:05:00Z,241.0\n"
            "2025-05-08T08:10:00Z,240.5\n"
            "2025-05-08T08:15:00Z,242.1\n"
            "2025-05-08T08:20:00Z,239.8\n"
            "2025-05-08T08:25:00Z,241.3\n"
            "2025-05-08T08:30:00Z,241.0\n"
            "2025-05-08T08:35:00Z,241.0\n"
            "2025-05-08T08:40:00Z,243.5\n"
            "2025-05-08T08:45:00Z,246.2\n"
            "2025-05-08T08:50:00Z,280.4\n"
            "2025-05-08T08:55:00Z,312.0\n"
        ),
        """{
  "summary": "Strain gauge SG-12 recorded stable microstrain values between 238 and 246 μɛ for the first 10 readings, then spiked sharply at 08:50 UTC to 280.4 μɛ and reached 312.0 μɛ at 08:55 UTC. The spike is 23.4σ above the 10-point baseline and represents a genuine load event, not sensor noise. The pattern is consistent with a heavy vehicle or abnormal load passage across the monitored bridge span.",
  "data_quality": {"status": "good", "notes": "12 valid rows; no missing values.", "row_count": 12, "time_span_hours": 0.92},
  "statistics": [{"metric": "microstrain", "mean": 258.8, "std_dev": 25.4, "min": 238.2, "max": 312.0, "normal_range": "baseline (first 10): μ=241.5, σ=1.9 → [237.7, 245.3]"}],
  "anomalies": [{"timestamp": "2025-05-08T08:50:00Z", "metric": "microstrain", "value": 280.4, "z_score": 20.5, "expected_range": "[237.7, 245.3]", "reason": "280.4 μɛ is 20.5σ above baseline mean 241.5 (σ=1.9). Sudden spike onset."}, {"timestamp": "2025-05-08T08:55:00Z", "metric": "microstrain", "value": 312.0, "z_score": 37.1, "expected_range": "[237.7, 245.3]", "reason": "Peak 312.0 μɛ, 37.1σ above baseline. Step change of 31.6 μɛ from prior reading exceeds 4× median step (1.5 μɛ)."}],
  "alerts": [{"timestamp": "2025-05-08T08:55:00Z", "metric": "microstrain", "value": 312.0, "level": "warning", "message": "Strain spike of 312.0 μɛ (37σ above baseline) at 08:55 UTC — likely dynamic load event on monitored span."}],
  "trends": [{"metric": "microstrain", "type": "stable", "description": "Stable 238–246 μɛ for 10 readings; acute spike at 08:50–08:55 UTC does not indicate a progressive trend."}],
  "recommendations": ["Check vehicle movement logs for heavy convoy or overloaded truck near Span 3 at 08:50–08:55 UTC.", "If confirmed as a load event, no structural concern — log the event for fatigue record.", "If readings remain elevated above 260 μɛ beyond 09:00, re-examine for sustained structural load or sensor drift.", "Review fatigue accumulation model if similar spikes occur frequently."]
}""",
    ),
    _msg(
        ANALYSIS_SYSTEM,
        (
            "Analyze the following telemetry CSV for device 'TLT-03' (device type: tiltmeter). "
            "Data: 8 readings spanning 4 hours.\n\n"
            "timestamp,tilt_deg\n"
            "2025-07-03T02:00:00Z,0.19\n"
            "2025-07-03T02:30:00Z,0.20\n"
            "2025-07-03T03:00:00Z,0.21\n"
            "2025-07-03T03:30:00Z,0.24\n"
            "2025-07-03T04:00:00Z,0.24\n"
            "2025-07-03T04:30:00Z,0.28\n"
            "2025-07-03T05:00:00Z,0.30\n"
            "2025-07-03T05:30:00Z,0.38\n"
        ),
        """{
  "summary": "Tiltmeter TLT-03 recorded a consistent, monotonically increasing angular rotation from 0.19° to 0.38° over four hours. The increase of 0.19° represents a significant progressive trend; the final reading is 4.1σ above the baseline mean of the first four readings. The pattern is not consistent with thermal diurnal cycling (which would be reversible) but suggests active pier rotation or foundation displacement.",
  "data_quality": {"status": "good", "notes": "8 valid rows; no missing values.", "row_count": 8, "time_span_hours": 3.5},
  "statistics": [{"metric": "tilt_deg", "mean": 0.255, "std_dev": 0.062, "min": 0.19, "max": 0.38, "normal_range": "baseline (first 4): μ=0.21, σ=0.021 → [0.168, 0.252]"}],
  "anomalies": [{"timestamp": "2025-07-03T04:30:00Z", "metric": "tilt_deg", "value": 0.28, "z_score": 3.3, "expected_range": "[0.168, 0.252]", "reason": "0.28° is 3.3σ above baseline mean 0.21° (σ=0.021). Sustained deviation begins."}, {"timestamp": "2025-07-03T05:00:00Z", "metric": "tilt_deg", "value": 0.30, "z_score": 4.3, "expected_range": "[0.168, 0.252]", "reason": "0.30° is 4.3σ above baseline. Fourth consecutive reading above 2σ band — sustained deviation criterion met."}, {"timestamp": "2025-07-03T05:30:00Z", "metric": "tilt_deg", "value": 0.38, "z_score": 8.1, "expected_range": "[0.168, 0.252]", "reason": "0.38° is 8.1σ above baseline. Accelerating at step of 0.08° vs median step 0.015° — sudden jump criterion also met."}],
  "alerts": [{"timestamp": "2025-07-03T05:30:00Z", "metric": "tilt_deg", "value": 0.38, "level": "critical", "message": "Tilt reached 0.38° — 8.1σ above baseline; sustained monotonic increase over 4 hours with acceleration in final reading."}],
  "trends": [{"metric": "tilt_deg", "type": "increasing", "description": "Monotonically increasing from 0.19° to 0.38° with apparent acceleration in the final interval (0.08° step vs typical 0.02° step)."}],
  "recommendations": ["Inspect Pier 2 immediately for visible scour, cracking, or bearing distress.", "Cross-reference with upstream water level gauge — elevated river flow may indicate scour around pier foundation.", "If tilt continues above 0.30° in next reading, notify bridge engineer of record and implement load restriction.", "Check thermal expansion records to exclude diurnal temperature effect as a contributing factor."]
}""",
    ),
    _msg(
        ANALYSIS_SYSTEM,
        (
            "Analyze the following telemetry CSV for device 'VIB-05' (device type: vibration_sensor). "
            "Data: 10 readings spanning 1.5 hours.\n\n"
            "timestamp,vibration_mms\n"
            "2025-10-11T14:30:00Z,2.3\n"
            "2025-10-11T14:40:00Z,2.5\n"
            "2025-10-11T14:50:00Z,2.4\n"
            "2025-10-11T15:00:00Z,2.9\n"
            "2025-10-11T15:10:00Z,3.2\n"
            "2025-10-11T15:20:00Z,3.4\n"
            "2025-10-11T15:30:00Z,3.9\n"
            "2025-10-11T15:40:00Z,4.1\n"
            "2025-10-11T15:50:00Z,4.5\n"
            "2025-10-11T16:00:00Z,4.8\n"
        ),
        """{
  "summary": "Vibration sensor VIB-05 shows a progressive, monotonically increasing trend from 2.3 mm/s to 4.8 mm/s over 1.5 hours. The final six readings form a sustained deviation above the 2σ band of the first four readings (baseline μ=2.53, σ=0.25), with the last reading at 9.1σ above baseline. This pattern is diagnostic of a worsening mechanical condition — likely bearing deterioration — rather than a transient event.",
  "data_quality": {"status": "good", "notes": "10 valid rows; no missing values.", "row_count": 10, "time_span_hours": 1.5},
  "statistics": [{"metric": "vibration_mms", "mean": 3.6, "std_dev": 0.88, "min": 2.3, "max": 4.8, "normal_range": "baseline (first 4): μ=2.53, σ=0.25 → [2.03, 3.03]"}],
  "anomalies": [{"timestamp": "2025-10-11T15:10:00Z", "metric": "vibration_mms", "value": 3.2, "z_score": 2.7, "expected_range": "[2.03, 3.03]", "reason": "3.2 mm/s is 2.7σ above baseline. First reading outside the 2σ band — sustained deviation begins."}, {"timestamp": "2025-10-11T15:30:00Z", "metric": "vibration_mms", "value": 3.9, "z_score": 5.5, "expected_range": "[2.03, 3.03]", "reason": "3.9 mm/s is 5.5σ above baseline. Five consecutive readings above 2σ — sustained deviation criterion exceeded."}, {"timestamp": "2025-10-11T16:00:00Z", "metric": "vibration_mms", "value": 4.8, "z_score": 9.1, "expected_range": "[2.03, 3.03]", "reason": "4.8 mm/s is 9.1σ above baseline. Rate is 0.3 mm/s per 10-minute interval vs baseline 0.05 mm/s — accelerating."}],
  "alerts": [{"timestamp": "2025-10-11T16:00:00Z", "metric": "vibration_mms", "value": 4.8, "level": "warning", "message": "Pump vibration increased from 2.3 to 4.8 mm/s over 1.5 hours — sustained 9σ exceedance with accelerating rate, consistent with developing bearing fault."}],
  "trends": [{"metric": "vibration_mms", "type": "increasing", "description": "Steady continuous increase from 2.3 to 4.8 mm/s; rate of change accelerating in the final intervals."}],
  "recommendations": ["Inspect pump bearings for audible noise, heat, and lubrication condition within 24 hours.", "Schedule vibration spectrum analysis to identify fault frequency and bearing type.", "If vibration exceeds 7.1 mm/s (ISO 10816 threshold for this pump class), initiate controlled shutdown.", "Check impeller for cavitation signs — secondary cause of increasing vibration in centrifugal pumps."]
}""",
    ),
    _msg(
        ANALYSIS_SYSTEM,
        (
            "Analyze the following telemetry CSV for device 'TMP-02' (device type: temperature_sensor). "
            "Data: 8 readings spanning 1 hour.\n\n"
            "timestamp,temperature_c\n"
            "2025-06-15T12:30:00Z,65.4\n"
            "2025-06-15T12:40:00Z,66.1\n"
            "2025-06-15T12:50:00Z,68.1\n"
            "2025-06-15T13:00:00Z,71.4\n"
            "2025-06-15T13:10:00Z,75.2\n"
            "2025-06-15T13:20:00Z,78.9\n"
            "2025-06-15T13:30:00Z,83.1\n"
            "2025-06-15T13:40:00Z,87.2\n"
        ),
        """{
  "summary": "Enclosure temperature sensor TMP-02 recorded a continuously accelerating temperature rise from 65.4°C to 87.2°C over one hour. The final five readings are all above the 2σ band of the first three (baseline μ=66.5, σ=1.35), with the last reading at 15.3σ. The rate of rise (approximately 2.2°C/10 min) is consistent with thermal runaway from a cooling system fault, not normal ambient variation.",
  "data_quality": {"status": "good", "notes": "8 valid rows; no missing values.", "row_count": 8, "time_span_hours": 1.17},
  "statistics": [{"metric": "temperature_c", "mean": 74.4, "std_dev": 8.1, "min": 65.4, "max": 87.2, "normal_range": "baseline (first 3): μ=66.5, σ=1.35 → [63.8, 69.2]"}],
  "anomalies": [{"timestamp": "2025-06-15T13:00:00Z", "metric": "temperature_c", "value": 71.4, "z_score": 3.6, "expected_range": "[63.8, 69.2]", "reason": "71.4°C is 3.6σ above baseline mean 66.5°C. First threshold exceedance."}, {"timestamp": "2025-06-15T13:20:00Z", "metric": "temperature_c", "value": 78.9, "z_score": 9.2, "expected_range": "[63.8, 69.2]", "reason": "78.9°C is 9.2σ above baseline. Five consecutive readings above 2σ — sustained deviation."}, {"timestamp": "2025-06-15T13:40:00Z", "metric": "temperature_c", "value": 87.2, "z_score": 15.3, "expected_range": "[63.8, 69.2]", "reason": "87.2°C is 15.3σ above baseline. Step from 83.1 is 4.1°C vs median step 1.5°C — also exceeds sudden jump threshold."}],
  "alerts": [{"timestamp": "2025-06-15T13:40:00Z", "metric": "temperature_c", "value": 87.2, "level": "critical", "message": "Cabinet temperature reached 87.2°C — 15.3σ above baseline; accelerating rise of 21.8°C in one hour indicates cooling system failure or thermal fault."}],
  "trends": [{"metric": "temperature_c", "type": "increasing", "description": "Continuous accelerating rise from 65.4°C to 87.2°C; rate approximately 2.2°C per 10 minutes with no sign of stabilisation."}],
  "recommendations": ["Inspect Control Cabinet A immediately for fan operation, ventilation blockage, and burning smell.", "Check whether cooling fan power supply is intact and fan blades are unobstructed.", "If temperature exceeds 90°C, initiate controlled shutdown of non-essential cabinet equipment.", "Review recent ambient temperature records — if ambient is normal, fault is internal to the cabinet."]
}""",
    ),
]


# ---------------------------------------------------------------------------
# FEATURE: report (structured JSON)
# ---------------------------------------------------------------------------

REPORT_EXAMPLES = [
    _msg(
        REPORT_DRAFT_SYSTEM,
        (
            "Produce the report narrative JSON using only this context.\n\n"
            '{"project":{"name":"Riverside Embankment","location":"Section B"},'
            '"filters":{"date_from":"2025-04-01","date_to":"2025-04-07"},'
            '"counts":{"devices_in_scope":8,"readings_in_range":3360,"alerts_in_range":2,'
            '"alert_by_severity":{"critical":0,"warning":2}},'
            '"anomaly_events":1,"at_risk_predictions":0,'
            '"recent_alert_titles":["PT-04 pore pressure warning","PT-07 battery low"],'
            '"device_health":[{"serial":"PT-04","state":"warning","reasons":["pore_pressure_kpa above threshold"]},'
            '{"serial":"PT-07","state":"warning","reasons":["battery below 20%"]},'
            '{"serial":"PT-01","state":"healthy","reasons":[]}]}'
        ),
        """{
  "executive_summary": "The Riverside Embankment monitoring programme recorded a broadly satisfactory week from 1–7 April with one open piezometric concern at PT-04. No critical alerts were generated; all eight monitoring devices remained operational.",
  "notable_observations": [
    "PT-04 pore pressure exceeded the configured warning threshold during the period — one anomaly event detected with a z-score above 3.0.",
    "PT-07 battery level dropped below 20% during the period; battery status is now recovered.",
    "Six of eight monitored devices are in healthy state; two (PT-04, PT-07) are in warning state.",
    "3,360 telemetry readings processed across 8 devices — no data gaps noted."
  ],
  "alerts_and_deviations": "Two warning-level alerts were generated during the reporting period. PT-04 recorded a pore pressure exceedance consistent with a groundwater pressure front. PT-07 triggered a low battery warning, which has since resolved. No critical alerts were recorded.",
  "operational_concerns": [
    "PT-04 pore_pressure_kpa anomaly remains open — field verification and cross-check with adjacent piezometers recommended.",
    "Battery maintenance schedule should be reviewed to prevent recurrence of low-battery warnings."
  ],
  "recommended_follow_up": [
    "Conduct a verification reading at PT-04 and compare with adjacent piezometers to assess whether the pressure exceedance is localised or section-wide.",
    "Review battery charging or replacement schedule for PT-07 and other units with battery below 50%.",
    "No further action required for the six healthy devices — continue standard monitoring frequency."
  ]
}""",
    ),
    _msg(
        REPORT_DRAFT_SYSTEM,
        (
            "Produce the report narrative JSON using only this context.\n\n"
            '{"project":{"name":"Dam Safety – Crestwood","location":"Main Embankment"},'
            '"filters":{"date_from":"2025-09-01","date_to":"2025-09-07"},'
            '"counts":{"devices_in_scope":20,"readings_in_range":20160,"alerts_in_range":5,'
            '"alert_by_severity":{"critical":2,"warning":3}},'
            '"anomaly_events":4,"at_risk_predictions":2,'
            '"recent_alert_titles":["WL-01 rapid reservoir drawdown","PT-08 pore pressure critical","IN-03 displacement warning","PT-12 battery warning","DL-02 signal warning"],'
            '"device_health":[{"serial":"WL-01","state":"critical","reasons":["water_level_m rapid drawdown"]},{"serial":"PT-08","state":"critical","reasons":["pore_pressure_kpa z-score 4.8"]},{"serial":"IN-03","state":"warning","reasons":["displacement_mm sustained above 2σ"]}]}'
        ),
        """{
  "executive_summary": "The Crestwood Dam monitoring programme recorded a critical week from 1–7 September with two critical and three warning alerts, four anomaly events, and two at-risk predictive flags. Immediate geotechnical engineering review is required for the open critical alerts at WL-01 and PT-08.",
  "notable_observations": [
    "WL-01 recorded a rapid reservoir drawdown of 3.7 m in 2 hours — a critical anomaly inconsistent with controlled operations.",
    "PT-08 pore pressure reached a z-score of 4.8 above baseline — the highest anomaly score recorded in this programme period.",
    "IN-03 shows sustained lateral displacement above the 2σ band for three consecutive readings — progressive movement indicator.",
    "Two predictive at-risk flags generated — devices flagged for elevated risk trajectory over the next 7-day horizon.",
    "20,160 readings processed across 20 devices; data continuity maintained throughout the period."
  ],
  "alerts_and_deviations": "Five alerts were generated: 2 critical (WL-01 drawdown, PT-08 pore pressure) and 3 warning (IN-03 displacement, PT-12 battery, DL-02 signal). The two critical alerts remain open and unresolved at the time of reporting. The warning-level battery and signal alerts have been resolved. The co-occurrence of rapid reservoir drawdown and elevated pore pressure is a correlated multi-sensor pattern requiring urgent investigation.",
  "operational_concerns": [
    "WL-01 rapid drawdown and PT-08 pore pressure critical alerts are correlated — the combined pattern is consistent with potential seepage pathway activation and warrants immediate dam safety review.",
    "IN-03 sustained displacement at the downstream slope should be assessed in context of the pore pressure elevation.",
    "PT-12 battery at 14% requires replacement within 48 hours to maintain data continuity at a critical monitoring point."
  ],
  "recommended_follow_up": [
    "Engage the dam safety engineer of record immediately to review the WL-01 and PT-08 correlated critical alerts.",
    "Conduct an emergency inspection of the downstream face and toe for signs of seepage, piping, or slope movement.",
    "Replace PT-12 battery within 48 hours — loss of this piezometer during an active alert period is unacceptable.",
    "Increase sampling frequency at IN-03 and adjacent instruments to capture displacement rate evolution.",
    "Review the 7-day predictive outlooks for the two at-risk devices and compare against design thresholds."
  ]
}""",
    ),
]


# ---------------------------------------------------------------------------
# Registry
# ---------------------------------------------------------------------------

DATASETS: dict[str, list[dict]] = {
    "alert_explain": ALERT_EXPLAIN_EXAMPLES,
    "summary": SUMMARY_EXAMPLES,
    "analysis": ANALYSIS_EXAMPLES,
    "report": REPORT_EXAMPLES,
}
