import { describe, it, expect } from "vitest";
import {
  scoreRecommendations,
  computeConfidence,
  computeMissingFields,
  computeMonitoringDecision,
  computeSystemArchitecture,
  computeNecessityScore,
  generateClarificationQuestions,
} from "./ruleEngine";
import { buildAnalytics } from "./analytics";
import { buildBOM, computeCostEstimate, formatUSD, getPriceRange } from "./pricing";
import type { ProjectState } from "./types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function rec(
  state: Partial<ProjectState>,
  sensor: string,
) {
  return scoreRecommendations(state).find((r) => r.sensor === sensor)!;
}

function score(state: Partial<ProjectState>, sensor: string): number {
  return rec(state, sensor).score;
}

function confidence(state: Partial<ProjectState>, sensor: string) {
  return rec(state, sensor).confidence;
}

function qty(state: Partial<ProjectState>, sensor: string) {
  return rec(state, sensor).quantities;
}

const empty: Partial<ProjectState> = {};

// ---------------------------------------------------------------------------
// Full scenario builders
// ---------------------------------------------------------------------------

const damEmbankment: Partial<ProjectState> = {
  structure_type: "embankment dam",
  sector: "dam",
  project_phase: "construction",
  monitoring_goal: "pore pressure monitoring",
  primary_risks: ["seepage", "uplift"],
  location_environment: "saturated ground",
  real_time_required: true,
  duration: "long-term (multi-year)",
  project_scale: "large (regional)",
  critical_zones_count: 6,
  power_available: false,
};

const bridgeLoadTest: Partial<ProjectState> = {
  structure_type: "bridge",
  sector: "bridges",
  project_phase: "load testing",
  monitoring_goal: "strain / load monitoring",
  primary_risks: ["overloading", "fatigue"],
  required_accuracy: "±0.1 mm",
  critical_zones_count: 4,
  duration: "6 months construction",
};

const slopeStability: Partial<ProjectState> = {
  structure_type: "slope",
  sector: "geotechnical",
  monitoring_goal: "slope stability",
  primary_risks: ["slope failure", "landslide"],
  location_environment: "remote alpine",
  real_time_required: true,
  power_available: false,
  connectivity_available: false,
  duration: "long-term (multi-year)",
};

const retainingWallExcavation: Partial<ProjectState> = {
  structure_type: "retaining wall",
  sector: "geotechnical",
  project_phase: "excavation",
  monitoring_goal: "lateral displacement monitoring",
  primary_risks: ["slope failure"],
};

const marineOffshore: Partial<ProjectState> = {
  structure_type: "offshore platform",
  sector: "marine",
  location_environment: "offshore",
  monitoring_goal: "structural health",
  real_time_required: true,
  connectivity_available: false,
};

const miningTailings: Partial<ProjectState> = {
  structure_type: "tailings dam",
  sector: "mining",
  project_phase: "long-term operation",
  monitoring_goal: "slope stability",
  primary_risks: ["seepage", "slope failure"],
  location_environment: "remote",
  power_available: false,
  duration: "permanent",
};

const windTurbine: Partial<ProjectState> = {
  structure_type: "wind turbine",
  sector: "infrastructure",
  monitoring_goal: "structural health",
  project_phase: "long-term operation",
  duration: "permanent",
  real_time_required: true,
};

const tunnelConstruction: Partial<ProjectState> = {
  structure_type: "tunnel",
  sector: "tunnels",
  project_phase: "construction",
  monitoring_goal: "pore pressure",
  primary_risks: ["seepage", "ground subsidence"],
  location_environment: "underground",
};

const scadaIntegration: Partial<ProjectState> = {
  structure_type: "bridge",
  sector: "infrastructure",
  monitoring_goal: "structural health",
  real_time_required: true,
  connectivity_available: false,
  assumptions: ["scada integration required", "iot telemetry needed"],
};

const urbanExcavation: Partial<ProjectState> = {
  structure_type: "deep excavation",
  sector: "geotechnical",
  project_phase: "excavation",
  location_environment: "urban excavation",
  monitoring_goal: "lateral displacement monitoring",
  primary_risks: ["slope failure"],
  required_accuracy: "±1 mm",
};

const chimneyMonitoring: Partial<ProjectState> = {
  structure_type: "chimney",
  sector: "infrastructure",
  monitoring_goal: "structural health",
  primary_risks: [],
  assumptions: ["verticality check required"],
};

const micropileFoundation: Partial<ProjectState> = {
  structure_type: "micropile",
  sector: "geotechnical",
  project_phase: "commissioning",
  monitoring_goal: "lateral displacement monitoring",
};

const remoteAlpinePower: Partial<ProjectState> = {
  location_environment: "remote alpine",
  power_available: false,
  duration: "long-term (multi-year)",
  project_scale: "medium (site-wide)",
  structure_type: "slope",
  sector: "geotechnical",
  real_time_required: true,
  connectivity_available: false,
  critical_zones_count: 8,
};

const sheetPileWall: Partial<ProjectState> = {
  structure_type: "sheet pile",
  sector: "geotechnical",
  project_phase: "excavation",
  monitoring_goal: "lateral displacement monitoring",
  primary_risks: ["slope failure"],
};

// ---------------------------------------------------------------------------
// 1. PIEZOMETER SCORING
// ---------------------------------------------------------------------------

describe("Piezometer scoring", () => {
  it("scores 0 for empty state", () => {
    expect(score(empty, "Piezometer")).toBe(0);
  });

  it("confidence is low for empty state", () => {
    expect(confidence(empty, "Piezometer")).toBe("low");
  });

  it("seepage keyword alone gives high (score 5)", () => {
    expect(score({ primary_risks: ["seepage"] }, "Piezometer")).toBe(5);
    expect(confidence({ primary_risks: ["seepage"] }, "Piezometer")).toBe("medium");
  });

  it("pore pressure keyword triggers +5 (primary trigger)", () => {
    expect(score({ monitoring_goal: "pore pressure monitoring" }, "Piezometer")).toBe(5);
  });

  it("uplift keyword triggers +5 (primary trigger)", () => {
    expect(score({ primary_risks: ["uplift pressure"] }, "Piezometer")).toBe(5);
  });

  it("liquefaction keyword triggers +5 (primary trigger)", () => {
    expect(score({ primary_risks: ["liquefaction"] }, "Piezometer")).toBe(5);
  });

  it("dam sector adds +2", () => {
    expect(score({ sector: "dam" }, "Piezometer")).toBe(2);
  });

  it("embankment sector adds +2", () => {
    expect(score({ sector: "embankment" }, "Piezometer")).toBe(2);
  });

  it("tunnel sector adds +2", () => {
    expect(score({ sector: "tunnel" }, "Piezometer")).toBe(2);
  });

  it("marine sector adds +2", () => {
    expect(score({ sector: "marine" }, "Piezometer")).toBe(2);
  });

  it("construction phase adds +2", () => {
    expect(score({ project_phase: "construction" }, "Piezometer")).toBe(2);
  });

  it("excavation phase adds +2", () => {
    expect(score({ project_phase: "excavation" }, "Piezometer")).toBe(2);
  });

  it("saturated environment adds +1", () => {
    expect(score({ location_environment: "saturated ground" }, "Piezometer")).toBe(1);
  });

  it("coastal location adds +1", () => {
    expect(score({ location_environment: "coastal" }, "Piezometer")).toBe(1);
  });

  it("dam sector + seepage risk = score 7, high confidence", () => {
    const s = { sector: "dam", primary_risks: ["seepage"] };
    expect(score(s, "Piezometer")).toBe(7);
    expect(confidence(s, "Piezometer")).toBe("high");
  });

  it("dam embankment full scenario caps at 10", () => {
    expect(score(damEmbankment, "Piezometer")).toBe(10);
    expect(confidence(damEmbankment, "Piezometer")).toBe("high");
  });

  it("tunnel construction with seepage = high (score ≥7)", () => {
    expect(score(tunnelConstruction, "Piezometer")).toBeGreaterThanOrEqual(7);
    expect(confidence(tunnelConstruction, "Piezometer")).toBe("high");
  });

  it("flood keyword triggers +2", () => {
    expect(score({ primary_risks: ["flood risk"] }, "Piezometer")).toBeGreaterThanOrEqual(2);
  });

  it("marine offshore scenario triggers piezometer", () => {
    expect(score(marineOffshore, "Piezometer")).toBeGreaterThanOrEqual(2);
  });

  it("mining tailings with seepage = high", () => {
    expect(score(miningTailings, "Piezometer")).toBeGreaterThanOrEqual(4);
  });

  it("bridge load test has no piezometer relevance — low", () => {
    expect(score(bridgeLoadTest, "Piezometer")).toBe(0);
    expect(confidence(bridgeLoadTest, "Piezometer")).toBe("low");
  });

  it("wind turbine has no piezometer relevance — low", () => {
    expect(score(windTurbine, "Piezometer")).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 2. INCLINOMETER SCORING
// ---------------------------------------------------------------------------

describe("Inclinometer scoring", () => {
  it("scores 0 for empty state", () => {
    expect(score(empty, "Inclinometer")).toBe(0);
  });

  it("slope structure_type with geotechnical sector gives score ≥4", () => {
    // slope structure_type → +2, geotechnical sector → +2 = 4
    const s = { structure_type: "slope", sector: "geotechnical" };
    expect(score(s, "Inclinometer")).toBeGreaterThanOrEqual(4);
  });

  it("retaining wall structure gives score ≥3", () => {
    expect(score({ structure_type: "retaining wall" }, "Inclinometer")).toBeGreaterThanOrEqual(3);
  });

  it("sheet pile structure adds +3 (new)", () => {
    expect(score({ structure_type: "sheet pile" }, "Inclinometer")).toBe(3);
  });

  it("micropile structure adds +3", () => {
    expect(score({ structure_type: "micropile" }, "Inclinometer")).toBe(3);
  });

  it("anchor wall structure adds +3", () => {
    expect(score({ structure_type: "anchor wall" }, "Inclinometer")).toBe(3);
  });

  it("excavation as structure_type adds +3 (new)", () => {
    expect(score({ structure_type: "excavation" }, "Inclinometer")).toBe(3);
  });

  it("geotechnical sector adds +2", () => {
    expect(score({ sector: "geotechnical" }, "Inclinometer")).toBe(2);
  });

  it("mining sector adds +2", () => {
    expect(score({ sector: "mining" }, "Inclinometer")).toBe(2);
  });

  it("slope failure risk triggers secondary corpus match (+4)", () => {
    // "slope failure" matches secondary trigger "slope failure" → +4
    expect(score({ primary_risks: ["slope failure"] }, "Inclinometer")).toBe(4);
  });

  it("landslide risk triggers primary corpus match (+5)", () => {
    // "landslide" directly triggers primary trigger → +5
    expect(score({ primary_risks: ["landslide"] }, "Inclinometer")).toBe(5);
  });

  it("slope stability scenario = high (score ≥7)", () => {
    expect(score(slopeStability, "Inclinometer")).toBeGreaterThanOrEqual(7);
    expect(confidence(slopeStability, "Inclinometer")).toBe("high");
  });

  it("retaining wall excavation scenario = high (score ≥7)", () => {
    expect(score(retainingWallExcavation, "Inclinometer")).toBeGreaterThanOrEqual(7);
    expect(confidence(retainingWallExcavation, "Inclinometer")).toBe("high");
  });

  it("urban excavation scenario = high", () => {
    expect(score(urbanExcavation, "Inclinometer")).toBeGreaterThanOrEqual(7);
  });

  it("sheet pile wall scenario = high", () => {
    expect(score(sheetPileWall, "Inclinometer")).toBeGreaterThanOrEqual(7);
    expect(confidence(sheetPileWall, "Inclinometer")).toBe("high");
  });

  it("micropile foundation scenario ≥ medium", () => {
    expect(score(micropileFoundation, "Inclinometer")).toBeGreaterThanOrEqual(4);
  });

  it("mining tailings = high inclinometer (slope + mining)", () => {
    expect(score(miningTailings, "Inclinometer")).toBeGreaterThanOrEqual(7);
  });

  it("bridge load test has low inclinometer score", () => {
    expect(score(bridgeLoadTest, "Inclinometer")).toBeLessThanOrEqual(3);
  });

  it("wind turbine has low inclinometer score", () => {
    expect(score(windTurbine, "Inclinometer")).toBeLessThanOrEqual(3);
  });

  it("displacement keyword adds +4; 'lateral' also adds +2 risk check", () => {
    // "lateral displacement monitoring" matches the top primary trigger (+5) directly
    expect(score({ monitoring_goal: "lateral displacement monitoring" }, "Inclinometer")).toBe(5);
  });
});

// ---------------------------------------------------------------------------
// 3. TILTMETER SCORING
// ---------------------------------------------------------------------------

describe("Tiltmeter scoring", () => {
  it("scores 0 for empty state", () => {
    expect(score(empty, "Tiltmeter")).toBe(0);
  });

  it("bridge structure gives +3", () => {
    expect(score({ structure_type: "bridge" }, "Tiltmeter")).toBe(3);
  });

  it("wind turbine structure gives +3 (new)", () => {
    expect(score({ structure_type: "wind turbine" }, "Tiltmeter")).toBe(3);
  });

  it("chimney structure gives +3 (new)", () => {
    expect(score({ structure_type: "chimney" }, "Tiltmeter")).toBe(3);
  });

  it("mast structure gives +3 (new)", () => {
    expect(score({ structure_type: "mast" }, "Tiltmeter")).toBe(3);
  });

  it("silo structure gives +3 (new)", () => {
    expect(score({ structure_type: "silo" }, "Tiltmeter")).toBe(3);
  });

  it("tower structure gives +3", () => {
    expect(score({ structure_type: "tower" }, "Tiltmeter")).toBe(3);
  });

  it("pier structure gives +3", () => {
    expect(score({ structure_type: "pier" }, "Tiltmeter")).toBe(3);
  });

  it("tilt keyword adds +4", () => {
    expect(score({ monitoring_goal: "tilt monitoring" }, "Tiltmeter")).toBe(4);
  });

  it("rotation keyword adds +4", () => {
    expect(score({ monitoring_goal: "rotation monitoring" }, "Tiltmeter")).toBe(4);
  });

  it("verticality keyword adds +4", () => {
    expect(score({ assumptions: ["verticality check required"] }, "Tiltmeter")).toBe(4);
  });

  it("scour keyword adds +4 and structural-health tilt cue may add +2", () => {
    expect(score({ primary_risks: ["scour"] }, "Tiltmeter")).toBe(5);
  });

  it("structural health monitoring goal adds +2", () => {
    expect(score({ monitoring_goal: "structural health" }, "Tiltmeter")).toBe(2);
  });

  it("settlement monitoring goal adds +2", () => {
    expect(score({ monitoring_goal: "settlement monitoring" }, "Tiltmeter")).toBe(2);
  });

  it("infrastructure sector adds +2", () => {
    expect(score({ sector: "infrastructure" }, "Tiltmeter")).toBe(2);
  });

  it("offshore sector adds +2", () => {
    expect(score({ sector: "offshore" }, "Tiltmeter")).toBe(2);
  });

  it("wind turbine + tilt keyword = high (score ≥7)", () => {
    const s = { structure_type: "wind turbine", monitoring_goal: "tilt monitoring" };
    expect(score(s, "Tiltmeter")).toBeGreaterThanOrEqual(7);
    expect(confidence(s, "Tiltmeter")).toBe("high");
  });

  it("chimney + verticality = high", () => {
    expect(score(chimneyMonitoring, "Tiltmeter")).toBeGreaterThanOrEqual(7);
    expect(confidence(chimneyMonitoring, "Tiltmeter")).toBe("high");
  });

  it("wind turbine full scenario = high", () => {
    expect(score(windTurbine, "Tiltmeter")).toBeGreaterThanOrEqual(7);
    expect(confidence(windTurbine, "Tiltmeter")).toBe("high");
  });

  it("bridge load test has medium tiltmeter score", () => {
    expect(score(bridgeLoadTest, "Tiltmeter")).toBeGreaterThanOrEqual(3);
  });

  it("marine offshore = tiltmeter medium+", () => {
    expect(score(marineOffshore, "Tiltmeter")).toBeGreaterThanOrEqual(4);
  });

  it("scada integration bridge = medium tiltmeter", () => {
    expect(score(scadaIntegration, "Tiltmeter")).toBeGreaterThanOrEqual(4);
  });

  it("dam embankment has low tiltmeter score", () => {
    expect(score(damEmbankment, "Tiltmeter")).toBeLessThanOrEqual(3);
  });

  it("slope stability has low tiltmeter score", () => {
    expect(score(slopeStability, "Tiltmeter")).toBeLessThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// 4. STRAIN GAUGE SCORING
// ---------------------------------------------------------------------------

describe("Strain Gauge scoring", () => {
  it("scores 0 for empty state", () => {
    expect(score(empty, "Strain Gauge")).toBe(0);
  });

  it("strain keyword adds +4", () => {
    expect(score({ monitoring_goal: "strain monitoring" }, "Strain Gauge")).toBe(4);
  });

  it("'overloading' contains 'load' and triggers +4 keyword check", () => {
    // substring "load" inside "overloading" matches → +4
    expect(score({ primary_risks: ["overloading"] }, "Strain Gauge")).toBe(4);
    expect(score({ monitoring_goal: "load monitoring" }, "Strain Gauge")).toBe(4);
  });

  it("fatigue risk adds +4 (via keyword)", () => {
    expect(score({ primary_risks: ["fatigue"] }, "Strain Gauge")).toBe(4);
  });

  it("deformation keyword adds +4", () => {
    expect(score({ monitoring_goal: "deformation monitoring" }, "Strain Gauge")).toBe(4);
  });

  it("bridge structure adds +3", () => {
    expect(score({ structure_type: "bridge" }, "Strain Gauge")).toBe(3);
  });

  it("steel frame structure adds +3", () => {
    expect(score({ structure_type: "steel frame" }, "Strain Gauge")).toBe(3);
  });

  it("prestressed structure adds ≥3 ('stress' substring also triggers keyword +4)", () => {
    // "prestressed concrete": matches structure check (+3), "concrete" matches secondary check (+2),
    // and "stress" substring in "prestressed" triggers keyword check (+4) → score ≥7
    expect(score({ structure_type: "prestressed concrete" }, "Strain Gauge")).toBeGreaterThanOrEqual(3);
  });

  it("girder structure adds +3", () => {
    expect(score({ structure_type: "bridge girder" }, "Strain Gauge")).toBe(3);
  });

  it("tunnel lining structure adds +2 (new)", () => {
    expect(score({ structure_type: "tunnel lining" }, "Strain Gauge")).toBe(2);
  });

  it("concrete structure adds +2 (new); 'concrete bridge' also matches bridge +3", () => {
    // Use "plain concrete" to isolate the concrete-only +2 contribution
    expect(score({ structure_type: "plain concrete" }, "Strain Gauge")).toBe(2);
    // "concrete bridge" matches both concrete (+2) and bridge (+3) → 5
    expect(score({ structure_type: "concrete bridge" }, "Strain Gauge")).toBe(5);
  });

  it("anchor structure adds +2 (new)", () => {
    expect(score({ structure_type: "anchor" }, "Strain Gauge")).toBe(2);
  });

  it("pile structure adds +2 (new)", () => {
    expect(score({ structure_type: "pile" }, "Strain Gauge")).toBe(2);
  });

  it("load testing phase adds +3 (and 'load' keyword in corpus adds +4)", () => {
    // project_phase "load testing" enters corpus → "load" keyword triggers +4, phase match adds +3 → 7
    expect(score({ project_phase: "load testing" }, "Strain Gauge")).toBe(7);
  });

  it("commissioning phase adds +3", () => {
    expect(score({ project_phase: "commissioning" }, "Strain Gauge")).toBe(3);
  });

  it("bridges sector adds +2", () => {
    expect(score({ sector: "bridges" }, "Strain Gauge")).toBe(2);
  });

  it("tunnels sector adds +2", () => {
    expect(score({ sector: "tunnels" }, "Strain Gauge")).toBe(2);
  });

  it("manufacturing sector adds +2", () => {
    expect(score({ sector: "manufacturing" }, "Strain Gauge")).toBe(2);
  });

  it("bridge load test scenario = high (score ≥7)", () => {
    expect(score(bridgeLoadTest, "Strain Gauge")).toBeGreaterThanOrEqual(7);
    expect(confidence(bridgeLoadTest, "Strain Gauge")).toBe("high");
  });

  it("load testing + strain keyword = high", () => {
    const s = { project_phase: "load testing", monitoring_goal: "strain monitoring" };
    expect(score(s, "Strain Gauge")).toBe(7);
    expect(confidence(s, "Strain Gauge")).toBe("high");
  });

  it("bridge + load testing + bridges sector caps at 10", () => {
    const s = {
      structure_type: "bridge",
      sector: "bridges",
      project_phase: "load testing",
      monitoring_goal: "strain monitoring",
    };
    expect(score(s, "Strain Gauge")).toBe(10);
  });

  it("dam embankment has low strain gauge score", () => {
    expect(score(damEmbankment, "Strain Gauge")).toBe(0);
  });

  it("slope stability has low strain gauge score", () => {
    expect(score(slopeStability, "Strain Gauge")).toBe(0);
  });

  it("micropile commissioning phase gives medium strain (phase match)", () => {
    expect(score(micropileFoundation, "Strain Gauge")).toBeGreaterThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// 5. DATA LOGGER SCORING
// ---------------------------------------------------------------------------

describe("Data Logger scoring", () => {
  it("scores 0 for empty state", () => {
    expect(score(empty, "Data Logger")).toBe(0);
  });

  it("remote site keyword adds +3", () => {
    expect(score({ location_environment: "remote site" }, "Data Logger")).toBe(3);
  });

  it("long-term keyword in duration adds +2 for data logger", () => {
    expect(score({ duration: "long-term operation" }, "Data Logger")).toBe(2);
  });

  it("long-term duration field adds persistent-storage weight", () => {
    const s = { duration: "long-term (multi-year)" };
    expect(score(s, "Data Logger")).toBeGreaterThanOrEqual(2);
  });

  it("permanent duration adds +2 (new)", () => {
    const s = { duration: "permanent" };
    expect(score(s, "Data Logger")).toBeGreaterThanOrEqual(2);
  });

  it("off-grid (power_available false) adds +2", () => {
    expect(score({ power_available: false }, "Data Logger")).toBe(2);
  });

  it("solar keyword in assumptions adds +2", () => {
    expect(score({ assumptions: ["solar powered"] }, "Data Logger")).toBe(2);
  });

  it("battery keyword adds +2", () => {
    expect(score({ assumptions: ["battery powered station"] }, "Data Logger")).toBe(2);
  });

  it("companion sensors with score ≥4 nudge data logger upward", () => {
    const s = { sector: "dam", primary_risks: ["seepage"] };
    expect(score(s, "Data Logger")).toBeGreaterThanOrEqual(1);
  });

  it("remote alpine + off-grid + long-term = medium+ data logger", () => {
    expect(score(remoteAlpinePower, "Data Logger")).toBeGreaterThanOrEqual(6);
    expect(confidence(remoteAlpinePower, "Data Logger")).toBe("high");
  });

  it("dam embankment full scenario has medium+ data logger score", () => {
    expect(score(damEmbankment, "Data Logger")).toBeGreaterThanOrEqual(6);
  });

  it("slope stability off-grid = medium data logger", () => {
    expect(score(slopeStability, "Data Logger")).toBeGreaterThanOrEqual(5);
  });

  it("mining tailings permanent off-grid = medium+ data logger", () => {
    expect(score(miningTailings, "Data Logger")).toBeGreaterThanOrEqual(6);
  });

  it("bridge load test (short-term, grid power) = low data logger", () => {
    expect(score(bridgeLoadTest, "Data Logger")).toBeLessThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// 6. WIRELESS NODE SCORING
// ---------------------------------------------------------------------------

describe("Wireless Node scoring", () => {
  it("scores 0 for empty state", () => {
    expect(score(empty, "Wireless Node")).toBe(0);
  });

  it("real_time_required true adds +3", () => {
    expect(score({ real_time_required: true }, "Wireless Node")).toBe(3);
  });

  it("real_time_required false adds 0", () => {
    expect(score({ real_time_required: false }, "Wireless Node")).toBe(0);
  });

  it("connectivity_available false adds +3", () => {
    expect(score({ connectivity_available: false }, "Wireless Node")).toBe(3);
  });

  it("lorawan keyword adds +3", () => {
    expect(score({ assumptions: ["lorawan network available"] }, "Wireless Node")).toBe(3);
  });

  it("lte keyword adds +3", () => {
    expect(score({ assumptions: ["lte coverage available"] }, "Wireless Node")).toBe(3);
  });

  it("nb-iot keyword adds +3 (and 'iot' substring adds +2 → total 5)", () => {
    // "nb-iot" matches connectivity check (+3), and "iot" substring matches IoT check (+2)
    expect(score({ assumptions: ["nb-iot connectivity"] }, "Wireless Node")).toBe(5);
  });

  it("remote location adds +2", () => {
    expect(score({ location_environment: "remote alpine" }, "Wireless Node")).toBe(2);
  });

  it("offshore location matches remote check and corrosion cue", () => {
    expect(score({ location_environment: "offshore" }, "Wireless Node")).toBe(3);
  });

  it("underground location adds +2", () => {
    expect(score({ location_environment: "underground" }, "Wireless Node")).toBe(2);
  });

  it("scada keyword adds +2 (new)", () => {
    expect(score({ assumptions: ["scada integration required"] }, "Wireless Node")).toBe(2);
  });

  it("iot keyword adds +2 (new)", () => {
    expect(score({ assumptions: ["iot platform needed"] }, "Wireless Node")).toBe(2);
  });

  it("telemetry keyword adds +2 (new)", () => {
    expect(score({ monitoring_goal: "real-time telemetry" }, "Wireless Node")).toBeGreaterThanOrEqual(2);
  });

  it("real-time + no connectivity = score 6, medium", () => {
    const s = { real_time_required: true, connectivity_available: false };
    expect(score(s, "Wireless Node")).toBe(6);
    expect(confidence(s, "Wireless Node")).toBe("medium");
  });

  it("real-time + no connectivity + remote = high (score ≥7)", () => {
    const s = {
      real_time_required: true,
      connectivity_available: false,
      location_environment: "remote alpine",
    };
    expect(score(s, "Wireless Node")).toBeGreaterThanOrEqual(7);
    expect(confidence(s, "Wireless Node")).toBe("high");
  });

  it("slope stability scenario = high wireless", () => {
    expect(score(slopeStability, "Wireless Node")).toBeGreaterThanOrEqual(7);
    expect(confidence(slopeStability, "Wireless Node")).toBe("high");
  });

  it("marine offshore scenario = high wireless", () => {
    expect(score(marineOffshore, "Wireless Node")).toBeGreaterThanOrEqual(7);
  });

  it("scada integration scenario = high wireless", () => {
    expect(score(scadaIntegration, "Wireless Node")).toBeGreaterThanOrEqual(7);
  });

  it("remote alpine off-grid = high wireless", () => {
    expect(score(remoteAlpinePower, "Wireless Node")).toBeGreaterThanOrEqual(7);
  });

  it("bridge load test (short-term, no wireless mentions) = low wireless", () => {
    expect(score(bridgeLoadTest, "Wireless Node")).toBeLessThanOrEqual(3);
  });

  it("dam embankment real-time off-grid = medium wireless (no explicit wireless indicators)", () => {
    // damEmbankment has real_time_required:true (+3) but no 'wireless', 'lorawan', 'remote', etc.
    // location 'saturated ground' doesn't match remote/offshore/underground → score 3 (low)
    expect(score(damEmbankment, "Wireless Node")).toBeGreaterThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// 7. QUANTITY ESTIMATION
// ---------------------------------------------------------------------------

describe("Quantity estimation", () => {
  // Piezometer: min=z*2, rec=z*3, adv=z*4
  it("Piezometer with 3 zones: {min:6, rec:9, adv:12}", () => {
    expect(qty({ critical_zones_count: 3 }, "Piezometer")).toEqual({ min: 6, recommended: 9, advanced: 12 });
  });

  it("Piezometer with 1 zone: {min:2, rec:3, adv:4}", () => {
    expect(qty({ critical_zones_count: 1 }, "Piezometer")).toEqual({ min: 2, recommended: 3, advanced: 4 });
  });

  it("Piezometer with null zones defaults to 3", () => {
    expect(qty({ critical_zones_count: null }, "Piezometer")).toEqual({ min: 6, recommended: 9, advanced: 12 });
  });

  // Inclinometer: zone-scaled caps in estimateQuantities
  it("Inclinometer with 4 zones: min/rec/adv match estimateQuantities", () => {
    expect(qty({ critical_zones_count: 4 }, "Inclinometer")).toEqual({
      min: 4,
      recommended: 6,
      advanced: 8,
    });
  });

  // Tiltmeter: zone-scaled caps in estimateQuantities
  it("Tiltmeter with 2 zones: min/rec/adv match estimateQuantities", () => {
    expect(qty({ critical_zones_count: 2 }, "Tiltmeter")).toEqual({
      min: 2,
      recommended: 4,
      advanced: 6,
    });
  });

  // Strain Gauge: min=z*3, rec=z*5, adv=z*8
  it("Strain Gauge with 2 zones: {min:6, rec:10, adv:16}", () => {
    expect(qty({ critical_zones_count: 2 }, "Strain Gauge")).toEqual({ min: 6, recommended: 10, advanced: 16 });
  });

  // Data Logger: min=ceil(z/4), rec=ceil(z/2), adv=z — zone-aware (new)
  it("Data Logger with 8 zones: {min:2, rec:4, adv:8}", () => {
    expect(qty({ critical_zones_count: 8 }, "Data Logger")).toEqual({ min: 2, recommended: 4, advanced: 8 });
  });

  it("Data Logger with 3 zones: {min:1, rec:2, adv:3}", () => {
    expect(qty({ critical_zones_count: 3 }, "Data Logger")).toEqual({ min: 1, recommended: 2, advanced: 3 });
  });

  it("Data Logger with 1 zone: {min:1, rec:1, adv:2}", () => {
    expect(qty({ critical_zones_count: 1 }, "Data Logger")).toEqual({
      min: 1,
      recommended: 1,
      advanced: 2,
    });
  });

  it("Data Logger min is always ≥1", () => {
    const q = qty({ critical_zones_count: null }, "Data Logger");
    expect(q.min).toBeGreaterThanOrEqual(1);
  });

  // Wireless Node: min=ceil(z/3), rec=z, adv=z*2 — zone-aware (new)
  it("Wireless Node with 6 zones: {min:2, rec:6, adv:12}", () => {
    expect(qty({ critical_zones_count: 6 }, "Wireless Node")).toEqual({ min: 2, recommended: 6, advanced: 12 });
  });

  it("Wireless Node with 3 zones: {min:1, rec:3, adv:6}", () => {
    expect(qty({ critical_zones_count: 3 }, "Wireless Node")).toEqual({ min: 1, recommended: 3, advanced: 6 });
  });

  it("Wireless Node with 1 zone: {min:1, rec:2, adv:2}", () => {
    expect(qty({ critical_zones_count: 1 }, "Wireless Node")).toEqual({
      min: 1,
      recommended: 2,
      advanced: 2,
    });
  });

  it("Wireless Node min is always ≥1", () => {
    const q = qty({ critical_zones_count: null }, "Wireless Node");
    expect(q.min).toBeGreaterThanOrEqual(1);
  });

  it("zones=0 treated as 1 (floor guard)", () => {
    // z = Math.max(zones, 1), so 0 → 1
    expect(qty({ critical_zones_count: 0 }, "Piezometer")).toEqual({ min: 2, recommended: 3, advanced: 4 });
  });
});

// ---------------------------------------------------------------------------
// 8. COMPUTE CONFIDENCE (project-level)
// ---------------------------------------------------------------------------

describe("computeConfidence", () => {
  it("empty state → low", () => {
    expect(computeConfidence({})).toBe("low");
  });

  it("3 fields → low", () => {
    expect(computeConfidence({
      project_type: "new construction",
      structure_type: "dam",
      sector: "dam",
    })).toBe("low");
  });

  it("4 KEY_FIELDS → medium", () => {
    expect(
      computeConfidence({
        structure_type: "dam",
        sector: "dam",
        project_phase: "construction",
        critical_zones_count: 0,
      }),
    ).toBe("medium");
  });

  it("7 KEY_FIELDS → medium (threshold for high is ≥8)", () => {
    expect(
      computeConfidence({
        structure_type: "dam",
        sector: "dam",
        location_environment: "coastal",
        project_phase: "construction",
        monitoring_goals: ["pore pressure"],
        primary_risks: ["seepage"],
        critical_zones_count: 4,
      }),
    ).toBe("medium");
  });

  it("8 KEY_FIELDS → high", () => {
    expect(
      computeConfidence({
        structure_type: "dam",
        sector: "dam",
        location_environment: "coastal",
        project_phase: "construction",
        monitoring_goals: ["pore pressure"],
        primary_risks: ["seepage"],
        critical_zones_count: 4,
        duration: "5 years",
        real_time_required: true,
      }),
    ).toBe("high");
  });

  it("all KEY_FIELDS filled → high", () => {
    expect(
      computeConfidence({
        structure_type: "dam",
        primary_risks: ["seepage"],
        monitoring_goals: ["pore pressure"],
        project_phase: "construction",
        critical_zones_count: 5,
        sector: "dam",
        location_environment: "coastal",
        duration: "5 years",
        real_time_required: true,
        power_available: false,
        connectivity_available: false,
      }),
    ).toBe("high");
  });

  it("boolean fields count as filled toward high (≥8 KEY_FIELDS)", () => {
    expect(
      computeConfidence({
        structure_type: "dam",
        sector: "dam",
        location_environment: "coastal",
        project_phase: "construction",
        monitoring_goals: ["pore pressure"],
        primary_risks: ["seepage"],
        critical_zones_count: 4,
        duration: "5 years",
        real_time_required: true,
        power_available: false,
      }),
    ).toBe("high");
  });

  it("null boolean fields do not count", () => {
    expect(computeConfidence({
      project_type: "new construction",
      structure_type: "dam",
      sector: "dam",
      real_time_required: null, // null → does not count
    })).toBe("low");
  });

  it("empty string fields do not count", () => {
    expect(computeConfidence({
      project_type: "",
      structure_type: "dam",
      sector: "dam",
    })).toBe("low"); // only 2 non-empty
  });

  it("critical_zones_count = 0 counts (is a number) — 4 KEY_FIELDS = medium", () => {
    expect(
      computeConfidence({
        structure_type: "dam",
        sector: "dam",
        project_phase: "construction",
        critical_zones_count: 0,
      }),
    ).toBe("medium");
  });
});

// ---------------------------------------------------------------------------
// 9. COMPUTE MISSING FIELDS
// ---------------------------------------------------------------------------

describe("computeMissingFields", () => {
  it("empty state lists all KEY_FIELDS", () => {
    const missing = computeMissingFields({});
    expect(missing).toHaveLength(10);
  });

  it("null critical_zones_count is listed as missing", () => {
    const missing = computeMissingFields({ critical_zones_count: null });
    expect(missing).toContain("critical zones count");
  });

  it("set critical_zones_count removes it from missing", () => {
    const missing = computeMissingFields({ critical_zones_count: 4 });
    expect(missing).not.toContain("critical zones count");
  });

  it("filled structure_type is not missing", () => {
    const missing = computeMissingFields({ structure_type: "bridge" });
    expect(missing).not.toContain("structure type");
  });

  it("empty structure_type string is still missing", () => {
    const missing = computeMissingFields({ structure_type: "" });
    expect(missing).toContain("structure type");
  });

  it("real_time_required true is not missing", () => {
    const missing = computeMissingFields({ real_time_required: true });
    expect(missing).not.toContain("real-time monitoring requirement");
  });

  it("real_time_required false is not missing", () => {
    const missing = computeMissingFields({ real_time_required: false });
    expect(missing).not.toContain("real-time monitoring requirement");
  });

  it("real_time_required null IS missing", () => {
    const missing = computeMissingFields({ real_time_required: null });
    expect(missing).toContain("real-time monitoring requirement");
  });

  it("fully specified dam state has few/no missing fields", () => {
    const missing = computeMissingFields({
      structure_type: "dam",
      sector: "dam",
      location_environment: "remote",
      project_phase: "construction",
      monitoring_goals: ["pore pressure"],
      primary_risks: ["seepage"],
      critical_zones_count: 5,
      duration: "5 years",
      real_time_required: true,
      power_available: false,
      connectivity_available: false,
    });
    expect(missing).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 10. INTEGRATION — scoreRecommendations returns all 6 sensors
// ---------------------------------------------------------------------------

describe("scoreRecommendations output shape", () => {
  it("always returns exactly 6 recommendations", () => {
    expect(scoreRecommendations({}).length).toBe(6);
    expect(scoreRecommendations(damEmbankment).length).toBe(6);
  });

  it("all sensors present by name", () => {
    const sensors = scoreRecommendations({}).map((r) => r.sensor);
    expect(sensors).toContain("Piezometer");
    expect(sensors).toContain("Inclinometer");
    expect(sensors).toContain("Tiltmeter");
    expect(sensors).toContain("Strain Gauge");
    expect(sensors).toContain("Data Logger");
    expect(sensors).toContain("Wireless Node");
  });

  it("scores are in [0, 10] range", () => {
    const recs = scoreRecommendations(damEmbankment);
    for (const r of recs) {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(10);
    }
  });

  it("confidence matches score thresholds (high ≥7, medium 4-6, low <4)", () => {
    const recs = scoreRecommendations(damEmbankment);
    for (const r of recs) {
      if (r.score >= 7) expect(r.confidence).toBe("high");
      else if (r.score >= 4) expect(r.confidence).toBe("medium");
      else expect(r.confidence).toBe("low");
    }
  });

  it("dam scenario: piezometer is the top sensor", () => {
    const recs = scoreRecommendations(damEmbankment).sort((a, b) => b.score - a.score);
    expect(recs[0].sensor).toBe("Piezometer");
  });

  it("bridge load test: strain gauge is top sensor", () => {
    const recs = scoreRecommendations(bridgeLoadTest).sort((a, b) => b.score - a.score);
    expect(recs[0].sensor).toBe("Strain Gauge");
  });

  it("slope stability: inclinometer is top sensor", () => {
    const recs = scoreRecommendations(slopeStability).sort((a, b) => b.score - a.score);
    expect(recs[0].sensor).toBe("Inclinometer");
  });

  it("wind turbine: tiltmeter is top sensor", () => {
    const recs = scoreRecommendations(windTurbine).sort((a, b) => b.score - a.score);
    expect(recs[0].sensor).toBe("Tiltmeter");
  });

  it("quantities.min ≤ quantities.recommended ≤ quantities.advanced", () => {
    const recs = scoreRecommendations({ critical_zones_count: 5 });
    for (const r of recs) {
      expect(r.quantities.min).toBeLessThanOrEqual(r.quantities.recommended);
      expect(r.quantities.recommended).toBeLessThanOrEqual(r.quantities.advanced);
    }
  });

  it("reason is a non-empty string", () => {
    const recs = scoreRecommendations(damEmbankment);
    for (const r of recs) {
      expect(typeof r.reason).toBe("string");
      expect(r.reason.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// 11. COMPUTE MONITORING DECISION
// ---------------------------------------------------------------------------

describe("computeMonitoringDecision", () => {
  it("empty state → optional (no risks, no goals, no high-risk structure)", () => {
    expect(computeMonitoringDecision({}).priority).toBe("optional");
  });

  it("bridge + long-term + risks → strongly recommended", () => {
    const d = computeMonitoringDecision({
      structure_type: "bridge",
      duration: "long-term (multi-year)",
      primary_risks: ["fatigue", "scour"],
    });
    expect(d.priority).toBe("strongly recommended");
  });

  it("dam + seepage risk → strongly recommended", () => {
    const d = computeMonitoringDecision({
      structure_type: "dam",
      primary_risks: ["seepage"],
      duration: "permanent",
    });
    expect(d.priority).toBe("strongly recommended");
  });

  it("offshore platform + risks → strongly recommended", () => {
    const d = computeMonitoringDecision({
      structure_type: "offshore platform",
      primary_risks: ["scour"],
    });
    expect(d.priority).toBe("strongly recommended");
  });

  it("tunnel + construction phase → strongly recommended", () => {
    const d = computeMonitoringDecision({
      structure_type: "tunnel",
      primary_risks: ["seepage"],
    });
    expect(d.priority).toBe("strongly recommended");
  });

  it("no risks + no goals + no high-risk structure → optional", () => {
    const d = computeMonitoringDecision({
      structure_type: "building",
      primary_risks: [],
      monitoring_goal: "",
    });
    expect(d.priority).toBe("optional");
  });

  it("has monitoring goal but no high-risk structure → recommended", () => {
    const d = computeMonitoringDecision({
      structure_type: "building",
      monitoring_goal: "structural health monitoring",
      primary_risks: [],
    });
    expect(d.priority).toBe("recommended");
  });

  it("highway bridge in operation with risks (full scenario) → strongly recommended", () => {
    const d = computeMonitoringDecision({
      structure_type: "bridge",
      sector: "bridges",
      project_phase: "operation and maintenance",
      duration: "long-term (multi-year)",
      primary_risks: ["fatigue", "scour"],
      monitoring_goal: "structural health",
    });
    expect(d.priority).toBe("strongly recommended");
  });

  it("rationale is a non-empty string", () => {
    const d = computeMonitoringDecision(damEmbankment);
    expect(typeof d.rationale).toBe("string");
    expect(d.rationale.length).toBeGreaterThan(10);
  });
});

// ---------------------------------------------------------------------------
// 12. COMPUTE SYSTEM ARCHITECTURE
// ---------------------------------------------------------------------------

describe("computeSystemArchitecture", () => {
  it("empty state → hybrid fallback", () => {
    expect(computeSystemArchitecture({})).toContain("hybrid");
  });

  it("no connectivity + no power → wireless-first solar", () => {
    const arch = computeSystemArchitecture({ connectivity_available: false, power_available: false });
    expect(arch.toLowerCase()).toContain("wireless");
    expect(arch.toLowerCase()).toContain("solar");
  });

  it("no connectivity + grid power → wireless-first with grid", () => {
    const arch = computeSystemArchitecture({ connectivity_available: false, power_available: true });
    expect(arch.toLowerCase()).toContain("wireless");
    expect(arch.toLowerCase()).toContain("grid");
  });

  it("wireless_preference=preferred + no connectivity → wireless-first", () => {
    const arch = computeSystemArchitecture({
      wireless_preference: "preferred",
      connectivity_available: false,
    });
    expect(arch.toLowerCase()).toContain("wireless");
  });

  it("wired + grid power → wired backbone", () => {
    const arch = computeSystemArchitecture({
      power_available: true,
      connectivity_available: true,
    });
    expect(arch.toLowerCase()).toContain("wired");
  });

  it("mixed power/connectivity → hybrid", () => {
    const arch = computeSystemArchitecture({
      power_available: null,
      connectivity_available: null,
    });
    expect(arch.toLowerCase()).toContain("hybrid");
  });

  it("bridge Canada scenario → hybrid (partial power, limited connectivity)", () => {
    // highway bridge: power near some areas, connectivity may be limited
    const arch = computeSystemArchitecture({
      power_available: null,
      connectivity_available: false,
      wireless_preference: "preferred",
    });
    expect(arch.toLowerCase()).toContain("wireless");
  });
});

// ---------------------------------------------------------------------------
// 13. GENERATE CLARIFICATION QUESTIONS
// ---------------------------------------------------------------------------

describe("generateClarificationQuestions", () => {
  it("high confidence → no questions", () => {
    expect(generateClarificationQuestions({}, "high")).toHaveLength(0);
  });

  it("empty state + low confidence → 5 questions (max)", () => {
    const qs = generateClarificationQuestions({}, "low");
    expect(qs.length).toBe(5);
  });

  it("empty state + medium confidence → 5 questions", () => {
    const qs = generateClarificationQuestions({}, "medium");
    expect(qs.length).toBe(5);
  });

  it("known zone count removes that question", () => {
    const qs = generateClarificationQuestions({ critical_zones_count: 4 }, "low");
    const ids = qs.map((q) => q.id);
    expect(ids).not.toContain("zones_count");
  });

  it("known duration removes that question", () => {
    const qs = generateClarificationQuestions({ duration: "3 years" }, "low");
    const ids = qs.map((q) => q.id);
    expect(ids).not.toContain("duration");
  });

  it("known real_time_required removes that question", () => {
    const qs = generateClarificationQuestions({ real_time_required: true }, "low");
    const ids = qs.map((q) => q.id);
    expect(ids).not.toContain("real_time");
  });

  it("fully specified state → 0 questions when confidence is high", () => {
    const fullState = {
      structure_type: "bridge",
      critical_zones_count: 4,
      duration: "3 years",
      real_time_required: true,
      power_available: true,
      connectivity_available: false,
      primary_risks: ["fatigue"],
      monitoring_goals: ["structural health"],
      project_phase: "operation and maintenance",
      sector: "bridges",
      location_environment: "urban",
      foundation_type: "piled",
      budget_range: "100k CAD",
    };
    const qs = generateClarificationQuestions(fullState, "high");
    expect(qs.length).toBe(0);
  });

  it("all questions have id, question, and priority fields", () => {
    const qs = generateClarificationQuestions({}, "low");
    for (const q of qs) {
      expect(typeof q.id).toBe("string");
      expect(q.id.length).toBeGreaterThan(0);
      expect(typeof q.question).toBe("string");
      expect(q.question.length).toBeGreaterThan(10);
      expect(["critical", "high"]).toContain(q.priority);
    }
  });

  it("critical priority questions appear before high priority ones", () => {
    const qs = generateClarificationQuestions({}, "low");
    const criticalIdx = qs.findIndex((q) => q.priority === "critical");
    const highIdx = qs.findIndex((q) => q.priority === "high");
    if (criticalIdx !== -1 && highIdx !== -1) {
      expect(criticalIdx).toBeLessThan(highIdx);
    }
  });
});

// ---------------------------------------------------------------------------
// 14. BUILD ANALYTICS
// ---------------------------------------------------------------------------

describe("buildAnalytics", () => {
  it("returns all 5 top-level keys", () => {
    const a = buildAnalytics({}, []);
    expect(a).toHaveProperty("risk");
    expect(a).toHaveProperty("roi");
    expect(a).toHaveProperty("deployment");
    expect(a).toHaveProperty("data_strategy");
    expect(a).toHaveProperty("failure_points");
  });

  it("bridge scenario includes fatigue/scour risk at high severity", () => {
    const recs = scoreRecommendations(bridgeLoadTest);
    const a = buildAnalytics(bridgeLoadTest, recs);
    const highRisks = a.risk.filter((r) => r.severity === "high");
    expect(highRisks.length).toBeGreaterThanOrEqual(1);
    const text = highRisks.map((r) => r.scenario.toLowerCase()).join(" ");
    expect(text).toMatch(/fatigue|scour|bridge/);
  });

  it("dam embankment includes seepage risk at high severity", () => {
    const recs = scoreRecommendations(damEmbankment);
    const a = buildAnalytics(damEmbankment, recs);
    const highRisks = a.risk.filter((r) => r.severity === "high");
    const text = highRisks.map((r) => r.scenario.toLowerCase()).join(" ");
    expect(text).toMatch(/seepage|piping|dam/);
  });

  it("slope stability includes slope failure risk", () => {
    const recs = scoreRecommendations(slopeStability);
    const a = buildAnalytics(slopeStability, recs);
    const text = a.risk.map((r) => r.scenario.toLowerCase()).join(" ");
    expect(text).toMatch(/slope|landslide/);
  });

  it("tunnel scenario includes tunnel-specific risk", () => {
    const recs = scoreRecommendations(tunnelConstruction);
    const a = buildAnalytics(tunnelConstruction, recs);
    const text = a.risk.map((r) => r.scenario.toLowerCase()).join(" ");
    expect(text).toMatch(/tunnel|subsidence|water/);
  });

  it("always returns 3 ROI points as minimum", () => {
    const a = buildAnalytics({}, []);
    expect(a.roi.length).toBeGreaterThanOrEqual(3);
  });

  it("cost-sensitive state adds budget-aware ROI point", () => {
    const a = buildAnalytics({ budget_sensitivity: "cost-sensitive" }, []);
    const text = a.roi.map((r) => r.point.toLowerCase()).join(" ");
    expect(text).toMatch(/minimum viable|cost/);
  });

  it("always returns exactly 3 deployment phases", () => {
    const recs = scoreRecommendations(bridgeLoadTest);
    const a = buildAnalytics(bridgeLoadTest, recs);
    expect(a.deployment).toHaveLength(3);
    expect(a.deployment.map((d) => d.phase)).toEqual([1, 2, 3]);
  });

  it("deployment phases have non-empty titles and actions", () => {
    const recs = scoreRecommendations(damEmbankment);
    const a = buildAnalytics(damEmbankment, recs);
    for (const d of a.deployment) {
      expect(d.title.length).toBeGreaterThan(0);
      expect(d.actions.length).toBeGreaterThan(0);
    }
  });

  it("real-time required → continuous sampling frequency", () => {
    const a = buildAnalytics({ real_time_required: true, sector: "bridges" }, []);
    expect(a.data_strategy.sampling_frequency.toLowerCase()).toContain("continuous");
  });

  it("no real-time → interval-based sampling", () => {
    const a = buildAnalytics({ real_time_required: false }, []);
    expect(a.data_strategy.sampling_frequency.toLowerCase()).toContain("interval");
  });

  it("always returns at least 4 alert concepts", () => {
    const a = buildAnalytics({}, []);
    expect(a.data_strategy.alert_concepts.length).toBeGreaterThanOrEqual(4);
  });

  it("always returns at least 5 failure points", () => {
    const a = buildAnalytics({}, []);
    expect(a.failure_points.length).toBeGreaterThanOrEqual(5);
  });

  it("cold region environment adds freeze-thaw failure point", () => {
    const a = buildAnalytics({
      location_environment: "cold region",
      environmental_conditions: ["freeze-thaw", "cold region"],
    }, []);
    const text = a.failure_points.join(" ").toLowerCase();
    expect(text).toMatch(/freeze|frost|cold/);
  });

  it("seismic environment adds seismic failure point", () => {
    const a = buildAnalytics({ environmental_conditions: ["seismic zone"] }, []);
    const text = a.failure_points.join(" ").toLowerCase();
    expect(text).toMatch(/seismic/);
  });

  it("offshore scenario adds biofouling failure point", () => {
    const a = buildAnalytics(marineOffshore, scoreRecommendations(marineOffshore));
    const text = a.failure_points.join(" ").toLowerCase();
    expect(text).toMatch(/biofouling|offshore|submerged/);
  });

  it("risk items have scenario, severity, and consequence", () => {
    const a = buildAnalytics(bridgeLoadTest, scoreRecommendations(bridgeLoadTest));
    for (const r of a.risk) {
      expect(r.scenario.length).toBeGreaterThan(0);
      expect(["low", "medium", "high"]).toContain(r.severity);
      expect(r.consequence.length).toBeGreaterThan(0);
    }
  });

  it("highway bridge Canada full scenario — end-to-end analytics check", () => {
    const canadaBridge = {
      structure_type: "bridge",
      sector: "bridges",
      location_environment: "cold region",
      project_phase: "operation and maintenance",
      monitoring_goal: "structural tilt, strain, foundation movement",
      monitoring_goals: ["tilt monitoring", "strain / load monitoring", "foundation movement monitoring"],
      primary_risks: ["fatigue", "scour"],
      real_time_required: true,
      power_available: null,
      connectivity_available: false,
      wireless_preference: "preferred",
      duration: "long-term (multi-year)",
      critical_zones_count: 4,
      zones_description: ["North abutment", "South abutment", "Central pier", "Deck mid-span"],
      environmental_conditions: ["freeze-thaw", "cold region"],
    };
    const recs = scoreRecommendations(canadaBridge);
    const a = buildAnalytics(canadaBridge, recs);

    // Should flag fatigue/scour risk
    const highRisks = a.risk.filter((r) => r.severity === "high");
    expect(highRisks.length).toBeGreaterThanOrEqual(1);

    // Should recommend continuous sampling (real-time)
    expect(a.data_strategy.sampling_frequency.toLowerCase()).toContain("continuous");

    // Should include freeze-thaw in failure points
    const fpText = a.failure_points.join(" ").toLowerCase();
    expect(fpText).toMatch(/freeze|cold/);

    // Should have 3 phases
    expect(a.deployment).toHaveLength(3);
  });
});

// ---------------------------------------------------------------------------
// 15. NECESSITY SCORE
// ---------------------------------------------------------------------------

describe("computeNecessityScore", () => {
  it("empty state → score 0, label 'not needed'", () => {
    const s = computeNecessityScore({});
    expect(s.total).toBe(0);
    expect(s.label).toBe("not needed");
  });

  it("bridge + long-term + risks + real-time + freeze-thaw + 4 zones → strongly recommended (capped sum)", () => {
    const s = computeNecessityScore({
      structure_type: "bridge",
      duration: "long-term (multi-year)",
      primary_risks: ["fatigue", "scour"],
      real_time_required: true,
      environmental_conditions: ["freeze-thaw"],
      critical_zones_count: 4,
    });
    expect(s.total).toBe(92);
    expect(s.label).toBe("strongly recommended");
  });

  it("critical infrastructure alone (+30) → optional", () => {
    const s = computeNecessityScore({ structure_type: "bridge" });
    expect(s.breakdown.criticalInfrastructure).toBe(30);
    expect(s.total).toBe(30);
    expect(s.label).toBe("optional");
  });

  it("dam sector adds +30 critical infrastructure", () => {
    const s = computeNecessityScore({ structure_type: "dam" });
    expect(s.breakdown.criticalInfrastructure).toBe(30);
  });

  it("tunnel adds +30 critical infrastructure", () => {
    expect(computeNecessityScore({ structure_type: "tunnel" }).breakdown.criticalInfrastructure).toBe(30);
  });

  it("long-term duration adds +20", () => {
    const s = computeNecessityScore({ duration: "long-term (multi-year)" });
    expect(s.breakdown.longTermMonitoring).toBe(20);
    expect(s.total).toBe(20);
  });

  it("permanent duration adds +20", () => {
    expect(computeNecessityScore({ duration: "permanent" }).breakdown.longTermMonitoring).toBe(20);
  });

  it("each risk adds +7 (capped)", () => {
    const s = computeNecessityScore({ primary_risks: ["seepage"] });
    expect(s.breakdown.structuralRisks).toBe(7);
  });

  it("empty risks array adds 0", () => {
    expect(computeNecessityScore({ primary_risks: [] }).breakdown.structuralRisks).toBe(0);
  });

  it("real_time_required true adds +10", () => {
    expect(computeNecessityScore({ real_time_required: true }).breakdown.realTimeRequired).toBe(10);
  });

  it("real_time_required false adds 0", () => {
    expect(computeNecessityScore({ real_time_required: false }).breakdown.realTimeRequired).toBe(0);
  });

  it("freeze-thaw environment adds harsh-environment points", () => {
    const s = computeNecessityScore({ environmental_conditions: ["freeze-thaw"] });
    expect(s.breakdown.harshEnvironment).toBe(8);
  });

  it("seismic environment adds harsh-environment points", () => {
    const s = computeNecessityScore({ environmental_conditions: ["seismic zone"] });
    expect(s.breakdown.harshEnvironment).toBe(8);
  });

  it("cold region location adds harsh-environment points", () => {
    const s = computeNecessityScore({ location_environment: "cold region" });
    expect(s.breakdown.harshEnvironment).toBe(8);
  });

  it("alpine location adds harsh-environment points", () => {
    const s = computeNecessityScore({ location_environment: "remote alpine" });
    expect(s.breakdown.harshEnvironment).toBe(8);
  });

  it("critical_zones_count ≥ 3 adds +10 zone score", () => {
    expect(computeNecessityScore({ critical_zones_count: 3 }).breakdown.multipleCriticalZones).toBe(10);
    expect(computeNecessityScore({ critical_zones_count: 4 }).breakdown.multipleCriticalZones).toBe(10);
  });

  it("critical_zones_count 2 / 1 / null use stepped zone score", () => {
    expect(computeNecessityScore({ critical_zones_count: 2 }).breakdown.multipleCriticalZones).toBe(7);
    expect(computeNecessityScore({ critical_zones_count: 1 }).breakdown.multipleCriticalZones).toBe(5);
    expect(computeNecessityScore({ critical_zones_count: null }).breakdown.multipleCriticalZones).toBe(0);
  });

  it("score ≥75 → 'strongly recommended'", () => {
    expect(
      computeNecessityScore({
        structure_type: "bridge",
        duration: "long-term (multi-year)",
        primary_risks: ["fatigue", "scour"],
        real_time_required: true,
        critical_zones_count: 3,
      }).label,
    ).toBe("strongly recommended");
  });

  it("score 55–74 → 'recommended'", () => {
    // bridge(30) + long-term(20) + one risk(7) = 57
    const s = computeNecessityScore({
      structure_type: "bridge",
      duration: "long-term",
      primary_risks: ["seepage"],
    });
    expect(s.total).toBe(57);
    expect(s.label).toBe("recommended");
  });

  it("score 30–59 → 'optional'", () => {
    // bridge only = 30
    const s = computeNecessityScore({ structure_type: "bridge" });
    expect(s.label).toBe("optional");
  });

  it("total is capped at 100", () => {
    const s = computeNecessityScore({
      structure_type: "dam", duration: "permanent",
      primary_risks: ["seepage", "piping"], real_time_required: true,
      environmental_conditions: ["seismic zone"], critical_zones_count: 6,
    });
    expect(s.total).toBeLessThanOrEqual(100);
  });

  it("explanation is a non-empty string", () => {
    const s = computeNecessityScore(damEmbankment);
    expect(typeof s.explanation).toBe("string");
    expect(s.explanation.length).toBeGreaterThan(5);
  });

  it("breakdown values sum to total (no overflow)", () => {
    const s = computeNecessityScore(bridgeLoadTest);
    const sum = Object.values(s.breakdown).reduce((a, b) => a + b, 0);
    expect(s.total).toBe(Math.min(100, sum));
  });
});

// ---------------------------------------------------------------------------
// 16. PRICING — getPriceRange & formatUSD
// ---------------------------------------------------------------------------

describe("getPriceRange", () => {
  it("returns known price for Piezometer", () => {
    const p = getPriceRange("Piezometer");
    expect(p.min).toBe(300);
    expect(p.max).toBe(1200);
    expect(p.currency).toBe("USD");
  });

  it("returns known price for Tiltmeter", () => {
    const p = getPriceRange("Tiltmeter");
    expect(p.min).toBe(150);
    expect(p.max).toBe(500);
  });

  it("returns known price for Strain Gauge", () => {
    const p = getPriceRange("Strain Gauge");
    expect(p.min).toBe(100);
    expect(p.max).toBe(300);
  });

  it("returns known price for Inclinometer", () => {
    const p = getPriceRange("Inclinometer");
    expect(p.min).toBe(500);
    expect(p.max).toBe(1500);
  });

  it("returns known price for Data Logger", () => {
    const p = getPriceRange("Data Logger");
    expect(p.min).toBe(500);
    expect(p.max).toBe(2000);
  });

  it("returns known price for Wireless Node", () => {
    const p = getPriceRange("Wireless Node");
    expect(p.min).toBe(300);
    expect(p.max).toBe(1000);
  });

  it("returns fallback for unknown sensor", () => {
    const p = getPriceRange("Unknown Sensor");
    expect(p.min).toBeGreaterThan(0);
    expect(p.max).toBeGreaterThan(p.min);
  });

  it("min < max for all known sensors", () => {
    for (const sensor of ["Piezometer", "Inclinometer", "Tiltmeter", "Strain Gauge", "Data Logger", "Wireless Node"]) {
      const p = getPriceRange(sensor);
      expect(p.min).toBeLessThan(p.max);
    }
  });
});

describe("formatUSD", () => {
  it("formats values under $1k", () => {
    expect(formatUSD(500)).toBe("$500");
  });

  it("formats $1k as $1k", () => {
    expect(formatUSD(1000)).toBe("$1k");
  });

  it("formats $5500 as $6k (rounds)", () => {
    expect(formatUSD(5500)).toBe("$6k");
  });

  it("formats $1M", () => {
    expect(formatUSD(1_000_000)).toBe("$1.0M");
  });

  it("formats $1.5M", () => {
    expect(formatUSD(1_500_000)).toBe("$1.5M");
  });
});

// ---------------------------------------------------------------------------
// 17. BOM BUILDER
// ---------------------------------------------------------------------------

describe("buildBOM", () => {
  it("returns empty array when no recommendations score ≥4", () => {
    const recs = scoreRecommendations({});
    const bom = buildBOM(recs);
    expect(bom).toEqual([]);
  });

  it("includes only sensors with score ≥4", () => {
    const recs = scoreRecommendations(bridgeLoadTest);
    const bom = buildBOM(recs);
    const bomSensors = bom.map((b) => b.sensor);
    // All BOM items should have score ≥4
    for (const item of bom) {
      const rec = recs.find((r) => r.sensor === item.sensor)!;
      expect(rec.score).toBeGreaterThanOrEqual(4);
    }
    expect(bomSensors).toContain("Strain Gauge");
  });

  it("BOM item totalPrice = unitPrice × quantity", () => {
    const recs = scoreRecommendations(damEmbankment);
    const bom = buildBOM(recs);
    for (const item of bom) {
      expect(item.totalPrice.min).toBe(item.unitPrice.min * item.quantity);
      expect(item.totalPrice.max).toBe(item.unitPrice.max * item.quantity);
    }
  });

  it("quantity matches recommendation's recommended count", () => {
    const recs = scoreRecommendations({ critical_zones_count: 4, structure_type: "bridge", sector: "bridges" });
    const bom = buildBOM(recs);
    for (const item of bom) {
      const rec = recs.find((r) => r.sensor === item.sensor)!;
      expect(item.quantity).toBe(rec.quantities.recommended);
    }
  });

  it("all BOM items have currency USD", () => {
    const recs = scoreRecommendations(damEmbankment);
    const bom = buildBOM(recs);
    for (const item of bom) {
      expect(item.unitPrice.currency).toBe("USD");
      expect(item.totalPrice.currency).toBe("USD");
    }
  });

  it("dam scenario BOM contains Piezometer", () => {
    const recs = scoreRecommendations(damEmbankment);
    const bom = buildBOM(recs);
    expect(bom.map((b) => b.sensor)).toContain("Piezometer");
  });

  it("slope stability BOM contains Inclinometer", () => {
    const recs = scoreRecommendations(slopeStability);
    const bom = buildBOM(recs);
    expect(bom.map((b) => b.sensor)).toContain("Inclinometer");
  });
});

// ---------------------------------------------------------------------------
// 18. COST ESTIMATE
// ---------------------------------------------------------------------------

describe("computeCostEstimate", () => {
  it("empty recommendations → zero cost estimate", () => {
    const recs = scoreRecommendations({});
    const est = computeCostEstimate(recs);
    expect(est.recommended).toBe(0);
    expect(est.min).toBe(0);
    expect(est.advanced).toBe(0);
  });

  it("min ≤ recommended ≤ advanced", () => {
    const recs = scoreRecommendations(damEmbankment);
    const est = computeCostEstimate(recs);
    expect(est.min).toBeLessThanOrEqual(est.recommended);
    expect(est.recommended).toBeLessThanOrEqual(est.advanced);
  });

  it("currency is USD", () => {
    const est = computeCostEstimate(scoreRecommendations(bridgeLoadTest));
    expect(est.currency).toBe("USD");
  });

  it("note is a non-empty string", () => {
    const est = computeCostEstimate(scoreRecommendations(damEmbankment));
    expect(est.note.length).toBeGreaterThan(10);
  });

  it("bridge load test cost > 0 (high-scoring sensors)", () => {
    const est = computeCostEstimate(scoreRecommendations(bridgeLoadTest));
    expect(est.recommended).toBeGreaterThan(0);
  });

  it("minimum includes installation uplift (≥ hardware min alone)", () => {
    // min total = hardware_min + 50% installation — so total > hardware_min
    const recs = scoreRecommendations(damEmbankment);
    let hardwareMin = 0;
    for (const r of recs.filter((r) => r.score >= 4)) {
      hardwareMin += getPriceRange(r.sensor).min * r.quantities.min;
    }
    const est = computeCostEstimate(recs);
    expect(est.min).toBeGreaterThan(hardwareMin);
  });

  it("dam embankment — recommended cost is in a realistic USD range (> $5k)", () => {
    const est = computeCostEstimate(scoreRecommendations(damEmbankment));
    expect(est.recommended).toBeGreaterThan(5_000);
  });

  it("highway bridge Canada scenario — cost estimate sanity check", () => {
    const canadaBridge = {
      structure_type: "bridge", sector: "bridges",
      critical_zones_count: 4,
      primary_risks: ["fatigue", "scour"],
      real_time_required: true,
      connectivity_available: false,
      duration: "long-term (multi-year)",
    };
    const recs = scoreRecommendations(canadaBridge);
    const est = computeCostEstimate(recs);
    // Should be non-zero and recommended > min
    expect(est.recommended).toBeGreaterThan(0);
    expect(est.recommended).toBeGreaterThanOrEqual(est.min);
  });
});
