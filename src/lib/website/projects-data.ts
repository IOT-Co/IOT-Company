export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  industry: string;
  assetType: string;
  location: string;
  problem: string;
  sensors: string[];
  monitoringMethod: string;
  software: string;
  result: string;
  highlight: string;
  image?: string;
  tags: string[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "restaurant-cold-monitoring",
    slug: "restaurant-cold-chain-monitoring",
    title: "Downtown Restaurant — Walk-In Fridge & Freezer Monitoring",
    industry: "Restaurants & Food Service",
    assetType: "Walk-in fridge and freezer",
    location: "Toronto, ON",
    problem:
      "A busy restaurant had experienced two instances of fridge failure overnight that weren't discovered until morning prep. The second incident resulted in $2,800 of spoiled stock. The owner needed overnight alert coverage without adding staff.",
    sensors: [
      "EnviroSense Monitor (walk-in fridge)",
      "EnviroSense Monitor (walk-in freezer)",
      "TempProbe WP (freezer coil contact)",
      "EnviroSense Monitor (prep fridge)",
    ],
    monitoringMethod: "Continuous temperature monitoring with SMS alerts to owner's mobile",
    software: "EnviroWatch dashboard with daily food safety temperature reports",
    result:
      "Within the first month, an alert fired at 11:30pm when the walk-in freezer compressor failed. The owner dispatched a technician who resolved the fault before morning. Estimated stock loss avoided: $3,200. Daily temperature logs now satisfy health inspection requirements without manual recording.",
    highlight: "One prevented incident saved $3,200 — paid for the system in the first month",
    tags: ["Restaurants", "Food Safety", "Cold Chain", "HACCP"],
  },
  {
    id: "pharmacy-compliance",
    slug: "pharmacy-cold-storage-compliance",
    title: "City Pharmacy — Medication & Vaccine Storage Monitoring",
    industry: "Pharmacies & Clinics",
    assetType: "Medication fridges and vaccine storage",
    location: "Vancouver, BC",
    problem:
      "A retail pharmacy was manually logging fridge temperatures twice daily to satisfy regulatory requirements. The process was time-consuming, missed overnight periods, and left gaps in the audit trail during busy periods. A health inspector had noted the incomplete logs as a compliance concern.",
    sensors: [
      "EnviroSense Monitor (medication fridge A)",
      "TempProbe WP (internal medication fridge probe)",
      "EnviroSense Monitor (vaccine storage fridge)",
      "TempProbe WP (vaccine fridge internal probe)",
    ],
    monitoringMethod: "Continuous temperature monitoring with 2-minute reading intervals",
    software: "EnviroWatch dashboard with automated daily compliance reports and alert escalation",
    result:
      "Continuous monitoring eliminated manual logging. Automated daily reports provide a complete audit trail. A temperature excursion was detected and documented when a fridge door was left ajar after a delivery — the record demonstrated the excursion was brief and temperatures recovered, protecting the pharmacy in any regulatory review.",
    highlight: "Complete compliance documentation with zero manual effort — audit-ready at any time",
    tags: ["Pharmacies", "Pharmaceutical", "Compliance", "Cold Chain"],
  },
  {
    id: "warehouse-zone-monitoring",
    slug: "warehouse-environmental-monitoring",
    title: "Metro Warehouse A — Multi-Zone Environmental Monitoring",
    industry: "Warehouses & Distribution",
    assetType: "Temperature-controlled warehouse",
    location: "Etobicoke, ON",
    problem:
      "A 3PL warehouse storing food and pharmaceutical goods across three temperature zones had no environmental monitoring. A client audit required continuous temperature logs for each zone. Manual spot checks were insufficient and a zone controller failure had previously caused product loss.",
    sensors: [
      "ConnectHub Gateway (Zone 1 — dry goods)",
      "TempProbe WP × 3 (Zone 1 probe points)",
      "ConnectHub Gateway (Zone 2 — chilled storage)",
      "TempProbe WP × 3 (Zone 2 probe points)",
      "EnviroSense Monitor (loading dock)",
    ],
    monitoringMethod: "Zone-by-zone monitoring with automated weekly environmental reports",
    software: "EnviroWatch multi-location dashboard with per-zone alert thresholds",
    result:
      "Client audit passed with full temperature documentation. A Zone 2 controller fault was detected within 8 minutes of the temperature starting to rise, allowing staff to move product to the adjacent zone before any loss occurred. Estimated product loss avoided: $12,000.",
    highlight: "Client audit passed; $12,000 product loss avoided by early detection",
    tags: ["Warehouses", "Cold Chain", "Compliance", "Multi-Zone"],
  },
  {
    id: "server-room-heat",
    slug: "server-room-temperature-monitoring",
    title: "Head Office Server Room — IT Infrastructure Protection",
    industry: "Server Rooms & Data Centers",
    assetType: "Server room with 3 racks",
    location: "Toronto, ON",
    problem:
      "A mid-size company's server room had experienced a server failure due to overheating during a summer weekend when the building HVAC was running on an economy schedule. The IT manager needed 24/7 temperature monitoring with immediate alerts.",
    sensors: [
      "EnviroSense Monitor (room ambient, wall-mounted)",
      "TempProbe WP (Rack A top unit)",
      "TempProbe WP (Rack B top unit)",
    ],
    monitoringMethod: "Continuous temperature and humidity monitoring with critical alerts to IT team",
    software: "EnviroWatch dashboard with 5-minute reading intervals and historical trend charts",
    result:
      "Two HVAC-related temperature rise events were detected outside business hours in the first six months. Both were resolved by the building management team before reaching hardware damage thresholds. The IT manager now uses historical data to demonstrate the impact of HVAC economy mode to building management.",
    highlight: "Two hardware damage events prevented — clear data to justify HVAC improvements",
    tags: ["Server Rooms", "IT Infrastructure", "HVAC", "Hardware Protection"],
  },
  {
    id: "greenhouse-climate",
    slug: "greenhouse-climate-monitoring",
    title: "North York Greenhouse — Growing Zone Climate Control",
    industry: "Greenhouses & Horticulture",
    assetType: "Commercial greenhouse with two growing zones",
    location: "North York, ON",
    problem:
      "A commercial greenhouse growing herbs and seedlings had experienced crop losses from overnight temperature drops when heating system faults went undetected. The grower needed zone-level monitoring with overnight alerts.",
    sensors: [
      "EnviroSense Monitor (Zone 1 ambient)",
      "EnviroSense Monitor (Zone 2 ambient)",
      "TempProbe WP (Zone 1 soil temperature)",
      "TempProbe WP (Zone 2 soil temperature)",
    ],
    monitoringMethod: "Zone-by-zone temperature and humidity monitoring with overnight SMS alerts",
    software: "EnviroWatch dashboard with historical growing condition analysis",
    result:
      "A Zone 2 heating fault was detected at 2:15am when temperatures dropped to 8°C (threshold set at 12°C). The grower arrived and restored heating within 45 minutes, saving the entire seedling batch. Historical data also revealed a consistent overnight humidity spike that was affecting germination rates — resolved by adjusting ventilation timing.",
    highlight: "Overnight crop loss prevented; hidden humidity issue identified from trend data",
    tags: ["Greenhouses", "Horticulture", "Climate Control", "Crop Protection"],
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug);
}

export function getCaseStudiesByTags(tags: string[]): CaseStudy[] {
  return CASE_STUDIES.filter((cs) => tags.some((t) => cs.tags.includes(t)));
}
