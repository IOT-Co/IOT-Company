export const B2B_TAILINGS_TAGS = [
  { label: "Mining & tailings", tone: "sector" as const },
  { label: "South America", tone: "region" as const },
  { label: "2024–2026", tone: "year" as const },
] as const;

export const B2B_TAILINGS_FACTS = [
  { label: "Owner", value: "Confidential major miner" },
  { label: "Dam class", value: "Very high consequence" },
  { label: "Channels", value: "1,240 live" },
  { label: "Uplink", value: "Dual LTE + satellite" },
] as const;

export const B2B_TAILINGS_SERVICES = [
  "Monitoring program operations",
  "Instrumentation engineering",
  "Installation & commissioning",
  "Independent data QA",
] as const;

export const B2B_TAILINGS_SENSORS = [
  "180 piezometers",
  "96 inclinometer modules",
  "24 GNSS receivers",
  "40 tiltmeters",
  "8 load cells",
] as const;

export const B2B_TAILINGS_RESULTS = [
  { value: "99.6%", label: "Platform uptime" },
  { value: "<4 min", label: "Mean escalation" },
  { value: "60%", label: "Reporting effort saved" },
  { value: "1st pass", label: "Regulator review" },
] as const;

export const B2B_TAILINGS_RELATED = [
  { title: "Open-pit slope radar integration", href: "/projects", blurb: "Hybrid GNSS and prism monitoring." },
  { title: "Water management for TSF", href: "/projects", blurb: "Weirs, ponds, and diversion telemetry." },
  { title: "Seismic qualification package", href: "/projects", blurb: "Strong-motion and structural response." },
] as const;
