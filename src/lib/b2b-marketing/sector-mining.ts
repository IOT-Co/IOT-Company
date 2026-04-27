export const B2B_MINING_STATS = [
  { value: "220+", label: "Mining sites monitored" },
  { value: "38", label: "TSF deployments" },
  { value: "GISTM", label: "Aligned programs" },
  { value: "24/7", label: "Escalation desk" },
] as const;

export const B2B_MINING_CHALLENGES = [
  { title: "Tailings storage facilities", body: "Pore pressure, phreatic response, and deformation under raise schedules and regulatory scrutiny." },
  { title: "Slope stability", body: "Open pits, waste dumps, and natural slopes with rainfall- and blast-aware alarming." },
  { title: "Underground geotech", body: "Convergence, stress change, and groundwater inflows around critical excavations." },
  { title: "Ground vibration", body: "Blast and machine vibration with community and compliance thresholds." },
  { title: "Water & environment", body: "Seepage, quality, and diversion structures tied to environmental permits." },
  { title: "Haul roads & infrastructure", body: "Settlement, rutting, and culvert performance for mine access corridors." },
] as const;

export type B2BInstrumentCategory = "sensor" | "connectivity" | "software" | "solution";

export const B2B_MINING_INSTRUMENTS: {
  name: string;
  category: B2BInstrumentCategory;
  blurb: string;
}[] = [
  { name: "Vibrating wire piezometers", category: "sensor", blurb: "Pore pressure in embankments and foundations." },
  { name: "Inclinometer strings", category: "sensor", blurb: "Shear and lateral movement in walls and slopes." },
  { name: "Tiltmeters", category: "sensor", blurb: "Rotational response of walls, towers, and frames." },
  { name: "GNSS / robotic total stations", category: "sensor", blurb: "Surface displacement over wide footprints." },
  { name: "Automated data acquisition", category: "connectivity", blurb: "Edge logging with store-and-forward resilience." },
  { name: "LTE / satellite uplink", category: "connectivity", blurb: "Remote sites with redundant paths." },
  { name: "Monitoring software", category: "software", blurb: "Validation, audit trails, and regulator-ready exports." },
  { name: "Managed monitoring program", category: "solution", blurb: "Instrumentation design through decommissioning." },
];

export const B2B_MINING_SERVICES = [
  { title: "Monitoring programs", body: "Scope, risk register, sensor layout, and SLA-backed operations." },
  { title: "Engineering & install", body: "Directed drilling, grouted sensors, cable routing, and as-built documentation." },
  { title: "Calibration & repair", body: "ISO 17025 traceable calibration and rapid swap for critical channels." },
] as const;
