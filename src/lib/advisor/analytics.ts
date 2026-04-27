import type { AnalyticsResult, ProjectState, SensorRecommendation } from "./types";

function has(text: string, ...kws: string[]): boolean {
  const lower = text.toLowerCase();
  return kws.some((k) => lower.includes(k.toLowerCase()));
}

// ---------------------------------------------------------------------------
// Risk analysis
// ---------------------------------------------------------------------------

function buildRiskScenarios(
  state: Partial<ProjectState>,
): AnalyticsResult["risk"] {
  const structure = state.structure_type ?? "";
  const risks = state.primary_risks ?? [];
  const risksText = risks.join(" ");
  const duration = state.duration ?? "";
  const results: AnalyticsResult["risk"] = [];

  // High-severity scenarios
  if (has(structure, "bridge") && (has(duration, "long-term", "permanent", "year") || has(risksText, "fatigue", "scour", "overload"))) {
    results.push({
      scenario: "Undetected fatigue or scour on bridge structure",
      severity: "high",
      consequence: "Progressive fatigue cracking in girders or foundation scour can lead to sudden partial or total collapse without prior visible signs. Long-term monitoring is the only reliable early-warning mechanism.",
    });
  }
  if (has(structure, "dam", "embankment") || has(risksText, "seepage", "piping")) {
    results.push({
      scenario: "Internal erosion / seepage in dam or embankment",
      severity: "high",
      consequence: "Piping failure is the leading cause of dam incidents worldwide. Without pore-pressure and seepage monitoring, internal erosion can progress undetected until a breach event.",
    });
  }
  if (has(structure, "slope", "tailings") || has(risksText, "slope failure", "landslide")) {
    results.push({
      scenario: "Unmonitored slope or tailings dam movement",
      severity: "high",
      consequence: "Slope displacement accelerates non-linearly before failure. Inclinometer-based early warning systems give hours to days of lead time for evacuation or remediation.",
    });
  }
  if (has(structure, "retaining wall", "excavation", "sheet pile") || has(risksText, "lateral")) {
    results.push({
      scenario: "Excessive lateral movement in retaining structure",
      severity: "medium",
      consequence: "Unmonitored deflection exceeding design limits can compromise adjacent infrastructure, utilities, or buildings — particularly critical in urban excavations.",
    });
  }
  if (has(structure, "tunnel") || has(risksText, "subsidence")) {
    results.push({
      scenario: "Ground subsidence or water ingress in tunnel",
      severity: "high",
      consequence: "Tunnel construction in saturated ground requires real-time pore-pressure and settlement monitoring to prevent roof collapse or surface subsidence above the tunnel.",
    });
  }
  if (has(structure, "offshore", "marine") || has(risksText, "scour")) {
    results.push({
      scenario: "Scour or tilt at offshore or marine structure",
      severity: "high",
      consequence: "Seabed scour under pile foundations or tilt of offshore structures can develop rapidly during storm events. Real-time monitoring enables timely inspection and load redistribution.",
    });
  }
  if (has(structure, "wind turbine", "tower", "chimney", "mast")) {
    results.push({
      scenario: "Foundation tilt or settlement under vertical structure",
      severity: "medium",
      consequence: "Differential settlement or tilt exceeding manufacturer tolerances affects structural performance and warranty compliance. Automated tiltmeter alerts enable preventive maintenance before limits are breached.",
    });
  }
  if (
    (has(structure, "retaining wall", "deep excavation", "sheet pile", "excavation") ||
      has(risksText, "lateral")) &&
    has(state.location_environment ?? "", "urban")
  ) {
    results.push({
      scenario: "Settlement-induced damage to adjacent buildings",
      severity: "high",
      consequence: "Foundation settlement differential > 1/500 (angular distortion) causes facade cracking; > 1/150 causes structural damage. Tiltmeter monitoring provides 24–72 hours of warning before damage thresholds are reached, enabling work suspension and avoiding costly litigation.",
    });
  }

  // Environmental conditions
  const envText = (state.environmental_conditions ?? []).join(" ");
  if (has(envText, "seismic", "earthquake")) {
    results.push({
      scenario: "Seismic event impact on instrumented structure",
      severity: "high",
      consequence: "Post-earthquake structural assessment requires pre-event baseline data. Without monitoring, damage assessment relies entirely on visual inspection, which can miss internal cracking or foundation movement.",
    });
  }
  if (has(envText, state.location_environment ?? "", "freeze", "frost")) {
    results.push({
      scenario: "Freeze-thaw damage to sensors or foundations",
      severity: "low",
      consequence: "Cold-region infrastructure experiences accelerated degradation from freeze-thaw cycling. Monitoring detects cumulative strain or settlement before it reaches serviceability limits.",
    });
  }

  // Generic fallback if no specific risks identified
  if (results.length === 0) {
    results.push({
      scenario: "Undetected structural degradation",
      severity: "medium",
      consequence: "Without instrumentation, structural condition assessments rely on periodic visual inspections, which typically detect damage only after it becomes visible — well past the optimal intervention window.",
    });
  }

  return results;
}

// ---------------------------------------------------------------------------
// ROI justification
// ---------------------------------------------------------------------------

function buildROI(state: Partial<ProjectState>, recs: SensorRecommendation[]): AnalyticsResult["roi"] {
  const structure = state.structure_type ?? "";
  const points: { point: string }[] = [
    { point: "Early detection of anomalous movement typically triggers intervention at 5–20× lower cost than emergency repair or post-failure remediation." },
    { point: "Continuous sensor data enables condition-based maintenance scheduling, replacing costly blanket inspection cycles with targeted, evidence-driven interventions." },
    { point: "Monitoring programs generate liability protection — demonstrating due diligence and providing defensible records in the event of a third-party claim or regulatory inquiry." },
  ];

  // Structure-specific ROI points
  if (has(structure, "bridge", "viaduct")) {
    points.push({ point: "Undetected bridge deterioration leads to emergency closures and replacements costing $10M–$200M; a monitoring program at $100k–$500k provides 20–100× ROI through early structural anomaly detection alone." });
  }
  if (has(structure, "dam", "embankment", "tailings")) {
    points.push({ point: "Dam failure liability in a populated watershed routinely exceeds $100M. Piezometric monitoring during first impoundment is required by regulators in most jurisdictions — non-compliance is a project risk in its own right." });
  }
  if (has(structure, "excavation", "retaining wall", "sheet pile") && has(state.location_environment ?? "", "urban")) {
    points.push({ point: "Settlement-induced damage to a single adjacent urban building averages $500k–$5M in remediation and litigation. A monitoring system at $30k–$60k provides a real-time work-suspension trigger and a defensible data record that substantially reduces legal exposure." });
  }
  if (has(structure, "slope", "tailings")) {
    points.push({ point: "Slope and tailings dam failures are among the highest-consequence events in the mining sector. Instrumented early-warning systems have demonstrably prevented life-safety incidents and reduced emergency remediation costs by 5–50×." });
  }
  if (has(structure, "wind turbine", "tower")) {
    points.push({ point: "Foundation tilt monitoring enables condition-based maintenance for wind turbines, preventing warranty voidance from operating outside tilt tolerances and reducing unplanned downtime by up to 30%." });
  }

  if (state.budget_sensitivity === "cost-sensitive" || has(state.budget_range ?? "", "limited", "low", "tight")) {
    points.push({ point: "Minimum viable instrumentation (rule-engine minimum quantities) retains core safety coverage at reduced upfront cost. Sensor counts can be scaled up in Phase 2 once ROI is validated." });
  }

  const topRecs = recs.filter((r) => r.score >= 7);
  if (topRecs.length > 1) {
    points.push({ point: `A multi-sensor program (${topRecs.map((r) => r.sensor).join(", ")}) provides correlated datasets, allowing each sensor type to validate the others and reducing false-alarm rates.` });
  }

  const duration = state.duration ?? "";
  if (has(duration, "long-term", "permanent", "year")) {
    points.push({ point: "Long-term monitoring accumulates structural performance baselines that inform future design decisions, asset life extensions, and load rating updates." });
  }

  return points;
}

// ---------------------------------------------------------------------------
// Deployment strategy
// ---------------------------------------------------------------------------

function buildDeployment(
  recs: SensorRecommendation[],
  state: Partial<ProjectState>,
): AnalyticsResult["deployment"] {
  const high = recs.filter((r) => r.score >= 7).map((r) => r.sensor);
  const medium = recs.filter((r) => r.score >= 4 && r.score < 7).map((r) => r.sensor);
  const zones = state.critical_zones_count ?? 3;
  const hasWireless = recs.find((r) => r.sensor === "Wireless Node" && r.score >= 4);
  const hasLogger = recs.find((r) => r.sensor === "Data Logger" && r.score >= 4);

  return [
    {
      phase: 1,
      title: "Pilot — high-priority zones",
      actions: [
        high.length > 0
          ? `Deploy ${high.join(" and ")} on the ${Math.min(2, zones)} highest-risk zones to validate sensor performance and data quality.`
          : "Install representative sensor suite on the primary critical zone.",
        hasLogger ? "Configure Data Logger(s) with local storage and test data retrieval." : "Establish data acquisition baseline.",
        hasWireless ? "Validate wireless link quality (signal strength, packet loss) across all intended node locations before full deployment." : "Commission data cables and verify connectivity to central logger.",
        "Establish baseline readings over 2–4 weeks before setting alert thresholds.",
      ],
    },
    {
      phase: 2,
      title: "Scale — full instrumentation",
      actions: [
        medium.length > 0
          ? `Extend to medium-priority sensors (${medium.join(", ")}) and remaining zones.`
          : `Expand primary sensor coverage to all ${zones} critical zones.`,
        "Integrate with TESTOGAUGE Web Platform dashboard and configure real-time alert rules.",
        "Set primary alert thresholds at 80% of design limits; escalation alerts at 95%.",
        "Train site personnel on dashboard interpretation and alarm response procedures.",
      ],
    },
    {
      phase: 3,
      title: "Full programme — long-term operation",
      actions: [
        state.redundancy_required === true ? "Deploy redundant sensors in the two highest-criticality zones." : "Evaluate redundancy needs based on Phase 1–2 reliability data.",
        "Automate monthly performance reports and trending analysis via the platform.",
        "Schedule annual sensor calibration and cross-validation against independent reference measurements.",
        "Review and update alert thresholds annually based on accumulated performance data.",
      ],
    },
  ];
}

// ---------------------------------------------------------------------------
// Data strategy
// ---------------------------------------------------------------------------

function buildDataStrategy(state: Partial<ProjectState>): AnalyticsResult["data_strategy"] {
  const isRealTime = state.real_time_required === true;
  const isGeotechnical = has(state.sector ?? "", "geotechnical", "dam", "mining");
  const isStructural = has(state.sector ?? "", "bridges", "structural", "infrastructure");

  let sampling_frequency: string;
  if (isRealTime && isStructural) {
    sampling_frequency = "Continuous — 1 Hz for strain gauges and tiltmeters; burst mode (100 Hz) during traffic or load events.";
  } else if (isRealTime && isGeotechnical) {
    sampling_frequency = "Continuous — 0.1 Hz for piezometers and inclinometers; increase to 1 Hz during rainfall or construction activities.";
  } else if (isRealTime) {
    sampling_frequency = "Continuous — 0.1–1 Hz depending on sensor type; configurable per-channel on TESTOGAUGE platform.";
  } else {
    sampling_frequency = "Interval-based — 15–60 minutes recommended for operational monitoring; reduce to 5-minute intervals during high-risk periods (construction, storms, high loads).";
  }

  const alert_concepts = [
    "Level 1 (Advisory): Reading exceeds 80% of design limit or moves outside 2σ of baseline — notify site engineer by email.",
    "Level 2 (Warning): Reading exceeds 90% of design limit or 3σ deviation — notify on-call engineer by SMS + email; inspect within 24 hours.",
    "Level 3 (Critical): Reading exceeds design limit or shows rapid-rate change — immediate notification; activate emergency response protocol.",
    "Rate-of-change alert: Trigger if displacement or pressure changes by more than X units per hour (calibrate from Phase 1 baseline data).",
  ];

  return { sampling_frequency, alert_concepts };
}

// ---------------------------------------------------------------------------
// Failure points
// ---------------------------------------------------------------------------

function buildFailurePoints(state: Partial<ProjectState>): string[] {
  const points = [
    "Power supply interruption at remote or partially powered nodes — mitigated by UPS, solar with battery backup, and local data buffering.",
    "Wireless communication dropout in dense urban, underground, or topographically complex sites — mitigated by network planning, repeaters, and store-and-forward node firmware.",
    "Sensor drift over time (particularly piezometers and strain gauges) — mitigated by annual in-situ calibration checks and cross-validation between redundant sensors.",
    "Data logger storage overflow if telemetry link is lost for extended periods — mitigated by configuring circular buffer mode and SMS/email alerts on link timeout.",
    "Connector and cable corrosion in submerged, coastal, or high-humidity environments — mitigated by IP68-rated connectors, stainless steel fittings, and annual visual inspection.",
  ];

  const envText = [
    ...(state.environmental_conditions ?? []),
    state.location_environment ?? "",
  ].join(" ").toLowerCase();

  if (has(envText, "freeze", "frost", "cold", "canada", "alpine")) {
    points.push("Freeze-thaw cycling can crack sensor housings and damage cable insulation — specify cold-rated sensors (–40 °C) and conduit all surface-mounted cables.");
  }
  if (has(envText, "seismic", "earthquake")) {
    points.push("Seismic shock can displace surface-mounted sensors and damage cable runs — specify seismic-rated mounts and verify calibration immediately post-event.");
  }
  if (has(envText, "submerged", "offshore", "marine", "coastal")) {
    points.push("Biofouling on submerged sensors degrades measurement accuracy over time — schedule annual underwater inspection and sensor cleaning.");
  }

  return points;
}

// ---------------------------------------------------------------------------
// Public export
// ---------------------------------------------------------------------------

export function buildAnalytics(
  state: Partial<ProjectState>,
  recs: SensorRecommendation[],
): AnalyticsResult {
  return {
    risk: buildRiskScenarios(state),
    roi: buildROI(state, recs),
    deployment: buildDeployment(recs, state),
    data_strategy: buildDataStrategy(state),
    failure_points: buildFailurePoints(state),
  };
}
