import type {
  AboutSection,
  AboutTeamMember,
  AboutValuePillar,
  HomeSolution,
  NavItem,
  Product,
  ProductCategoryId,
  SolutionsPillar,
  TechEcosystemStep,
  TechPillar,
  TrustItem,
} from "./types";

export const SITE = {
  name: "TESTOGAUGE",
  tagline: "Precision Monitoring for Critical Structures",
  description:
    "Advanced instrumentation and real-time monitoring for geotechnical, structural, and infrastructure applications.",
  email: "contact@testogauge.com",
} as const;

/** Client app entry (not shown in main nav). */
export const PLATFORM_LINKS: NavItem[] = [
  { href: "/dashboard", label: "Client dashboard" },
];

export const NAV_LINKS: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/solutions", label: "Solutions" },
  { href: "/technology", label: "Technology" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Industry calendars & research hubs (footer → /events, /resources). */
export const FOOTER_INDUSTRY_LINKS: NavItem[] = [
  { href: "/events", label: "Events" },
  { href: "/resources", label: "Resources" },
];

/** Product & company links (footer). */
export const FOOTER_RESOURCE_LINKS: NavItem[] = [
  { href: "/docs", label: "Documentation" },
  { href: "/case-studies", label: "Case studies" },
  { href: "/careers", label: "Careers" },
  { href: "/changelog", label: "Changelog" },
];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategoryId, string> = {
  geotechnical: "Geotechnical & subsurface",
  structural: "Structural & civil",
  environmental: "Environmental & water",
  construction: "Construction & adjacent works",
  acquisition: "Data acquisition",
};

export const PRODUCT_CATEGORY_ORDER: readonly ProductCategoryId[] = [
  "geotechnical",
  "structural",
  "environmental",
  "construction",
  "acquisition",
] as const;

export const PRODUCTS: Product[] = [
  {
    id: "piezometer",
    name: "Piezometer",
    shortDescription:
      "Measures pressure, groundwater levels, pore water pressure, and related geotechnical conditions.",
    description:
      "Monitors groundwater pressure, pore water pressure, and subsurface conditions for geotechnical and civil engineering applications.",
    applications:
      "Dams, embankments, deep excavations, tunnels, landfill liners, and groundwater control programs.",
    capability:
      "Reliable pore pressure and hydraulic head visibility for stability assessment and drainage design validation.",
    icon: "droplets",
    categories: ["geotechnical", "environmental", "construction"],
    standards: ["CSA-S832", "ISO 18674-4"],
    accuracy: "±0.05% to ±0.1% FS",
    connectivity: ["LoRaWAN", "LTE", "NB-IoT"],
    specifications: [
      { label: "Accuracy", value: "±0.05% to ±0.1% FS" },
      { label: "Standards", value: "CSA-S832, ISO 18674-4" },
      { label: "Wireless", value: "LoRaWAN / LTE / NB-IoT preferred" },
      { label: "Environment", value: "Corrosion-resistant, multi-year deployment lifecycle" },
      { label: "Typical quantities", value: "Pore pressure, hydraulic head, uplift" },
      { label: "Install contexts", value: "Borehole, standpipe, vibrating wire & digital families" },
      { label: "Outputs", value: "mV/V, 4–20 mA, SDI-12 / serial (product-specific)" },
      { label: "Companion sensing", value: "Temperature, optional conductivity" },
    ],
    highlights: [
      "CSA-S832 and ISO 18674-4 compliant for Canadian and international geotechnical programs",
      "±0.05% to ±0.1% FS accuracy with long-term stability for multi-year embankment and dam programs",
      "Wireless LoRaWAN / LTE / NB-IoT connectivity for remote or harsh site conditions",
      "Corrosion-resistant construction rated for multi-year deployment lifecycles",
      "Threshold templates aligned to geotechnical rate-of-change review",
    ],
    platformIntegration:
      "Registers as piezometer family channels in TESTOGAUGE with pore pressure and derived level visualizations, exportable readings, and alert playbooks shared with inclinometer and environmental sensors in the same project.",
    datasheetHref: "/contact?topic=datasheet&product=piezometer",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Which standards does the piezometer comply with?",
        a: "The piezometer family is designed to meet CSA-S832 (Canadian geotechnical monitoring standard) and ISO 18674-4 (geotechnical investigation and testing — monitoring by field instrumentation, piezometers). Confirm compliance documentation with your distributor.",
      },
      {
        q: "Can piezometers share a project with inclinometers and loggers?",
        a: "Yes. Projects are mixed-instrument by design: each device type keeps its schema while charts, data explorer, and reports stay unified.",
      },
      {
        q: "How are thresholds typically set?",
        a: "Engineers scope rules to project, asset, or device with measurement keys from the device type—after ingest, breaches create alerts in the same workflow as structural sensors.",
      },
    ],
  },
  {
    id: "inclinometer",
    name: "Inclinometer",
    shortDescription:
      "Measures slope, tilt, and angular movement of structures or ground.",
    description:
      "Measures angular movement, slope variation, and structural displacement in the ground and built environment.",
    applications:
      "Retaining walls, slopes, deep foundations, adjacent structures, and lateral movement monitoring programs.",
    capability:
      "High-resolution profiles of deflection over depth to catch accelerating movement early.",
    icon: "axis",
    categories: ["geotechnical", "structural", "construction"],
    standards: ["CSA-S832", "ISO 18674-3"],
    accuracy: "±0.05 mm/m to ±0.1 mm/m",
    ipRating: "IP68",
    connectivity: ["Wireless preferred"],
    specifications: [
      { label: "Precision", value: "±0.05 mm/m to ±0.1 mm/m" },
      { label: "Standards", value: "CSA-S832, ISO 18674-3" },
      { label: "IP rating", value: "IP68 waterproof & dustproof" },
      { label: "Temperature", value: "High stability in extreme temperatures" },
      { label: "Survey modes", value: "In-place probe, fixed IPI chains, MEMS tilt segments" },
      { label: "Depth referencing", value: "Borehole or casing with repeatable survey intervals" },
      { label: "Outputs", value: "Digital profiles, segment angles, cumulative displacement" },
      { label: "Wireless", value: "Wireless monitoring capability preferred" },
    ],
    highlights: [
      "CSA-S832 and ISO 18674-3 compliant for geotechnical displacement monitoring programs",
      "±0.05 mm/m to ±0.1 mm/m precision for reliable lateral movement trend analysis",
      "IP68 rated for fully waterproof and dustproof operation in harsh field conditions",
      "High stability across extreme temperature ranges for long-term structural monitoring",
      "Deflection profiles suited to deep excavation and slope observational methods",
      "Pairs with piezometers for groundwater–movement correlation studies",
    ],
    platformIntegration:
      "Inclinometer-derived displacements map to device-type charts and anomaly cues alongside alerts from the same retaining wall or slope assets.",
    datasheetHref: "/contact?topic=datasheet&product=inclinometer",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Which standards does the inclinometer comply with?",
        a: "The inclinometer family is designed to meet CSA-S832 and ISO 18674-3 (geotechnical investigation and testing — monitoring by field instrumentation, measurement of displacements along a line). Confirm compliance documentation with your distributor.",
      },
      {
        q: "Is raw probe data preserved?",
        a: "Telemetry is stored as time-series readings tied to device and project; exports support engineering review outside the dashboard.",
      },
      {
        q: "Does the platform support baseline resets after major construction stages?",
        a: "Operational notes, monitoring notes, and report parameters are intended to document phase changes; pair with your SOP for formal baselines.",
      },
    ],
  },
  {
    id: "tiltmeter",
    name: "Tiltmeter",
    shortDescription:
      "Monitors small changes in tilt or rotation to detect structural integrity issues.",
    description:
      "Detects subtle rotation and tilt changes in structures and terrain to identify developing instability.",
    applications:
      "Buildings, bridge piers, towers, historic structures, and sensitive equipment foundations.",
    capability:
      "Long-baseline stability tracking with repeatable readings suitable for trend analysis.",
    icon: "tilt",
    categories: ["structural", "construction"],
    standards: ["CSA S6"],
    accuracy: "±0.005° to ±0.02° resolution",
    connectivity: ["Wireless preferred"],
    specifications: [
      { label: "Resolution", value: "±0.005° to ±0.02°" },
      { label: "Standards", value: "CSA S6 (Structural Monitoring)" },
      { label: "Temperature", value: "Temperature-compensated sensors" },
      { label: "Environment", value: "Submersible options available, high corrosion resistance" },
      { label: "Mounting", value: "Surface, embeddable, and beam-style configurations" },
      { label: "Typical range", value: "Biaxial tilt; product-specific degrees / microradians" },
      { label: "Outputs", value: "Analog or digital; integrates via logger or gateway" },
      { label: "Wireless", value: "Continuous monitoring with wireless connectivity preferred" },
    ],
    highlights: [
      "CSA S6 compliant for structural monitoring of bridges and critical civil infrastructure",
      "±0.005° to ±0.02° resolution for detecting subtle structural rotation early",
      "Temperature-compensated sensors eliminate thermal drift from precision readings",
      "Submersible options with high corrosion resistance for marine and exposed structures",
      "Ideal for pier bearing rotation and tall building verticality programs",
      "Complements strain and crack sensing on the same structural asset",
    ],
    platformIntegration:
      "Tilt channels appear with structural dashboards: live charts, attention summaries, and thresholds comparable to other structural device families.",
    datasheetHref: "/contact?topic=datasheet&product=tiltmeter",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Which standards does the tiltmeter comply with?",
        a: "The tiltmeter family is designed to meet CSA S6 requirements for structural monitoring of bridges and civil infrastructure in Canada. Confirm compliance documentation with your distributor.",
      },
      {
        q: "How does tilt relate to crack meter data in one view?",
        a: "Both attach to assets and projects; reviewers can correlate tilt trends with crack width time series in data explorer and reports.",
      },
    ],
  },
  {
    id: "strain-gauges",
    name: "Strain Gauges & Strain Meters",
    shortDescription:
      "Measure deformation and strain in steel, concrete, and structural elements under load.",
    description:
      "Track material deformation and load-induced strain in steel, concrete, and structural elements.",
    applications:
      "Bridges, post-tensioned members, steel frames, temporary works, and load testing campaigns.",
    capability:
      "Quantifies how structures respond to live load, temperature cycles, and creep over time.",
    icon: "gauge",
    categories: ["structural", "construction"],
    standards: ["CSA S6", "ISO 376"],
    accuracy: "±0.05% to ±0.1% FS",
    connectivity: ["Wireless preferred"],
    specifications: [
      { label: "Accuracy", value: "±0.05% to ±0.1% FS" },
      { label: "Standards", value: "CSA S6, ISO 376" },
      { label: "Technology", value: "Vibrating wire technology preferred" },
      { label: "Materials", value: "Suitable for steel & concrete structures" },
      { label: "Durability", value: "Long-term rated for bridges, dams, tunnels" },
      { label: "Sensor families", value: "Vibrating wire, foil, fiber, and embeddable meters" },
      { label: "Compensation", value: "Temperature and nulling strategies per installation SOP" },
      { label: "Wireless", value: "Wireless data transmission preferred" },
    ],
    highlights: [
      "CSA S6 and ISO 376 compliant for traceable structural deformation monitoring",
      "±0.05% to ±0.1% FS accuracy for load testing and long-term creep programs",
      "Vibrating wire technology preferred for long-term stability and noise immunity",
      "Suitable for steel and concrete in bridges, dams, and tunnel linings",
      "Supports bridge rating and forensic investigations with traceable histories",
      "Works with unified export jobs for stakeholder PDF and spreadsheet packages",
    ],
    platformIntegration:
      "Strain enters the platform as normalized readings with structural chart presets and alert semantics consistent with tilt and crack monitoring on shared assets.",
    datasheetHref: "/contact?topic=datasheet&product=strain-gauges",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Which standards does the strain gauge comply with?",
        a: "The strain gauge and strain meter family is designed to meet CSA S6 (Canadian highway bridge design) and ISO 376 (force transducer calibration) requirements. Confirm compliance documentation with your distributor.",
      },
      {
        q: "Can we mix vibrating wire and analog strain in one project?",
        a: "Yes, provided each maps to a supported device type; the UI groups by asset and project rather than by vendor protocol.",
      },
    ],
  },
];

export const HOME_SOLUTIONS: HomeSolution[] = [
  {
    id: "bridges",
    title: "Bridges and Infrastructure",
    description:
      "Deck movements, bearing rotations, pier tilt, and member strain tell the story of how a bridge carries load over decades.",
    bullets: [
      "Tilt and displacement monitoring at critical connections",
      "Strain verification under traffic and thermal cycles",
      "Long-term records for maintenance and capital planning",
    ],
  },
  {
    id: "buildings",
    title: "Buildings and High-Rise Structures",
    description:
      "High-rise and complex buildings require disciplined monitoring of verticality, differential movement, and crack response.",
    bullets: [
      "Tilt and vertical alignment tracking",
      "Crack width trends across seasons and occupancy changes",
      "Sensor logging for performance baselines after remediation",
    ],
  },
  {
    id: "retaining",
    title: "Retaining Walls and Excavations",
    description:
      "Excavations change stress paths in the ground. Monitoring reveals when support systems and adjacent structures need attention.",
    bullets: [
      "Inclinometer profiles for lateral ground movement",
      "Piezometers for pore pressure and groundwater response",
      "Surface tilt to catch wall rotation early",
    ],
  },
  {
    id: "tunnels",
    title: "Tunnels and Underground Works",
    description:
      "Underground structures respond to convergence, lining strain, and groundwater conditions. Monitoring reduces uncertainty.",
    bullets: [
      "Strain and crack monitoring in linings and joints",
      "Groundwater pressure visibility at sensitive horizons",
      "Logged datasets for construction and operations teams",
    ],
  },
  {
    id: "dams",
    title: "Dams and Water Systems",
    description:
      "Water infrastructure depends on understanding uplift, seepage-related pressures, and structural deformation over time.",
    bullets: [
      "Piezometric monitoring for embankments and foundations",
      "Crack and movement tracking in concrete structures",
      "Long-term archives for safety reviews",
    ],
  },
  {
    id: "construction",
    title: "Construction Site Monitoring",
    description:
      "Construction introduces vibration, dewatering, and load transfers. Instrumentation provides an objective record of impact.",
    bullets: [
      "Adjacent building tilt and crack monitoring",
      "Ground movement programs around deep support of excavation",
      "Real-time visibility during critical activities",
    ],
  },
];

export const TECH_PREVIEW_PILLARS: TechPillar[] = [
  {
    title: "Field instrumentation",
    description:
      "Rugged sensors and instruments engineered for harsh environments and long installation life.",
  },
  {
    title: "Sensor-based monitoring",
    description:
      "Distributed measurements that capture movement, pressure, strain, and crack response where it matters.",
  },
  {
    title: "Reliable data logging",
    description:
      "Time-stamped records with dependable storage so teams can trust the history, not just the latest reading.",
  },
  {
    title: "Real-time analysis",
    description:
      "Live visibility for critical events, thresholds, and operational decision-making when windows are tight.",
  },
  {
    title: "Engineering visibility",
    description:
      "Clear reporting workflows that connect field data to the judgments engineers already make.",
  },
];

export const TRUST_METRICS: TrustItem[] = [
  {
    title: "High-precision instrumentation",
    description:
      "Measurement-grade hardware and installation discipline for defensible monitoring programs.",
  },
  {
    title: "Real-time monitoring",
    description:
      "Live streams and alerts when the asset, the public, or the schedule cannot wait.",
  },
  {
    title: "Critical asset visibility",
    description:
      "A structured view of performance across structures, ground, and water systems.",
  },
  {
    title: "Long-term structural insight",
    description:
      "Trends, baselines, and archives that support decades of safe operation.",
  },
];

export const SOLUTIONS_PILLARS: SolutionsPillar[] = [
  {
    title: "Structural Health Monitoring",
    description:
      "Instrumented structures provide repeatable evidence of performance: tilt, strain, crack response, and key displacements.",
    points: [
      "Baseline establishment after commissioning or retrofit",
      "Event-based checks following storms, seismic activity, or incidents",
      "Maintenance prioritization backed by measured change",
    ],
  },
  {
    title: "Geotechnical Monitoring",
    description:
      "Ground behavior is rarely visible at the surface alone. Monitoring connects subsurface pressures and movements to engineering models.",
    points: [
      "Pore pressure and groundwater response tracking",
      "Lateral movement profiles along critical sections",
      "Validation of stabilization measures over time",
    ],
  },
  {
    title: "Construction Risk Monitoring",
    description:
      "Construction changes load paths quickly. Monitoring gives owners and contractors a shared, objective record of effects on neighbors and assets.",
    points: [
      "Adjacent structure monitoring during excavation and piling",
      "Instrumentation tied to method statements and hold points",
      "Documentation suitable for dispute reduction and compliance",
    ],
  },
  {
    title: "Water Pressure and Ground Movement Monitoring",
    description:
      "Water drives much of geotechnical risk. Combining pressure measurements with movement data reduces false confidence and surprises.",
    points: [
      "Piezometric networks aligned to geology and drainage",
      "Correlation with inclinometer and surface monitoring",
      "Early warning when rates of change accelerate",
    ],
  },
  {
    title: "Long-Term Asset Performance Tracking",
    description:
      "Infrastructure is a long-duration asset. Monitoring archives become part of the engineering record for renewals, ratings, and insurance.",
    points: [
      "Stable logging architectures for multi-year programs",
      "Trend analysis for slow-moving mechanisms",
      "Handover packages that future teams can interpret",
    ],
  },
];

export const TECH_ECOSYSTEM: TechEcosystemStep[] = [
  {
    title: "Connected field devices",
    description:
      "Heterogeneous instruments—piezometric, displacement, tilt, strain, crack, and logging—commissioned as a coherent measurement network.",
  },
  {
    title: "Data acquisition and logging",
    description:
      "Time-synchronized capture, edge buffering, and channel routing engineered for noise, cable runs, and remote power realities.",
  },
  {
    title: "Unified dashboard monitoring",
    description:
      "One platform shell: projects, assets, devices, and adaptive visualizations keyed to the sensor types actually installed.",
  },
  {
    title: "Threshold-based alerting",
    description:
      "Alarm logic respects sensor physics—rates, bands, and escalation paths differ between pore pressure, tilt, and crack kinematics.",
  },
  {
    title: "Historical data review",
    description:
      "Long-horizon archives for trend forensics, calibration drift checks, and defensible records for owners and regulators.",
  },
  {
    title: "Reporting and engineering visibility",
    description:
      "Exportable summaries, annotated events, and stakeholder views that align with how serious infrastructure programs are governed.",
  },
  {
    title: "Modular platform architecture",
    description:
      "Device-type configuration drives charts, widgets, and rules—new TESTOGAUGE product lines extend the same core without a ground-up UI rewrite.",
  },
];

export const ABOUT_PULL_QUOTE = {
  text: "The structure was always talking—we just needed a way to listen without losing the signal in the noise.",
  attribution: "How we describe the work, in one sentence",
} as const;

export const ABOUT_VALUES: AboutValuePillar[] = [
  {
    title: "Defensible data",
    body: "Readings that survive scrutiny: traceable time, honest uncertainty, and archives a future engineer can interpret without guessing what happened on site.",
  },
  {
    title: "Field and screen, together",
    body: "Hardware without workflow is a souvenir. Software without discipline in the ground is a dashboard of doubt. We design for both sides of the cable.",
  },
  {
    title: "Long horizons",
    body: "Most of what matters in infrastructure unfolds slowly. We build for programs that measure in seasons and decades—not just commissioning week.",
  },
];

export const ABOUT_SECTIONS: AboutSection[] = [
  {
    eyebrow: "Chapter 01 — The quiet signal",
    title: "It began with a gap between installation and understanding",
    paragraphs: [
      "Every serious project eventually asks the same uncomfortable question: do we actually know what the asset is doing, or do we only know what we hoped it would do?",
      "TESTOGAUGE grew out of that friction—late nights reconciling spreadsheets, field notes that did not quite match the chart, and the feeling that the structure was already telling a story in millimeters and kilopascals if only the data could hold its shape long enough to be trusted.",
      "We are not here to decorate a drawing set with sensor icons. We are here to help teams turn measurements into decisions that hold up when stakes are high.",
    ],
  },
  {
    eyebrow: "Chapter 02 — What we build",
    title: "An ecosystem, not a catalog line",
    paragraphs: [
      "We build monitoring ecosystems: instruments chosen for the failure modes that matter, acquisition that respects noise and power reality, and a platform that keeps projects, assets, and devices coherent when the program grows.",
      "Piezometers, inclinometers, tiltmeters, strain sensing, logging, and alerts—each family has its own physics, but the same obligation to clarity. The portfolio is broad on purpose; critical infrastructure rarely presents a single-variable problem.",
    ],
  },
  {
    eyebrow: "Chapter 03 — Why precision is non-negotiable",
    title: "Small drift, early; large consequence, late",
    paragraphs: [
      "In geotechnical and structural work, the path from “nothing to worry about” to “how did we miss that?” is often a gentle curve until it is not. Precision is how you catch the curve while there is still room to act.",
      "That is why we treat calibration intent, installation discipline, and validated logging as part of professional duty—not premium packaging. Marketing superlatives do not protect the public; repeatable measurements do.",
    ],
  },
  {
    eyebrow: "Chapter 04 — How we partner",
    title: "Built with the people who sign the sheets",
    paragraphs: [
      "We work best with owners, consultants, and contractors who need monitoring to be durable, legible, and aligned to real risk—not a checkbox afterthought.",
      "Excellence, for us, means sensor selection that matches the mechanism you are worried about, reporting that respects an engineer’s time, and handover that the next team can actually use when the original crew has moved on.",
    ],
  },
  {
    eyebrow: "Chapter 05 — Forward",
    title: "The record outlives the ribbon cutting",
    paragraphs: [
      "The most valuable monitoring programs are the ones still telling the truth years later—through freeze-thaw, traffic growth, changed loads, and new questions nobody wrote into the original scope.",
      "TESTOGAUGE is oriented toward that longer arc: archives you can trust, alerts that respect how structures actually move, and a platform culture that treats infrastructure as a living asset—not a finished photograph.",
    ],
  },
];

export const ABOUT_TEAM: AboutTeamMember[] = [
  {
    name: "Omid Kheirizadeh",
    role: "Co-founder & Engineering Director",
    bio: "Leads engineering execution across instrumentation, field deployment, and how hardware behavior maps to reliable site data.",
    imageSrc: "/images/team/omid-kheirizadeh.png",
  },
  {
    name: "Ali Mirzaasgari",
    role: "Co-founder & CEO",
    bio: "Sets company direction and partnerships, aligning product vision with how owners and engineers run critical monitoring programs.",
    imageSrc: "/images/team/ali-mirzaasgari.png",
  },
  {
    name: "Matin Movahedi",
    role: "Co-founder & CTO",
    bio: "Drives platform architecture, data pipelines, and the software stack that turns field measurements into actionable visibility.",
    imageSrc: "/images/team/matin-movahedi.png",
  },
];

export const TAGLINES = [
  "Precision Monitoring for Critical Structures",
  "Measure. Monitor. Prevent.",
  "Engineering Intelligence for Structural Safety",
  "Real-Time Insight for Infrastructure Integrity",
] as const;
