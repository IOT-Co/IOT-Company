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
    id: "bridge-shm",
    slug: "bridge-structural-health-monitoring",
    title: "Long-Span Bridge Structural Health Monitoring",
    industry: "Transportation",
    assetType: "Cable-stayed bridge",
    location: "Urban arterial corridor",
    problem:
      "A 25-year-old cable-stayed bridge was approaching the end of its design fatigue life under increasing heavy vehicle traffic. The operator needed continuous data to justify continued operation and defer expensive deck replacement.",
    sensors: [
      "Vibration sensors (accelerometers)",
      "Strain gauges on main girders and stay cables",
      "GNSS displacement sensors on deck",
      "Crack meters at girder mid-spans",
      "Temperature sensors for thermal correction",
    ],
    monitoringMethod: "Real-time continuous monitoring with automated threshold alerts",
    software: "TestoGauge SHM platform with traffic-correlated load analysis",
    result:
      "The monitoring program quantified remaining fatigue life, identified a developing crack at a girder splice, and triggered a targeted maintenance intervention—avoiding a full deck replacement estimated at $4.2M.",
    highlight: "Fatigue life extended by 8 years; $4.2M deck replacement deferred",
    tags: ["Bridge", "Structural Health Monitoring", "Transportation", "Fatigue"],
  },
  {
    id: "tailings-monitoring",
    slug: "tailings-dam-safety-monitoring",
    title: "Tailings Storage Facility Safety Monitoring",
    industry: "Mining",
    assetType: "Tailings storage facility (TSF)",
    location: "Remote mining operation",
    problem:
      "Following GISTM adoption, the mine operator required a Class A compliant monitoring system for its 45m-high tailings facility with real-time pore pressure, deformation, and seepage data available 24/7 to the responsible Engineer of Record.",
    sensors: [
      "Vibrating wire piezometers (38 locations)",
      "Slope inclinometers (12 casings)",
      "GNSS displacement sensors on crest and downstream slope",
      "Settlement points on embankment",
      "Seepage flow measurement weirs",
    ],
    monitoringMethod: "Continuous real-time monitoring with automated EWS alerts",
    software: "TestoGauge tailings monitoring platform with EOR reporting module",
    result:
      "Automated pore pressure alerts detected an anomalous phreatic surface rise six weeks before the wet season, enabling pre-emptive drainage works. Zero unplanned shutdowns in 36 months of operation.",
    highlight: "36 months zero unplanned shutdowns; phreatic rise detected 6 weeks early",
    tags: ["Mining", "Tailings", "Geotechnical", "Early Warning", "GISTM"],
  },
  {
    id: "tunnel-monitoring",
    slug: "metro-tunnel-monitoring",
    title: "Urban Metro Tunnel Monitoring During Adjacent Excavation",
    industry: "Transportation",
    assetType: "Bored metro tunnel",
    location: "City centre",
    problem:
      "A deep basement excavation was planned immediately adjacent to an operational metro tunnel. The metro operator required real-time convergence and settlement monitoring to enforce the contractor's trigger action response plan (TARP).",
    sensors: [
      "Automated total station targets in tunnel",
      "Tiltmeters on tunnel ring segments",
      "Crack meters at construction joints",
      "Settlement markers on tunnel crown",
      "Piezometers to monitor dewatering impacts",
    ],
    monitoringMethod: "Real-time TARP monitoring with three-level alert escalation",
    software: "TestoGauge convergence monitoring dashboard with contractor portal access",
    result:
      "All trigger levels maintained throughout construction. One Amber alert triggered contractor suspension for re-assessment; operation resumed after geotechnical review. Metro service uninterrupted.",
    highlight: "Metro operations uninterrupted through 18 months of adjacent excavation",
    tags: ["Tunnel", "Metro", "Transportation", "Construction Monitoring", "TARP"],
  },
  {
    id: "port-quay-monitoring",
    slug: "port-quay-wall-monitoring",
    title: "Port Quay Wall Structural Monitoring",
    industry: "Ports & Marine",
    assetType: "Sheet pile quay wall",
    location: "Commercial container port",
    problem:
      "A 1960s sheet pile quay wall showed signs of progressive deformation under increased container crane loads. Port operations required 24/7 tilt and deflection monitoring to manage crane access and loading restrictions.",
    sensors: [
      "In-place inclinometers in anchor wall",
      "Tiltmeters on crane rail beams",
      "Strain gauges on tie rods",
      "Settlement markers on apron",
      "Vibrating wire piezometers in backfill",
    ],
    monitoringMethod: "Continuous monitoring with operational crane load correlation",
    software: "Marine structural monitoring platform with crane operator alerts",
    result:
      "Three deformation exceedances detected and responded to, avoiding a potential quay wall failure. Port operation continued with targeted load management during structural repair works.",
    highlight: "3 exceedances detected early; $18M quay failure avoided",
    tags: ["Port", "Marine", "Quay Wall", "Infrastructure"],
  },
  {
    id: "landslide-ews",
    slug: "landslide-early-warning-system",
    title: "Landslide Early Warning System — Mountain Highway",
    industry: "Environment & Geohazards",
    assetType: "Natural rock and soil slope",
    location: "Mountain highway corridor",
    problem:
      "A 3km section of mountain highway was exposed to progressive slope instability. Road closures for manual inspection were costing $280,000 per event. An automated early warning system was required.",
    sensors: [
      "GNSS displacement sensors (6 arrays)",
      "In-place inclinometers (8 boreholes)",
      "Piezometers (12 locations)",
      "Rain gauges and weather stations",
      "Vibration sensors for rockfall detection",
    ],
    monitoringMethod: "Rainfall-correlated real-time monitoring with automated road closure triggers",
    software: "TestoGauge EWS platform with SMS/email/app notification",
    result:
      "Three high-risk events detected and highway closed automatically ahead of major ground movements, protecting road users. Manual inspection closures reduced by 94%.",
    highlight: "94% reduction in manual closures; 3 automatic closures prevented casualties",
    tags: ["Landslide", "Early Warning", "Environment", "Geohazard", "Highway"],
  },
  {
    id: "building-shm",
    slug: "heritage-building-structural-monitoring",
    title: "Heritage Building Structural Health Monitoring",
    industry: "Infrastructure",
    assetType: "19th-century masonry building",
    location: "City centre heritage precinct",
    problem:
      "A Grade I heritage building adjacent to a new underground car park excavation required monitoring to protect its foundations, masonry fabric, and satisfy statutory requirements for construction impact assessment.",
    sensors: [
      "Crack meters across existing masonry cracks (22 locations)",
      "Settlement markers on perimeter foundations",
      "Vibration sensors for construction blast/traffic impact",
      "Tiltmeters on facade columns",
      "Temperature/humidity for masonry moisture tracking",
    ],
    monitoringMethod: "Real-time crack and settlement monitoring with heritage authority reporting",
    software: "TestoGauge building SHM platform with heritage authority portal",
    result:
      "12 mm of differential settlement detected and arrested by underpinning works triggered by monitoring data. Heritage fabric preserved with zero new cracking beyond pre-construction baseline.",
    highlight: "Zero new damage to heritage fabric; statutory compliance achieved",
    tags: ["Building", "Heritage", "Infrastructure", "Construction Monitoring"],
  },
  {
    id: "dam-monitoring",
    slug: "earth-dam-safety-monitoring",
    title: "Earthfill Dam Safety Monitoring",
    industry: "Infrastructure",
    assetType: "Zoned earthfill dam",
    location: "Regional water supply",
    problem:
      "A 1970s water supply dam required a modern monitoring system to replace manual gauge reading with automated acquisition, meeting state dam safety regulator requirements and providing the dam owner with real-time seepage, settlement, and pore pressure data.",
    sensors: [
      "Vibrating wire piezometers (24 locations)",
      "Weir flow meters for seepage measurement",
      "Settlement monitoring points (11 sections)",
      "Automated water level gauges",
      "Rain gauges and reservoir level sensors",
    ],
    monitoringMethod: "Automated continuous monitoring with regulator-compliant reporting",
    software: "TestoGauge dam safety platform with regulator reporting module",
    result:
      "Seepage anomaly detected at the right abutment during a high-reservoir event. Regulator notified within 30 minutes via automated alert. Targeted grouting campaign resolved the issue without dam drawdown.",
    highlight: "Seepage anomaly detected in 30 min; dam drawdown avoided",
    tags: ["Dam", "Infrastructure", "Dam Safety", "Geotechnical"],
  },
  {
    id: "deep-foundation-testing",
    slug: "pile-load-test-program",
    title: "High-Capacity Pile Load Test Program",
    industry: "Infrastructure",
    assetType: "Bored piles",
    location: "Major urban development",
    problem:
      "A tower development required verification of high-capacity bored pile performance prior to main construction. Static and dynamic load testing was required to confirm design assumptions in variable geology.",
    sensors: [
      "Strain gauges (vibrating wire, 4 levels per pile)",
      "Tell-tale rods for pile toe movement",
      "LVDT settlement transducers",
      "Load cells at pile head",
      "Pile Driving Analyser (PDA) sensors",
    ],
    monitoringMethod: "Static maintained load test with continuous instrumentation",
    software: "CAPWAP analysis, TESTOGAUGE load-settlement reporting",
    result:
      "All 6 test piles met or exceeded design capacity. Instrumentation identified load transfer distribution, enabling optimisation of the production pile programme—reducing pile length by 12% and saving $340,000.",
    highlight: "Pile lengths optimised; $340,000 saved on production piling",
    tags: ["Pile Testing", "Infrastructure", "Deep Foundations", "Geotechnical"],
  },
  {
    id: "pipeline-slope-monitoring",
    slug: "pipeline-slope-stability-monitoring",
    title: "Pipeline Slope Stability Monitoring",
    industry: "Oil & Gas",
    assetType: "High-pressure gas pipeline",
    location: "Mountainous terrain",
    problem:
      "A high-pressure gas pipeline traversing a seismically active mountain zone required real-time slope stability monitoring at 14 identified high-risk crossings to detect ground movement before pipe strain exceeded design limits.",
    sensors: [
      "In-place inclinometers at each crossing",
      "GNSS surface displacement sensors",
      "Extensometers across tension cracks",
      "Piezometers in slope boreholes",
      "Rain gauges and soil moisture sensors",
    ],
    monitoringMethod: "Real-time slope deformation monitoring with automatic pipeline operator alerts",
    software: "TestoGauge pipeline integrity platform with operator SCADA integration",
    result:
      "Two accelerating slope movements detected during heavy rainfall. Pipeline operator notified within 5 minutes; isolation valves closed remotely. Post-event inspection confirmed potential pipe failure was averted.",
    highlight: "2 pipeline failures averted; valves closed within 5 minutes of detection",
    tags: ["Pipeline", "Oil & Gas", "Slope Stability", "Early Warning"],
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug);
}

export function getCaseStudiesByTags(tags: string[]): CaseStudy[] {
  return CASE_STUDIES.filter((cs) => tags.some((t) => cs.tags.includes(t)));
}
