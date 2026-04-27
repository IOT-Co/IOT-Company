import type { ClarificationQuestion, MonitoringDecision, NecessityScore, ProjectState, SensorRecommendation } from "./types";

// ---------------------------------------------------------------------------
// Corpus helpers
// ---------------------------------------------------------------------------

function corpus(state: Partial<ProjectState>): string {
  return [
    state.project_type ?? "",
    state.structure_type ?? "",
    state.sector ?? "",
    state.location_environment ?? "",
    state.project_phase ?? "",
    state.monitoring_goal ?? "",
    state.required_accuracy ?? "",
    state.project_scale ?? "",
    state.duration ?? "",
    state.budget_sensitivity ?? "",
    state.structure_material ?? "",
    state.foundation_type ?? "",
    state.corrosion_risk ?? "",
    state.vibration_level ?? "",
    ...(state.monitoring_goals ?? []),
    ...(state.primary_risks ?? []),
    ...(state.zones_description ?? []),
    ...(state.environmental_conditions ?? []),
    ...(state.assumptions ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

function has(text: string, ...kws: string[]): boolean {
  return kws.some((k) => text.includes(k.toLowerCase()));
}

// ---------------------------------------------------------------------------
// Quantity estimation (zone-aware, sensor-specific)
// ---------------------------------------------------------------------------

function estimateQuantities(
  sensor: string,
  zones: number,
): { min: number; recommended: number; advanced: number } {
  const z = Math.max(zones, 1);
  switch (sensor) {
    case "Piezometer":
      // 2 per zone minimum, 3 recommended, 4 for full redundancy
      return { min: z * 2, recommended: z * 3, advanced: z * 4 };
    case "Inclinometer":
      // 1 borehole per zone minimum; dual for redundancy in high-risk zones
      return { min: z, recommended: Math.ceil(z * 1.5), advanced: z * 2 };
    case "Tiltmeter":
      // 1 per zone minimum (1 biaxial); 2 for bi-directional + control
      return { min: Math.max(2, z), recommended: Math.max(3, z * 2), advanced: Math.max(4, z * 3) };
    case "Strain Gauge":
      // 3 per zone (soffit + 2 webs) minimum; 5 full cross-section; 8 with redundancy
      return { min: z * 3, recommended: z * 5, advanced: z * 8 };
    case "Data Logger":
      // 1 logger per 4 zones minimum; 1 per 2 zones recommended; 1 per zone advanced
      return {
        min: Math.max(1, Math.ceil(z / 4)),
        recommended: Math.max(1, Math.ceil(z / 2)),
        advanced: Math.max(2, z),
      };
    case "Wireless Node":
      // 1 per 3 zones minimum; 1 per zone recommended; 2 per zone for redundancy
      return {
        min: Math.max(1, Math.ceil(z / 3)),
        recommended: Math.max(2, z),
        advanced: z * 2,
      };
    default:
      return { min: 1, recommended: 2, advanced: 4 };
  }
}

// ---------------------------------------------------------------------------
// Per-sensor scoring
// ---------------------------------------------------------------------------

function scorePiezometer(
  state: Partial<ProjectState>,
  c: string,
): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  // Primary triggers — any one of these makes piezometers essential
  if (has(c, "pore pressure", "pore water pressure", "phreatic", "seepage", "piping", "internal erosion", "uplift", "liquefaction")) {
    score += 5;
    reasons.push("pore pressure / seepage monitoring explicitly required");
  } else if (has(c, "groundwater", "water table", "dewatering", "artesian", "consolidation", "flood risk", "impoundment", "reservoir")) {
    score += 4;
    reasons.push("groundwater level / impoundment / consolidation monitoring required");
  }

  // Structure type strongly implies piezometers
  if (has(state.structure_type ?? "", "dam", "embankment", "tailings")) {
    score += 3;
    reasons.push("dam/embankment structure — piezometers are mandatory safety instruments");
  } else if (has(state.structure_type ?? "", "tunnel", "deep excavation", "retaining wall", "levee")) {
    score += 2;
    reasons.push("structure type requires groundwater control monitoring");
  }

  if (has(state.sector ?? "", "dam", "embankment", "tunnel", "landfill", "marine")) {
    score += 2;
    reasons.push("sector is piezometer-critical");
  }
  if (has(state.project_phase ?? "", "construction", "excavation", "impoundment")) {
    score += 2;
    reasons.push("active construction / excavation / impoundment phase");
  }
  if (has(c, "saturated", "coastal", "tidal", "submerged", "waterlogged")) {
    score += 1;
    reasons.push("saturated / tidal environment");
  }

  return {
    score: Math.min(score, 10),
    reason: reasons.length > 0 ? reasons.join("; ") : "No strong piezometer indicators found",
  };
}

function scoreInclinometer(
  state: Partial<ProjectState>,
  c: string,
): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  // Primary triggers
  if (has(c, "lateral movement", "lateral displacement", "wall deflection", "pile deflection", "slope movement", "landslide")) {
    score += 5;
    reasons.push("lateral movement / displacement monitoring explicitly required");
  } else if (has(c, "displacement", "deflection", "foundation movement", "slope stability", "slope failure", "heave")) {
    score += 4;
    reasons.push("displacement / foundation movement monitoring required");
  }

  // Structure type
  if (has(state.structure_type ?? "", "retaining wall", "sheet pile", "deep excavation", "excavation", "micropile", "anchor wall")) {
    score += 3;
    reasons.push("retaining/excavation structure — inclinometers are primary safety instrument");
  } else if (has(state.structure_type ?? "", "slope", "embankment", "dam")) {
    score += 2;
    reasons.push("embankment / slope structure requires displacement tracking");
  }

  if (has(state.foundation_type ?? "", "pile", "caisson", "micropile", "bored pile", "driven pile")) {
    score += 2;
    reasons.push("pile/caisson foundation — lateral movement monitoring required");
  }
  if (has(state.sector ?? "", "mining", "geotechnical")) {
    score += 2;
    reasons.push("sector is inclinometer-critical");
  }
  if (has(c, "adjacent building", "adjacent structure", "settlement influence", "third party")) {
    score += 2;
    reasons.push("adjacent sensitive structures require wall/soil deflection monitoring");
  }

  return {
    score: Math.min(score, 10),
    reason: reasons.length > 0 ? reasons.join("; ") : "No strong inclinometer indicators found",
  };
}

function scoreTiltmeter(
  state: Partial<ProjectState>,
  c: string,
): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  if (has(c, "tilt", "rotation", "bearing", "verticality", "scour", "differential settlement", "angular")) {
    score += 4;
    reasons.push("tilt / rotation / scour monitoring required");
  }
  if (has(state.structure_type ?? "", "bridge", "building", "tower", "pier", "facade", "wind turbine", "chimney", "mast", "silo", "offshore platform", "viaduct", "pylon")) {
    score += 3;
    reasons.push("structure type is tiltmeter-applicable");
  }
  if (has(state.monitoring_goal ?? "", "structural health", "settlement", "deflection", "bearing")) {
    score += 2;
    reasons.push("structural health / settlement monitoring goal");
  }
  if (has(state.sector ?? "", "infrastructure", "port", "offshore", "bridges")) {
    score += 2;
    reasons.push("sector benefits from tilt monitoring");
  }
  if (has(state.foundation_type ?? "", "pile", "caisson")) {
    score += 1;
    reasons.push("deep foundation — tilt monitoring detects settlement-induced rotation");
  }
  if (has(c, "scour", "river", "tidal", "marine")) {
    score += 1;
    reasons.push("water exposure — scour-induced tilt is a primary failure mode");
  }

  return {
    score: Math.min(score, 10),
    reason: reasons.length > 0 ? reasons.join("; ") : "No strong tiltmeter indicators found",
  };
}

function scoreStrainGauge(
  state: Partial<ProjectState>,
  c: string,
): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  if (has(c, "strain", "stress", "load", "deformation", "fatigue", "bending", "compression", "tension", "anchor load", "load cell", "tendon", "strut load")) {
    score += 4;
    reasons.push("strain / stress / load monitoring required");
  }
  if (has(state.structure_type ?? "", "bridge", "steel frame", "prestressed", "girder", "viaduct", "truss")) {
    score += 3;
    reasons.push("structure type is strain-gauge-applicable");
  }
  if (has(state.structure_type ?? "", "tunnel lining", "concrete", "anchor", "pile", "retaining wall")) {
    score += 2;
    reasons.push("structure type benefits from strain / load monitoring");
  }
  if (has(state.project_phase ?? "", "load testing", "commissioning", "structural test")) {
    score += 3;
    reasons.push("load testing / commissioning phase");
  }
  if (has(state.sector ?? "", "bridges", "tunnels", "manufacturing", "structural")) {
    score += 2;
    reasons.push("sector is strain-gauge-critical");
  }
  if (has(state.structure_material ?? "", "steel", "prestressed", "concrete", "composite", "carbon fibre")) {
    score += 2;
    reasons.push("material type benefits from direct strain measurement");
  }
  if (has(state.vibration_level ?? "", "high", "medium") || has(c, "traffic", "dynamic load", "cyclic")) {
    score += 1;
    reasons.push("dynamic / cyclic loading — fatigue monitoring relevant");
  }

  return {
    score: Math.min(score, 10),
    reason: reasons.length > 0 ? reasons.join("; ") : "No strong strain gauge indicators found",
  };
}

function scoreDataLogger(
  state: Partial<ProjectState>,
  c: string,
  otherScores: number[],
): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  // Remote or explicitly multi-sensor
  if (has(c, "remote", "multi-sensor", "multi-zone", "multiple sensor", "multiple zone")) {
    score += 3;
    reasons.push("remote / multi-sensor / multi-zone program");
  }
  // Count of active sensors (score >= 5 means the sensor is genuinely recommended)
  const activeSensorCount = otherScores.filter((s) => s >= 5).length;
  if (activeSensorCount >= 3) {
    score += 3;
    reasons.push(`${activeSensorCount} sensor types recommended — centralised logging required`);
  } else if (activeSensorCount >= 2) {
    score += 2;
    reasons.push("multiple sensor types require synchronised logging");
  } else if (activeSensorCount >= 1) {
    score += 1;
    reasons.push("at least one high-relevance sensor requires a logger");
  }
  // Off-grid or battery sites
  if (state.power_available === false || has(c, "no power", "solar", "battery", "off-grid")) {
    score += 2;
    reasons.push("off-grid / battery-powered site — local data storage mandatory");
  }
  // Long duration programs
  if (
    has(state.duration ?? "", "long-term", "permanent", "multi-year") ||
    has(c, "years", "annual", "permanent monitoring", "ongoing")
  ) {
    score += 2;
    reasons.push("long-term / permanent monitoring requires persistent local data storage");
  }
  // Large zone count
  if ((state.critical_zones_count ?? 0) >= 3) {
    score += 1;
    reasons.push(`${state.critical_zones_count} zones — centralised logger improves synchronisation`);
  }

  return {
    score: Math.min(score, 10),
    reason: reasons.length > 0 ? reasons.join("; ") : "No strong data logger indicators found",
  };
}

function scoreWirelessNode(
  state: Partial<ProjectState>,
  c: string,
): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  if (state.real_time_required === true) {
    score += 3;
    reasons.push("real-time monitoring required");
  }
  if (state.connectivity_available === false || has(c, "no wired", "wireless", "lorawan", "lte", "nb-iot", "cellular", "no cable", "no ethernet")) {
    score += 3;
    reasons.push("wireless connectivity preferred or required");
  }
  if (has(c, "remote", "offshore", "underground", "inaccessible")) {
    score += 2;
    reasons.push("remote / offshore / underground deployment");
  }
  if (has(c, "scada", "iot", "telemetry", "live alert", "real-time alert")) {
    score += 2;
    reasons.push("SCADA / IoT / live alert integration requires wireless telemetry");
  }
  if (has(state.corrosion_risk ?? "", "high") || has(c, "marine", "offshore", "coastal salt")) {
    score += 1;
    reasons.push("high corrosion environment — wireless preferred to avoid cable degradation");
  }
  if (has(c, "blast", "blasting", "vibration monitoring", "open pit", "quarry")) {
    score += 2;
    reasons.push("blast / vibration environment — wired infrastructure unreliable near blasting operations");
  }

  return {
    score: Math.min(score, 10),
    reason: reasons.length > 0 ? reasons.join("; ") : "No strong wireless node indicators found",
  };
}

// ---------------------------------------------------------------------------
// Sensor confidence from score
// ---------------------------------------------------------------------------

function sensorConfidence(score: number): "high" | "medium" | "low" {
  if (score >= 7) return "high";
  if (score >= 4) return "medium";
  return "low";
}

// ---------------------------------------------------------------------------
// Key fields for confidence scoring
// Ordered by importance — first 5 are critical, next 5 are important
// ---------------------------------------------------------------------------

const KEY_FIELDS: Array<[keyof ProjectState, string]> = [
  ["structure_type",       "structure type"],
  ["primary_risks",        "structural risks"],        // was missing — critical for scoring
  ["monitoring_goals",     "monitoring goals"],         // was missing — primary driver
  ["project_phase",        "project phase"],
  ["critical_zones_count", "critical zones count"],
  ["sector",               "sector"],
  ["location_environment", "location / environment"],
  ["duration",             "monitoring duration"],
  ["real_time_required",   "real-time monitoring requirement"],
  ["power_available",      "power availability"],
];

export function scoreRecommendations(state: Partial<ProjectState>): SensorRecommendation[] {
  const c = corpus(state);
  const zones = state.critical_zones_count ?? 3;

  const piezo   = scorePiezometer(state, c);
  const inclino = scoreInclinometer(state, c);
  const tilt    = scoreTiltmeter(state, c);
  const strain  = scoreStrainGauge(state, c);
  const otherScores = [piezo.score, inclino.score, tilt.score, strain.score];
  const logger  = scoreDataLogger(state, c, otherScores);
  const wireless = scoreWirelessNode(state, c);

  return [
    { sensor: "Piezometer",    score: piezo.score,    reason: piezo.reason,    confidence: sensorConfidence(piezo.score),    quantities: estimateQuantities("Piezometer",    zones) },
    { sensor: "Inclinometer",  score: inclino.score,  reason: inclino.reason,  confidence: sensorConfidence(inclino.score),  quantities: estimateQuantities("Inclinometer",  zones) },
    { sensor: "Tiltmeter",     score: tilt.score,     reason: tilt.reason,     confidence: sensorConfidence(tilt.score),     quantities: estimateQuantities("Tiltmeter",     zones) },
    { sensor: "Strain Gauge",  score: strain.score,   reason: strain.reason,   confidence: sensorConfidence(strain.score),   quantities: estimateQuantities("Strain Gauge",  zones) },
    { sensor: "Data Logger",   score: logger.score,   reason: logger.reason,   confidence: sensorConfidence(logger.score),   quantities: estimateQuantities("Data Logger",   zones) },
    { sensor: "Wireless Node", score: wireless.score, reason: wireless.reason, confidence: sensorConfidence(wireless.score), quantities: estimateQuantities("Wireless Node", zones) },
  ];
}

export function computeConfidence(state: Partial<ProjectState>): "high" | "medium" | "low" {
  const filled = KEY_FIELDS.filter(([key]) => {
    const val = state[key];
    if (val === null || val === undefined) return false;
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === "string") return val.trim().length > 0;
    if (typeof val === "boolean" || typeof val === "number") return true;
    return false;
  }).length;

  if (filled >= 8) return "high";
  if (filled >= 4) return "medium";
  return "low";
}

export function computeMissingFields(state: Partial<ProjectState>): string[] {
  return KEY_FIELDS.filter(([key]) => {
    const val = state[key];
    if (val === null || val === undefined) return true;
    if (Array.isArray(val)) return val.length === 0;
    if (typeof val === "string") return val.trim().length === 0;
    return false;
  }).map(([, label]) => label);
}

// ---------------------------------------------------------------------------
// Monitoring decision
// ---------------------------------------------------------------------------

export function computeMonitoringDecision(state: Partial<ProjectState>): MonitoringDecision {
  const structure = (state.structure_type ?? "").toLowerCase();
  const risks = state.primary_risks ?? [];
  const duration = (state.duration ?? "").toLowerCase();

  // Tier-1: highest-consequence infrastructure
  const isTier1 = has(structure, "bridge", "dam", "tunnel", "offshore platform", "tailings", "viaduct");
  // Tier-2: significant infrastructure with notable risk profile
  const isTier2 = has(structure, "slope", "retaining wall", "deep excavation", "embankment", "wind turbine", "tower", "high-rise");

  const isHighRiskStructure = isTier1 || isTier2;
  const isLongTerm = has(duration, "long-term", "permanent", "multi-year") ||
    ((state.critical_zones_count ?? 0) > 0 && has(duration, "year", "month"));
  const hasRisks  = risks.length > 0;
  const hasGoals  = (state.monitoring_goal ?? "").trim().length > 0 || (state.monitoring_goals ?? []).length > 0;
  const highRiskCount = risks.length >= 3;

  // Strongly recommended: critical infrastructure + (risks OR long-term), OR 3+ risks on any structure
  if ((isTier1 && (isLongTerm || hasRisks)) || (isTier2 && hasRisks && isLongTerm) || highRiskCount) {
    return {
      priority: "strongly recommended",
      rationale: `${state.structure_type ?? "This structure"} with ${risks.length > 0 ? `${risks.length} identified risk${risks.length > 1 ? "s" : ""} (${risks.slice(0, 2).join(", ")})` : "long-term monitoring requirements"} requires instrumentation to detect anomalous behaviour before it escalates to a safety or structural integrity incident.`,
    };
  }

  if (!hasRisks && !hasGoals && !isHighRiskStructure) {
    return {
      priority: "optional",
      rationale: "No structural risks or monitoring objectives have been identified. Monitoring may be added as a precautionary measure but is not critical at this stage.",
    };
  }

  return {
    priority: "recommended",
    rationale: `The project context and ${hasRisks ? `identified risks (${risks.slice(0, 2).join(", ")})` : "stated monitoring goals"} indicate that instrumentation will provide meaningful safety and performance data.`,
  };
}

// ---------------------------------------------------------------------------
// System architecture decision
// ---------------------------------------------------------------------------

export function computeSystemArchitecture(state: Partial<ProjectState>): string {
  const pref = (state.wireless_preference ?? "").toLowerCase();
  const power = state.power_available;
  const connectivity = state.connectivity_available;

  // Explicit hybrid preference
  if (has(pref, "hybrid")) {
    return "hybrid (wired backbone for powered zones + wireless nodes for remote or inaccessible zones)";
  }
  // Fully off-grid, no cable
  if (connectivity === false && power === false) {
    return "wireless-first, solar-powered (LoRaWAN / NB-IoT with on-node storage)";
  }
  // No wired connectivity or explicitly wireless preferred/required
  if (connectivity === false || has(pref, "preferred", "required", "wireless")) {
    return power === true
      ? "wireless-first (LoRaWAN / LTE) with grid-powered nodes"
      : "wireless-first (LoRaWAN / LTE / NB-IoT)";
  }
  // Grid power and wired connectivity both confirmed — wired is most reliable
  if (power === true && connectivity === true) {
    // When real-time alerts are required, add a wireless backup node per logger for
    // failover telemetry — a single point of network failure must not silence alerts.
    if (state.real_time_required === true) {
      return "wired backbone (RS-485 / SDI-12) with cellular wireless backup per data logger — wired ensures data integrity and avoids RF interference; wireless node per logger delivers real-time alerts and maintains telemetry during any LAN outage";
    }
    return "wired backbone (RS-485 / SDI-12) with centralised data logger — recommended for permanent, high-reliability installations";
  }
  // Mixed or unknown → hybrid is the safe default
  return "hybrid (wired backbone for powered zones + wireless nodes for remote zones)";
}

// ---------------------------------------------------------------------------
// Clarification questions
// ---------------------------------------------------------------------------

type QuestionSpec = {
  id: string;
  question: string;
  priority: "critical" | "high";
  needed: (s: Partial<ProjectState>) => boolean;
};

const CLARIFICATION_SPECS: QuestionSpec[] = [
  {
    id: "zones_count",
    question: "How many critical monitoring zones or instrumented sections does the project have?",
    priority: "critical",
    needed: (s) => s.critical_zones_count === null || s.critical_zones_count === undefined,
  },
  {
    id: "structure_type",
    question: "What type of structure or geotechnical feature is being monitored (e.g. bridge, dam, retaining wall, slope, tunnel)?",
    priority: "critical",
    needed: (s) => !s.structure_type || s.structure_type.trim() === "",
  },
  {
    id: "duration",
    question: "What is the intended monitoring duration (e.g. permanent, 3-year operational, 6-month construction phase)?",
    priority: "critical",
    needed: (s) => !s.duration || s.duration.trim() === "",
  },
  {
    id: "real_time",
    question: "What data sampling frequency is required — continuous real-time alerts, or periodic readings (hourly, daily)?",
    priority: "critical",
    needed: (s) => s.real_time_required === null || s.real_time_required === undefined,
  },
  {
    id: "power",
    question: "Is grid power available at all monitoring locations, or will some zones require solar / battery-powered solutions?",
    priority: "high",
    needed: (s) => s.power_available === null || s.power_available === undefined,
  },
  {
    id: "connectivity",
    question: "Is wired network infrastructure (Ethernet / fibre) available on-site, or is connectivity limited to wireless / cellular?",
    priority: "high",
    needed: (s) => s.connectivity_available === null || s.connectivity_available === undefined,
  },
  {
    id: "foundation_type",
    question: "What is the foundation type (e.g. piled, raft, spread footing, caisson)? This determines inclinometer requirements.",
    priority: "high",
    needed: (s) =>
      (!s.foundation_type || s.foundation_type.trim() === "") &&
      has((s.structure_type ?? "") + (s.primary_risks ?? []).join(" "), "bridge", "foundation", "settlement", "movement"),
  },
  {
    id: "budget",
    question: "What is the approximate budget envelope for Phase 1 instrumentation (to calibrate between minimum viable and advanced configurations)?",
    priority: "high",
    needed: (s) => !s.budget_range || s.budget_range.trim() === "",
  },
];

export function generateClarificationQuestions(
  state: Partial<ProjectState>,
  confidence: "high" | "medium" | "low",
): ClarificationQuestion[] {
  if (confidence === "high") return [];
  return CLARIFICATION_SPECS
    .filter((spec) => spec.needed(state))
    .slice(0, 5)
    .map(({ id, question, priority }) => ({ id, question, priority }));
}

// ---------------------------------------------------------------------------
// Necessity score (0–100)
// ---------------------------------------------------------------------------

const NECESSITY_SCORE_LABELS: Record<string, NecessityScore["label"]> = {
  "not needed": "not needed",
  "optional": "optional",
  "recommended": "recommended",
  "strongly recommended": "strongly recommended",
};
void NECESSITY_SCORE_LABELS;

function necessityLabel(total: number): NecessityScore["label"] {
  if (total >= 75) return "strongly recommended";
  if (total >= 55) return "recommended";
  if (total >= 25) return "optional";
  return "not needed";
}

export function computeNecessityScore(state: Partial<ProjectState>): NecessityScore {
  const structure = (state.structure_type ?? "").toLowerCase();
  const duration  = (state.duration ?? "").toLowerCase();
  const risks     = state.primary_risks ?? [];
  const zones     = state.critical_zones_count ?? 0;
  const env = [
    ...(state.environmental_conditions ?? []),
    state.location_environment ?? "",
    state.corrosion_risk ?? "",
  ].join(" ").toLowerCase();

  // +30 Tier-1 / +20 Tier-2 / +10 other identified structure — infrastructure criticality
  const isTier1 = has(structure, "bridge", "dam", "tunnel", "offshore platform", "tailings", "viaduct");
  const isTier2 = has(structure, "slope", "retaining wall", "deep excavation", "embankment", "wind turbine", "tower");
  const isTier3 = structure.trim().length > 0 && !isTier1 && !isTier2; // any other named structure
  const criticalInfrastructure = isTier1 ? 30 : isTier2 ? 20 : isTier3 ? 10 : 0;

  // +20 long-term monitoring program
  const isLongTerm = has(duration, "long-term", "permanent", "multi-year", "year");
  const longTermMonitoring = isLongTerm ? 20 : 0;

  // +7 per risk, capped at +25 — each identified risk genuinely raises necessity
  const riskScore = Math.min(risks.length * 7, 25);

  // +10 real-time requirement
  const realTimeRequired = state.real_time_required === true ? 10 : 0;

  // +8 harsh environment
  const isHarsh = has(env, "freeze", "seismic", "offshore", "submerged", "cold", "alpine", "coastal", "humid", "high corrosion", "aggressive");
  const harshEnvironment = isHarsh ? 8 : 0;

  // +5 / +7 / +10 for 1 / 2 / 3+ critical zones
  const zoneScore = zones >= 3 ? 10 : zones === 2 ? 7 : zones === 1 ? 5 : 0;

  const total = Math.min(
    100,
    criticalInfrastructure + longTermMonitoring + riskScore +
    realTimeRequired + harshEnvironment + zoneScore,
  );

  const label = necessityLabel(total);

  const parts: string[] = [];
  if (criticalInfrastructure > 0) parts.push(`+${criticalInfrastructure} critical infrastructure (${state.structure_type})`);
  if (longTermMonitoring > 0) parts.push(`+${longTermMonitoring} long-term monitoring program`);
  if (riskScore > 0) parts.push(`+${riskScore} structural risks (${risks.slice(0, 3).join(", ")})`);
  if (realTimeRequired > 0) parts.push(`+${realTimeRequired} real-time monitoring required`);
  if (harshEnvironment > 0) parts.push(`+${harshEnvironment} harsh environment conditions`);
  if (zoneScore > 0) parts.push(`+${zoneScore} critical zones (${zones})`);
  if (parts.length === 0) parts.push("Insufficient project data to justify monitoring need");

  return {
    total,
    breakdown: {
      criticalInfrastructure,
      longTermMonitoring,
      structuralRisks: riskScore,
      realTimeRequired,
      harshEnvironment,
      multipleCriticalZones: zoneScore,
    },
    label,
    explanation: parts.join("; "),
  };
}
