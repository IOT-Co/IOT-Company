export interface IndustrySubItem {
  id: string;
  name: string;
  description: string;
}

export interface Industry {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  icon: string;
  problem: string;
  challenges: string[];
  sensors: string[];
  connectivity: string[];
  software: string[];
  subIndustries: IndustrySubItem[];
  projects: string[];
  color: string;
}

export const INDUSTRIES: Industry[] = [
  {
    id: "energy-renewable",
    slug: "energy-renewable",
    name: "Energy & Renewable",
    shortName: "Energy",
    tagline: "Monitoring for wind, solar, and energy transport infrastructure",
    description:
      "Ensure the structural integrity and operational performance of energy assets—from wind turbine foundations to high-voltage substation structures—with continuous sensor monitoring, vibration analysis, and early warning capabilities.",
    icon: "⚡",
    problem:
      "Energy infrastructure operates under cyclic mechanical loading, temperature swings, and remote site conditions that make manual inspection costly, infrequent, and insufficient for real-time safety assurance.",
    challenges: [
      "Remote and offshore asset locations with limited connectivity",
      "Fatigue damage accumulation in turbine towers and blades",
      "Foundation settlement in soft ground or marine environments",
      "High-voltage environments requiring intrinsically safe instrumentation",
      "Regulatory reporting requirements for structural health",
    ],
    sensors: [
      "Vibration sensors",
      "Strain gauges",
      "Tiltmeters",
      "Settlement systems",
      "Piezometers",
      "Temperature sensors",
      "Crack meters",
    ],
    connectivity: ["LoRaWAN", "LTE-M / NB-IoT", "Satellite", "Industrial Ethernet"],
    software: [
      "Real-time structural health monitoring platform",
      "Fatigue life tracking",
      "Threshold alert engine",
      "Digital twin integration",
    ],
    subIndustries: [
      {
        id: "wind",
        name: "Wind Industry",
        description:
          "Tower fatigue monitoring, foundation settlement tracking, and blade vibration analysis for onshore and offshore wind farms.",
      },
      {
        id: "solar",
        name: "Solar",
        description:
          "Structural monitoring of solar panel arrays, ground-mounting systems, and substation civil structures.",
      },
      {
        id: "energy-transport",
        name: "Energy Transport Infrastructure",
        description:
          "Pipeline integrity monitoring, transmission tower foundation surveillance, and cable bridge deflection sensing.",
      },
      {
        id: "substations",
        name: "Electrical Substations",
        description:
          "Settlement and tilt monitoring for substation civil works, transformer pads, and critical switchgear foundations.",
      },
    ],
    projects: ["wind-tower-monitoring", "solar-foundation-monitoring"],
    color: "#F5A623",
  },
  {
    id: "oil-gas",
    slug: "oil-gas",
    name: "Oil & Gas",
    shortName: "Oil & Gas",
    tagline: "Process instrumentation and structural monitoring for upstream, midstream, and downstream",
    description:
      "From wellhead pressure transmitters to pipeline slope monitoring and refinery structural health, TestoGauge delivers measurement integrity across the full oil and gas value chain.",
    icon: "🛢️",
    problem:
      "Oil and gas assets face corrosion, mechanical fatigue, ground movement, and process exceedances that can lead to costly shutdowns, environmental incidents, and safety events.",
    challenges: [
      "Hazardous area classification and ATEX/IECEx compliance",
      "Pipeline slope movement and third-party interference detection",
      "Pressure and temperature exceedances in process lines",
      "Corrosion monitoring in subsea and buried assets",
      "Regulatory inspection intervals versus real-time risk picture",
    ],
    sensors: [
      "Pressure transmitters",
      "Temperature transmitters",
      "Flow meters",
      "Level transmitters",
      "Inclinometers",
      "Strain gauges",
      "Corrosion probes",
    ],
    connectivity: ["4G LTE", "Industrial Ethernet", "HART / Modbus", "Satellite"],
    software: [
      "Process monitoring dashboard",
      "Alarm management",
      "SCADA integration",
      "Pipeline integrity monitoring",
    ],
    subIndustries: [
      {
        id: "temperature",
        name: "Temperature Monitoring",
        description:
          "Thermocouples, RTDs, and temperature transmitters for process lines, storage tanks, and heat exchangers.",
      },
      {
        id: "pressure",
        name: "Pressure Monitoring",
        description:
          "Pressure transmitters, gauges, and switches for wellheads, pipelines, and processing equipment.",
      },
      {
        id: "flow",
        name: "Flow Monitoring",
        description:
          "Ultrasonic, magnetic, and differential pressure flow meters for custody transfer and process control.",
      },
      {
        id: "level",
        name: "Level Monitoring",
        description:
          "Hydrostatic, non-contact, and float level transmitters for tanks, vessels, and separators.",
      },
    ],
    projects: ["pipeline-slope-monitoring", "process-monitoring"],
    color: "#0ea5e9",
  },
  {
    id: "ports-marine",
    slug: "ports-marine",
    name: "Ports, Marine & Offshore",
    shortName: "Ports & Marine",
    tagline: "Structural health and settlement monitoring for marine infrastructure",
    description:
      "Continuous monitoring of quay walls, jetties, mooring dolphins, and offshore platforms ensures structural safety and operational continuity for critical port and marine assets.",
    icon: "⚓",
    problem:
      "Marine structures are subject to wave action, tidal variation, vessel impact, and seabed scour—all combining to accelerate structural degradation in environments where inspection access is constrained.",
    challenges: [
      "Corrosive marine environment affecting sensor longevity",
      "Continuous wave-induced dynamic loading",
      "Scour detection beneath piled foundations",
      "Remote offshore asset accessibility",
      "Tidal and storm event structural response",
    ],
    sensors: [
      "Strain gauges",
      "Tiltmeters",
      "Settlement systems",
      "Piezometers",
      "Vibration sensors",
      "Crack meters",
      "GNSS displacement sensors",
    ],
    connectivity: ["LoRaWAN", "LTE", "Satellite", "Subsea cables"],
    software: [
      "Marine structural health monitoring",
      "Scour monitoring dashboard",
      "Storm event alert system",
      "Tide and wave data fusion",
    ],
    subIndustries: [
      {
        id: "ports",
        name: "Ports",
        description:
          "Quay wall tilt, crane rail settlement, and fender reaction monitoring for commercial port operations.",
      },
      {
        id: "marine-coastal",
        name: "Marine & Coastal Structures",
        description:
          "Seawall, breakwater, and coastal defence structural monitoring with tidal and wave correlation.",
      },
      {
        id: "offshore",
        name: "Offshore",
        description:
          "Platform structural health monitoring, foundation integrity, and riser fatigue tracking for offshore oil, gas, and wind.",
      },
      {
        id: "pipelines",
        name: "Pipelines",
        description:
          "Subsea and onshore pipeline movement monitoring, spanning detection, and third-party interference sensing.",
      },
      {
        id: "subsea",
        name: "Subsea Constructions",
        description:
          "Foundation scour, cable protection, and subsea structure integrity monitoring.",
      },
      {
        id: "ships-vessels",
        name: "Ships & Vessels",
        description:
          "Hull strain monitoring, propulsion vibration analysis, and cargo load sensing for marine vessels.",
      },
    ],
    projects: ["port-quay-monitoring", "marine-structure-monitoring"],
    color: "#06b6d4",
  },
  {
    id: "transportation",
    slug: "transportation",
    name: "Rail & Transportation",
    shortName: "Transportation",
    tagline: "Structural monitoring for bridges, tunnels, rail, and roadways",
    description:
      "Transportation networks require continuous structural health monitoring to detect fatigue, displacement, and deterioration before they become safety incidents. TestoGauge provides the sensor systems and software platforms that keep infrastructure open and safe.",
    icon: "🌉",
    problem:
      "Bridges, tunnels, and rail infrastructure age under increasing traffic loads while inspection budgets shrink. Real-time monitoring closes the gap between scheduled inspections.",
    challenges: [
      "Dynamic traffic loading causing fatigue in structural members",
      "Differential settlement affecting rail alignment and ride quality",
      "Seismic and blast load response in urban tunnels",
      "Asset-owner liability and regulatory compliance requirements",
      "Integration with existing SCADA and asset management systems",
    ],
    sensors: [
      "Strain gauges",
      "Vibration sensors",
      "Crack meters",
      "GNSS displacement sensors",
      "Inclinometers",
      "Tiltmeters",
      "Settlement systems",
    ],
    connectivity: ["Cellular LTE", "Industrial Ethernet", "LoRaWAN", "Fiber optic"],
    software: [
      "Bridge structural health monitoring platform",
      "Tunnel convergence monitoring",
      "Rail track settlement dashboard",
      "Traffic-correlated load analysis",
    ],
    subIndustries: [
      {
        id: "rail",
        name: "Rail",
        description:
          "Track settlement, embankment stability, and tunnel lining convergence monitoring for heavy and light rail operators.",
      },
      {
        id: "bridges",
        name: "Bridges",
        description:
          "Dynamic load testing, fatigue monitoring, bearing displacement, and deck deflection sensing for road and rail bridges.",
      },
      {
        id: "tunnels-metros",
        name: "Tunnels & Metros",
        description:
          "Lining convergence, crown settlement, invert heave, and water ingress monitoring for cut-and-cover and bored tunnels.",
      },
      {
        id: "roadways",
        name: "Roadways",
        description:
          "Pavement settlement, slope stability, and retaining wall monitoring for highway and urban road infrastructure.",
      },
    ],
    projects: ["bridge-shm", "tunnel-monitoring", "rail-track-monitoring"],
    color: "#8b5cf6",
  },
  {
    id: "infrastructure",
    slug: "infrastructure",
    name: "Bridges, Tunnels & Infrastructure",
    shortName: "Infrastructure",
    tagline: "Monitoring for dams, deep foundations, buildings, and critical civil infrastructure",
    description:
      "Dams, deep foundations, high-rise buildings, and critical civil structures demand defensible monitoring programs backed by rigorous instrumentation, real-time data acquisition, and calibrated alert thresholds.",
    icon: "🏗️",
    problem:
      "Infrastructure failures have catastrophic consequences. Owners and engineers need continuous sensor data to move from reactive maintenance to proactive risk management.",
    challenges: [
      "Seepage and uplift pressures in dams and embankments",
      "Foundation settlement in soft and variable ground",
      "Construction-phase vibration affecting adjacent structures",
      "Long asset life requiring multi-decade monitoring commitments",
      "Stakeholder reporting and regulatory compliance",
    ],
    sensors: [
      "Piezometers",
      "Settlement systems",
      "Inclinometers",
      "Crack meters",
      "Strain gauges",
      "Load cells",
      "Vibration sensors",
      "Tiltmeters",
    ],
    connectivity: ["LoRaWAN", "LTE-M", "Ethernet", "MODBUS RTU"],
    software: [
      "Dam safety monitoring platform",
      "Deep foundation performance dashboard",
      "Building SHM software",
      "Automated safety reporting",
    ],
    subIndustries: [
      {
        id: "dams",
        name: "Dams",
        description:
          "Seepage monitoring, uplift pressure, embankment settlement, and crest displacement for earthfill and concrete dams.",
      },
      {
        id: "deep-foundations",
        name: "Deep Foundations",
        description:
          "Pile load testing, capacity verification, and long-term settlement monitoring for deep foundation systems.",
      },
      {
        id: "buildings",
        name: "Buildings",
        description:
          "Structural health monitoring for high-rise, heritage, and critical public buildings under static and dynamic loads.",
      },
      {
        id: "pile-load-tests",
        name: "Pile Load Tests",
        description:
          "Static and dynamic pile load testing instrumentation, data acquisition, and reporting services.",
      },
    ],
    projects: ["dam-monitoring", "building-shm", "deep-foundation-testing"],
    color: "#f97316",
  },
  {
    id: "mining-manufacturing",
    slug: "mining-manufacturing",
    name: "Mining & Manufacturing",
    shortName: "Mining",
    tagline: "Geotechnical and structural monitoring for mines, tailings, and industrial assets",
    description:
      "Mining operations depend on slope stability, tailings dam safety, and underground structure integrity. TestoGauge's sensor networks and monitoring platforms provide the real-time awareness mine operators need to protect lives and assets.",
    icon: "⛏️",
    problem:
      "Slope failures, tailings dam breaches, and underground collapses represent some of the industry's most catastrophic risks. Real-time monitoring and early warning are essential safety tools.",
    challenges: [
      "Slope and open pit wall stability in active operations",
      "Tailings storage facility (TSF) safety and GISTM compliance",
      "Underground void detection and crown pillar stability",
      "Blast vibration monitoring near sensitive structures",
      "Remote access to monitoring data in isolated locations",
    ],
    sensors: [
      "Inclinometers",
      "Piezometers",
      "GNSS displacement sensors",
      "Vibration sensors",
      "Extensometers",
      "Settlement systems",
      "Crack meters",
    ],
    connectivity: ["Satellite", "LTE", "LoRaWAN", "Mesh radio"],
    software: [
      "Tailings dam safety monitoring",
      "Slope stability dashboard",
      "Ground vibration monitoring",
      "Early warning system",
    ],
    subIndustries: [
      {
        id: "mines",
        name: "Mines",
        description:
          "Open pit wall monitoring, underground convergence sensing, and blast vibration analysis for active mine operations.",
      },
      {
        id: "ground-investigation",
        name: "Ground Investigation",
        description:
          "Instrumented boreholes, in-situ testing instrumentation, and site characterisation data collection.",
      },
      {
        id: "asset-monitoring",
        name: "Asset Monitoring",
        description:
          "Condition monitoring for processing plant structures, conveyors, crushers, and mill foundations.",
      },
      {
        id: "landslides",
        name: "Landslides",
        description:
          "Slope inclinometry, GNSS displacement, and piezometer networks for natural and man-made slope hazard monitoring.",
      },
      {
        id: "landfills",
        name: "Landfills",
        description:
          "Settlement, seepage, and gas pressure monitoring for municipal and industrial landfill cells.",
      },
      {
        id: "excavations",
        name: "Excavations",
        description:
          "Retaining wall deflection, strut load, and ground settlement monitoring for deep excavations in urban environments.",
      },
      {
        id: "embankments",
        name: "Embankments",
        description:
          "Fill placement monitoring, pore pressure dissipation, and long-term settlement tracking for engineered embankments.",
      },
    ],
    projects: ["tailings-monitoring", "slope-monitoring", "landslide-ews"],
    color: "#ef4444",
  },
  {
    id: "environment-geohazards",
    slug: "environment-geohazards",
    name: "Environment & Geohazards",
    shortName: "Environment",
    tagline: "Environmental monitoring and geohazard early warning systems",
    description:
      "Climate change, extreme weather events, and growing urban exposure to natural hazards demand robust environmental monitoring networks. TestoGauge delivers sensor systems, connectivity, and software for environmental compliance, biodiversity monitoring, and disaster risk reduction.",
    icon: "🌿",
    problem:
      "Environmental risks are increasing in frequency and severity. Regulators, insurers, and communities require real-time data to demonstrate compliance and trigger protective action.",
    challenges: [
      "Distributed sensor networks across large geographic areas",
      "Remote power and connectivity in natural environments",
      "Data continuity through extreme weather events",
      "Integration with national monitoring networks and alert systems",
      "Biodiversity and ecosystem impact assessment requirements",
    ],
    sensors: [
      "Weather stations",
      "Water quality sensors",
      "Soil moisture sensors",
      "GNSS displacement sensors",
      "Seismometers",
      "Rain gauges",
      "Air quality monitors",
    ],
    connectivity: ["LoRaWAN", "Satellite", "NB-IoT", "Solar-powered edge nodes"],
    software: [
      "Environmental monitoring platform",
      "Early warning and alert dispatch",
      "Climate data analytics",
      "Regulatory compliance reporting",
    ],
    subIndustries: [
      {
        id: "environmental-monitoring",
        name: "Environmental Monitoring",
        description:
          "Water quality, air quality, soil conditions, and ecological parameter monitoring for regulatory compliance.",
      },
      {
        id: "climate-services",
        name: "Climate Services",
        description:
          "Micro-climate monitoring, weather station networks, and climate data analytics for infrastructure planning.",
      },
      {
        id: "biodiversity",
        name: "Biodiversity",
        description:
          "Acoustic monitoring, habitat condition sensing, and environmental DNA sampling support for biodiversity programs.",
      },
      {
        id: "disaster-emergency",
        name: "Disaster & Emergency Management",
        description:
          "Flood, landslide, earthquake, and volcanic early warning sensor networks with automated notification systems.",
      },
    ],
    projects: ["flood-early-warning", "environmental-compliance", "landslide-ews"],
    color: "#22c55e",
  },
];

export function getIndustryBySlug(slug: string): Industry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}
