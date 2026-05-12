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
  name: "ENVIROWATCH",
  tagline: "Real-Time Environmental Monitoring for Commercial Spaces",
  description:
    "Monitor temperature, humidity, and environmental conditions across your locations to prevent product loss, reduce risk, and stay informed.",
  email: "contact@envirowatch.io",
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

/** Resource and company links (footer → /resources). */
export const FOOTER_INDUSTRY_LINKS: NavItem[] = [
  { href: "/resources", label: "Resources" },
  { href: "/docs", label: "Documentation" },
];

/** Product & company links (footer). */
export const FOOTER_RESOURCE_LINKS: NavItem[] = [
  { href: "/docs", label: "Documentation" },
  { href: "/case-studies", label: "Case studies" },
  { href: "/careers", label: "Careers" },
  { href: "/changelog", label: "Changelog" },
];

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategoryId, string> = {
  environmental: "Environmental sensors",
  hardware: "Hardware & devices",
  connectivity: "Connectivity & gateways",
  software: "Software & platform",
  accessories: "Accessories & probes",
};

export const PRODUCT_CATEGORY_ORDER: readonly ProductCategoryId[] = [
  "environmental",
  "hardware",
  "connectivity",
  "software",
  "accessories",
] as const;

export const PRODUCTS: Product[] = [
  {
    id: "envirosense",
    name: "EnviroSense Monitor",
    shortDescription:
      "All-in-one temperature, humidity, and pressure sensor for indoor commercial environments.",
    description:
      "The EnviroSense Monitor measures temperature, humidity, and barometric pressure in a compact, wall-mountable unit. Designed for restaurants, pharmacies, cold rooms, server rooms, and warehouses.",
    applications:
      "Restaurants, grocery stores, pharmacies, cold storage rooms, server rooms, warehouses, greenhouses, and commercial buildings.",
    capability:
      "Continuous real-time environmental readings with onboard WiFi and instant dashboard reporting.",
    icon: "gauge",
    categories: ["environmental", "hardware"],
    accuracy: "±0.3°C temperature, ±2% RH humidity",
    ipRating: "IP54",
    connectivity: ["WiFi 2.4GHz", "MQTT", "REST API"],
    specifications: [
      { label: "Temperature range", value: "-40°C to +85°C" },
      { label: "Temperature accuracy", value: "±0.3°C" },
      { label: "Humidity range", value: "0–100% RH" },
      { label: "Humidity accuracy", value: "±2% RH" },
      { label: "Pressure range", value: "300–1100 hPa" },
      { label: "Connectivity", value: "WiFi 2.4GHz / MQTT / REST" },
      { label: "Power", value: "USB-C or 5V adapter" },
      { label: "IP rating", value: "IP54 splash-resistant" },
    ],
    highlights: [
      "Measures temperature, humidity, and atmospheric pressure in one compact device",
      "±0.3°C accuracy for reliable cold chain and environment compliance monitoring",
      "WiFi-connected — no hubs or gateways required for most deployments",
      "IP54 rated for kitchen, cold room, and commercial environments",
      "Plug-and-play setup — online and reporting within minutes",
    ],
    platformIntegration:
      "EnviroSense devices register automatically in EnviroWatch as environmental monitor channels. Temperature, humidity, and pressure readings appear in live charts, trigger configurable alerts, and feed into daily and weekly reports.",
    datasheetHref: "/contact?topic=datasheet&product=envirosense",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "How does the EnviroSense connect to the dashboard?",
        a: "The device connects over WiFi and sends readings to the EnviroWatch platform via MQTT. No additional gateway is required for standard WiFi-enabled locations.",
      },
      {
        q: "Can I set temperature alerts?",
        a: "Yes. You can configure warning and critical thresholds for temperature, humidity, and pressure. Alerts are delivered by email, SMS, or in-app notification.",
      },
      {
        q: "Is it suitable for walk-in freezers?",
        a: "The EnviroSense operates down to -40°C. For probe-based monitoring inside freezer coils or submerged environments, we recommend pairing with the TempProbe WP.",
      },
    ],
  },
  {
    id: "tempprobe-wp",
    name: "TempProbe WP",
    shortDescription:
      "Waterproof temperature probe for immersive, contact, or cold chain monitoring.",
    description:
      "The TempProbe WP is a stainless-steel waterproof temperature probe designed for direct contact with liquids, food surfaces, soil, or submerged environments. Compatible with EnviroSense and ConnectHub devices.",
    applications:
      "Freezer and cold room air probes, liquid temperature monitoring, food surface contact, refrigerator coil monitoring, greenhouse soil temperature.",
    capability:
      "Accurate contact or immersive temperature readings in environments where standard sensors cannot be directly exposed.",
    icon: "droplets",
    categories: ["environmental", "accessories"],
    accuracy: "±0.5°C",
    ipRating: "IP68",
    connectivity: ["1-Wire (DS18B20-compatible)", "3.5mm sensor port"],
    specifications: [
      { label: "Temperature range", value: "-55°C to +125°C" },
      { label: "Accuracy", value: "±0.5°C" },
      { label: "Probe material", value: "Stainless steel 316L" },
      { label: "Cable length", value: "1m, 3m, 5m options" },
      { label: "IP rating", value: "IP68 fully waterproof" },
      { label: "Protocol", value: "1-Wire / DS18B20-compatible" },
      { label: "Connector", value: "3.5mm sensor jack" },
    ],
    highlights: [
      "IP68 fully waterproof and food-safe stainless steel construction",
      "±0.5°C accuracy from -55°C to +125°C — covers deep freeze to hot-hold",
      "Plug directly into EnviroSense or ConnectHub sensor ports",
      "Available in 1m, 3m, and 5m cable lengths",
      "Suitable for liquid, air, surface, and soil contact measurements",
    ],
    platformIntegration:
      "TempProbe WP readings appear as a secondary temperature channel on the connected EnviroSense or ConnectHub device in the EnviroWatch dashboard, with independent alert thresholds.",
    datasheetHref: "/contact?topic=datasheet&product=tempprobe-wp",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Can the probe be submerged in liquids?",
        a: "Yes. The IP68-rated stainless steel probe can be fully submerged in water, cleaning solutions, and food-safe liquids.",
      },
      {
        q: "Is it compatible with the EnviroSense Monitor?",
        a: "Yes. The TempProbe WP connects to the sensor port on the EnviroSense Monitor and ConnectHub gateway.",
      },
    ],
  },
  {
    id: "connecthub",
    name: "ConnectHub Gateway",
    shortDescription:
      "WiFi and multi-sensor gateway for connecting multiple devices across a single location.",
    description:
      "The ConnectHub is a compact IoT gateway that connects up to 8 sensor inputs and transmits data over WiFi to the EnviroWatch platform. Ideal for locations with multiple monitoring points or where a dedicated connection point is needed.",
    applications:
      "Large cold rooms, multi-zone warehouses, server rooms with multiple racks, greenhouse zones, pharmacy cold storage with multiple units.",
    capability:
      "Aggregates up to 8 sensor channels into a single WiFi-connected device, reducing installation complexity and cost.",
    icon: "wifi",
    categories: ["connectivity", "hardware"],
    connectivity: ["WiFi 2.4GHz", "MQTT", "REST API", "1-Wire bus"],
    specifications: [
      { label: "Sensor inputs", value: "Up to 8 sensor ports (1-Wire bus)" },
      { label: "Connectivity", value: "WiFi 2.4GHz / MQTT" },
      { label: "Power", value: "USB-C 5V or 12V DC" },
      { label: "Onboard storage", value: "Local buffer — 72 hours offline storage" },
      { label: "Enclosure", value: "IP44 rated, wall-mountable" },
      { label: "Operating temp", value: "-20°C to +60°C" },
      { label: "Status LEDs", value: "Power, WiFi, sensor activity" },
    ],
    highlights: [
      "Connects up to 8 TempProbe WP or compatible sensor inputs",
      "72-hour offline data buffer — no readings lost during WiFi outages",
      "Single device covers a large cold room, warehouse zone, or server rack area",
      "Easy wall-mount installation with compact form factor",
      "Status LEDs provide instant on-device health feedback",
    ],
    platformIntegration:
      "ConnectHub registers in EnviroWatch as a gateway device with one channel per connected sensor. All connected probes appear as individual device channels with independent charts, thresholds, and alerts.",
    datasheetHref: "/contact?topic=datasheet&product=connecthub",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "How many sensors can one ConnectHub support?",
        a: "Up to 8 TempProbe WP or 1-Wire compatible sensors can be connected to a single ConnectHub via the sensor bus.",
      },
      {
        q: "What happens if the WiFi goes down?",
        a: "The ConnectHub stores up to 72 hours of readings locally and syncs automatically when connectivity is restored. No readings are lost.",
      },
    ],
  },
  {
    id: "envirowatch-platform",
    name: "EnviroWatch Platform",
    shortDescription:
      "Cloud dashboard for real-time monitoring, alerts, reports, and multi-location management.",
    description:
      "The EnviroWatch Platform is the cloud software layer that ties all devices together. Monitor every location and device in one place, configure alerts, view historical trends, and generate reports — from any device, anywhere.",
    applications:
      "Any business using EnviroSense or ConnectHub devices. Supports single-location and multi-location monitoring programs.",
    capability:
      "Central visibility across all locations and devices, with configurable alerts and automated reporting.",
    icon: "monitor",
    categories: ["software"],
    connectivity: ["Web browser", "iOS", "Android", "REST API", "Webhooks"],
    specifications: [
      { label: "Access", value: "Web, iOS, Android" },
      { label: "Data retention", value: "Up to 2 years (plan-dependent)" },
      { label: "Alert channels", value: "Email, SMS, in-app, webhook" },
      { label: "Reports", value: "Daily, weekly, monthly — PDF and CSV" },
      { label: "Multi-location", value: "Unlimited locations (plan-dependent)" },
      { label: "User roles", value: "Admin, Manager, Viewer" },
      { label: "API access", value: "REST API with API key authentication" },
    ],
    highlights: [
      "Live dashboard with temperature, humidity, and device status across all locations",
      "Configurable alert thresholds with email, SMS, and webhook notifications",
      "Daily and weekly automated reports with CSV and PDF export",
      "Multi-location and multi-user support with role-based access",
      "Historical trend charts and anomaly detection",
    ],
    platformIntegration:
      "The EnviroWatch Platform is the central hub — all EnviroSense and ConnectHub devices report here. No additional integration required.",
    datasheetHref: "/contact?topic=demo",
    datasheetLabel: "Request a demo",
    faqs: [
      {
        q: "Is the platform included with device purchase?",
        a: "Platform access is included with every monitoring kit. Paid plans unlock additional locations, devices, historical data retention, and advanced reporting.",
      },
      {
        q: "Can I monitor multiple locations from one account?",
        a: "Yes. The Professional and Enterprise plans support unlimited locations, each with their own devices, alerts, and reports.",
      },
      {
        q: "Does EnviroWatch offer an API?",
        a: "Yes. A REST API is available on Professional and Enterprise plans for integrating EnviroWatch data into your own systems or BI tools.",
      },
    ],
  },
  {
    id: "freezeguard",
    name: "FreezeGuard Sensor",
    shortDescription:
      "Low-temperature specialist sensor rated to −40°C for deep-freeze and blast-chiller monitoring.",
    description:
      "The FreezeGuard Sensor is built for the harshest cold environments — blast chillers, deep-freeze vaults, and walk-in freezers operating below −20°C. Unlike general-purpose sensors, it maintains calibration accuracy throughout its full rated range.",
    applications:
      "Commercial blast chillers, deep-freeze storage vaults, ice cream display cases, cryogenic adjacent environments, and walk-in freezers requiring low-range accuracy.",
    capability:
      "Accurate deep-freeze temperature monitoring down to −40°C with no recalibration required at the extremes of its range.",
    icon: "thermometer",
    categories: ["environmental", "hardware"],
    accuracy: "±0.4°C from −40°C to +20°C",
    ipRating: "IP55",
    connectivity: ["WiFi 2.4GHz", "MQTT"],
    standards: ["HACCP", "NSF/ANSI 7"],
    specifications: [
      { label: "Temperature range", value: "−40°C to +60°C" },
      { label: "Accuracy", value: "±0.4°C" },
      { label: "Humidity range", value: "0–100% RH (non-condensing)" },
      { label: "Connectivity", value: "WiFi 2.4GHz / MQTT" },
      { label: "Power", value: "USB-C or 5V adapter" },
      { label: "IP rating", value: "IP55 splash and dust resistant" },
      { label: "Operating range", value: "−40°C to +60°C" },
      { label: "Enclosure", value: "ABS with stainless trim — food-environment safe" },
    ],
    highlights: [
      "Rated to −40°C — purpose-built for deep-freeze and blast-chill environments",
      "±0.4°C accuracy maintained across the full temperature range",
      "IP55 enclosure withstands condensation during defrost cycles",
      "WiFi-connected — no gateway or hub required",
      "Automatic reconnect after power cycling or defrost interruptions",
    ],
    platformIntegration:
      "FreezeGuard registers in EnviroWatch as a temperature-only channel. Alert thresholds, defrost-cycle exclusion windows, and compliance log export are all configured from the standard dashboard.",
    datasheetHref: "/contact?topic=datasheet&product=freezeguard",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Does the sensor stay accurate through a defrost cycle?",
        a: "Yes. The FreezeGuard is calibrated across its full range including the temperature swings that occur during automatic defrost cycles. You can also configure defrost-window exclusions in the platform.",
      },
      {
        q: "Can it be used inside a blast chiller?",
        a: "Yes. The IP55 enclosure and −40°C minimum rating make it suitable for blast-chiller environments, including the rapid cool-down phase.",
      },
    ],
  },
  {
    id: "airquality-node",
    name: "AirQuality Node",
    shortDescription:
      "Compact CO₂, VOC, PM2.5, temperature, and humidity sensor for indoor air quality monitoring.",
    description:
      "The AirQuality Node monitors five environmental parameters in a single compact unit — CO₂ concentration, volatile organic compounds, fine particulate matter (PM2.5), temperature, and humidity. Designed for offices, labs, food production areas, and any environment where indoor air quality affects health or product integrity.",
    applications:
      "Office buildings, clean rooms, food production floors, school classrooms, healthcare waiting rooms, server rooms, and indoor farms.",
    capability:
      "Multi-parameter air quality monitoring in a single device, with CO₂ trending, VOC index, and particulate counts reported to the dashboard in real time.",
    icon: "wind",
    categories: ["environmental", "hardware"],
    accuracy: "±50 ppm CO₂, ±5% RH humidity, ±0.5°C temperature",
    connectivity: ["WiFi 2.4GHz", "MQTT", "REST API"],
    ipRating: "IP40",
    specifications: [
      { label: "CO₂ range", value: "400–5000 ppm (NDIR sensor)" },
      { label: "CO₂ accuracy", value: "±50 ppm ±3% of reading" },
      { label: "VOC index", value: "1–500 (Sensirion algorithm)" },
      { label: "PM2.5 range", value: "0–1000 µg/m³" },
      { label: "Temperature range", value: "−10°C to +60°C" },
      { label: "Temperature accuracy", value: "±0.5°C" },
      { label: "Humidity range", value: "0–100% RH" },
      { label: "Humidity accuracy", value: "±5% RH" },
      { label: "Connectivity", value: "WiFi 2.4GHz / MQTT / REST" },
      { label: "Power", value: "USB-C" },
    ],
    highlights: [
      "Five parameters in one device — CO₂, VOC, PM2.5, temperature, and humidity",
      "NDIR CO₂ sensor for accurate ppm readings (not estimated from VOC proxy)",
      "Live air quality score visible on device LED indicator",
      "WiFi-native — registers in EnviroWatch with no gateway",
      "Trend charts show ventilation effectiveness over time",
    ],
    platformIntegration:
      "AirQuality Node appears in EnviroWatch as a multi-channel device. Each parameter (CO₂, VOC, PM2.5, temperature, humidity) has its own chart, configurable alert thresholds, and is included in scheduled reports.",
    datasheetHref: "/contact?topic=datasheet&product=airquality-node",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Is the CO₂ sensor a true NDIR sensor?",
        a: "Yes. The AirQuality Node uses a non-dispersive infrared (NDIR) CO₂ sensor — not a metal-oxide proxy estimate — for reliable and stable ppm readings.",
      },
      {
        q: "Can I use it in a food production environment?",
        a: "Yes. The IP40 enclosure is suitable for dry production areas. The sensor reports both temperature and CO₂, making it useful for fermentation, storage, and processing space monitoring.",
      },
    ],
  },
  {
    id: "connecthub-lte",
    name: "ConnectHub LTE",
    shortDescription:
      "LTE-M cellular gateway for locations without reliable WiFi — includes SIM card and onboard storage.",
    description:
      "The ConnectHub LTE brings ConnectHub reliability to sites where WiFi is absent, unstable, or not permitted on the monitoring network. Built-in LTE-M cellular connectivity with a pre-activated SIM provides a standalone data path, completely independent of site WiFi or ethernet.",
    applications:
      "Remote cold storage facilities, shipping containers, outdoor plant enclosures, retail sites with restrictive IT policies, and any location where site WiFi is unavailable.",
    capability:
      "Cellular-primary data transmission with local 72-hour buffer, so monitoring continues uninterrupted even if the cellular link drops temporarily.",
    icon: "signal",
    categories: ["connectivity", "hardware"],
    connectivity: ["LTE-M (Cat-M1)", "2G fallback", "1-Wire bus", "MQTT"],
    ipRating: "IP44",
    specifications: [
      { label: "Cellular bands", value: "LTE-M (Cat-M1) + 2G fallback" },
      { label: "SIM", value: "Pre-activated eSIM — included" },
      { label: "Sensor inputs", value: "Up to 8 sensor ports (1-Wire bus)" },
      { label: "Onboard storage", value: "72-hour local buffer" },
      { label: "Power", value: "12V DC or USB-C (5V)" },
      { label: "Enclosure", value: "IP44 wall-mountable" },
      { label: "Operating temp", value: "−20°C to +60°C" },
      { label: "Antenna", value: "Internal LTE antenna + external port" },
    ],
    highlights: [
      "LTE-M cellular connectivity — no site WiFi required",
      "Pre-activated SIM included — data plan covered in monitoring subscription",
      "72-hour offline buffer syncs automatically when connectivity is restored",
      "Connects up to 8 TempProbe WP or compatible sensors",
      "2G fallback ensures coverage in low-signal areas",
    ],
    platformIntegration:
      "ConnectHub LTE registers in EnviroWatch identically to the standard ConnectHub — same device management, alerts, and reporting. Cellular signal strength is reported as a device health metric.",
    datasheetHref: "/contact?topic=datasheet&product=connecthub-lte",
    datasheetLabel: "Request datasheet",
    faqs: [
      {
        q: "Is cellular data included in the monitoring plan?",
        a: "Yes. The data plan for ConnectHub LTE is bundled into your EnviroWatch monitoring subscription. There are no separate SIM or data charges.",
      },
      {
        q: "Can it connect sensors the same way as the standard ConnectHub?",
        a: "Yes. ConnectHub LTE supports the same 1-Wire sensor bus as the standard ConnectHub, accepting up to 8 TempProbe WP or compatible inputs.",
      },
    ],
  },
];

export const HOME_SOLUTIONS: HomeSolution[] = [
  {
    id: "restaurants",
    title: "Restaurants & Food Service",
    description:
      "Food safety depends on maintaining proper temperatures across fridges, freezers, prep areas, and storage. EnviroWatch gives kitchen managers real-time visibility before an issue becomes a health code violation.",
    bullets: [
      "Walk-in fridge and freezer temperature monitoring",
      "Instant alerts when temps exceed safe thresholds",
      "Compliance-ready temperature logs for health inspections",
    ],
  },
  {
    id: "cold-storage",
    title: "Cold Storage & Grocery",
    description:
      "Product loss from equipment failure is one of the most preventable costs in food retail. Continuous monitoring means you know the moment a unit fails — not hours later when the damage is done.",
    bullets: [
      "Multi-unit monitoring across display cases and back-of-house",
      "Overnight and weekend alerting when staff are off-site",
      "Automated reports for HACCP and food safety compliance",
    ],
  },
  {
    id: "pharmacies",
    title: "Pharmacies & Clinics",
    description:
      "Medication and vaccine storage requires strict temperature control. EnviroWatch provides the audit trail and real-time alerts that regulatory compliance demands.",
    bullets: [
      "Medication fridge and vaccine storage monitoring",
      "Continuous logging for regulatory compliance and audits",
      "Critical temperature alerts delivered immediately",
    ],
  },
  {
    id: "server-rooms",
    title: "Server Rooms & Data Centers",
    description:
      "Overheating is the primary cause of server failure. Monitor temperature and humidity across server racks and raise an alert before hardware damage occurs.",
    bullets: [
      "Rack-level temperature and humidity monitoring",
      "Alerts before hardware damage thresholds are reached",
      "Historical data for capacity planning and maintenance",
    ],
  },
  {
    id: "warehouses",
    title: "Warehouses & Distribution",
    description:
      "Whether storing food, chemicals, electronics, or pharmaceuticals — environmental control directly affects product integrity. Know when conditions drift outside specification.",
    bullets: [
      "Zone-based monitoring across large warehouse floor plans",
      "Humidity and temperature control for sensitive goods",
      "Multi-location management from a single dashboard",
    ],
  },
  {
    id: "greenhouses",
    title: "Greenhouses & Horticulture",
    description:
      "Plant growth depends on precise environmental control. Monitor temperature, humidity, and soil conditions across zones to protect crops and reduce waste.",
    bullets: [
      "Zone-based temperature and humidity monitoring",
      "Soil temperature probes for root zone control",
      "Historical trends to optimize growing conditions",
    ],
  },
];

export const TECH_PREVIEW_PILLARS: TechPillar[] = [
  {
    title: "Compact sensor hardware",
    description:
      "Small, WiFi-connected devices that install in minutes and report continuously without IT infrastructure.",
  },
  {
    title: "Real-time environmental sensing",
    description:
      "Temperature, humidity, and pressure measurements delivered to the cloud within seconds of each reading.",
  },
  {
    title: "Reliable data logging",
    description:
      "Time-stamped records with local offline buffering so no readings are lost during connectivity interruptions.",
  },
  {
    title: "Configurable alert engine",
    description:
      "Define warning and critical thresholds per device or location. Alerts go to email, SMS, or webhook immediately.",
  },
  {
    title: "Business-ready reporting",
    description:
      "Daily summaries, weekly environmental reports, and compliance-ready logs exportable to PDF and CSV.",
  },
];

export const TRUST_METRICS: TrustItem[] = [
  {
    title: "Prevent product loss",
    description:
      "Know the moment a fridge, freezer, or storage unit fails — before stock is damaged.",
  },
  {
    title: "Real-time monitoring",
    description:
      "Live temperature and humidity data from every location, on any device, 24/7.",
  },
  {
    title: "Stay compliant",
    description:
      "Continuous logs and automated reports make health and safety audits straightforward.",
  },
  {
    title: "Multi-location visibility",
    description:
      "Manage all your locations and devices from a single dashboard, with no IT overhead.",
  },
];

export const SOLUTIONS_PILLARS: SolutionsPillar[] = [
  {
    title: "Food Safety & Cold Chain",
    description:
      "Restaurants, grocery stores, and food businesses depend on consistent cold chain performance. EnviroWatch provides the continuous temperature logs and instant alerts that food safety requires.",
    points: [
      "HACCP-aligned temperature logging for compliance audits",
      "Walk-in fridge, freezer, and display case monitoring",
      "Automated daily and weekly food safety reports",
    ],
  },
  {
    title: "Pharmaceutical & Healthcare Compliance",
    description:
      "Medication and vaccine storage requires accurate, uninterrupted monitoring. EnviroWatch delivers the audit trail and real-time alerting that regulators expect.",
    points: [
      "Continuous pharmaceutical cold storage monitoring",
      "Tamper-evident digital logs for regulatory review",
      "Critical alerts with escalation to on-call staff",
    ],
  },
  {
    title: "Server Room & IT Infrastructure",
    description:
      "Hardware failure from overheating is preventable. Monitor temperature and humidity across server rooms and data closets to protect critical infrastructure.",
    points: [
      "Rack-level and room-level temperature monitoring",
      "Humidity tracking to prevent condensation and static buildup",
      "Alerts before hardware damage thresholds are reached",
    ],
  },
  {
    title: "Warehouse & Supply Chain",
    description:
      "Goods stored in improper conditions can be damaged, spoiled, or rendered non-compliant. EnviroWatch gives warehouse operators zone-by-zone visibility across large facilities.",
    points: [
      "Multi-zone warehouse temperature and humidity monitoring",
      "Automated alerts for out-of-spec conditions",
      "Multi-location portfolio management from one account",
    ],
  },
  {
    title: "Greenhouses & Controlled Environments",
    description:
      "Plant health depends on environmental precision. Monitor growing zones, soil temperatures, and humidity levels to optimize conditions and reduce crop loss.",
    points: [
      "Zone-based environmental monitoring across greenhouse sections",
      "Soil temperature probes for root zone management",
      "Historical trend analysis for growing condition optimization",
    ],
  },
];

export const TECH_ECOSYSTEM: TechEcosystemStep[] = [
  {
    title: "WiFi-connected sensor devices",
    description:
      "Compact monitors that measure temperature, humidity, and pressure — installed in minutes, no cabling or IT setup required.",
  },
  {
    title: "Secure cloud data ingestion",
    description:
      "Every reading is transmitted over encrypted WiFi to the EnviroWatch cloud within seconds, with local offline buffering as backup.",
  },
  {
    title: "Unified location dashboard",
    description:
      "One platform for all your locations — live readings, device status, and alert history in a clean, commercial interface.",
  },
  {
    title: "Threshold-based alerting",
    description:
      "Configurable warning and critical thresholds per device, with instant delivery via email, SMS, or webhook.",
  },
  {
    title: "Historical data and trends",
    description:
      "Searchable history with trend charts, anomaly detection, and time-range filtering for root cause analysis.",
  },
  {
    title: "Automated reporting",
    description:
      "Daily summaries and weekly environmental reports generated automatically and exportable to PDF or CSV.",
  },
  {
    title: "Scalable multi-location management",
    description:
      "Add new locations and devices without IT overhead. Manage a single site or a portfolio of commercial properties from one account.",
  },
];

export const ABOUT_PULL_QUOTE = {
  text: "Businesses lose thousands to equipment failures they never saw coming — because nobody was watching.",
  attribution: "The problem we built EnviroWatch to solve",
} as const;

export const ABOUT_VALUES: AboutValuePillar[] = [
  {
    title: "Simple by design",
    body: "Monitoring should not require an IT team or an engineering degree. We build hardware and software that non-technical staff can deploy, understand, and act on.",
  },
  {
    title: "Reliability you can count on",
    body: "An alert that arrives late is almost as bad as no alert at all. We engineer for consistent, timely data delivery — with offline buffering and redundant notification paths.",
  },
  {
    title: "Practical business value",
    body: "Every feature we build has a direct business outcome: prevented product loss, avoided fines, faster incident response, or time saved on compliance paperwork.",
  },
];

export const ABOUT_SECTIONS: AboutSection[] = [
  {
    eyebrow: "Chapter 01 — The problem",
    title: "It began with a fridge that failed overnight",
    paragraphs: [
      "A restaurant owner loses $2,000 of stock because a walk-in fridge failed at 2am and nobody noticed until morning prep. A pharmacy discovers a vaccine fridge has been running warm for 48 hours. A server room overheats on a holiday weekend.",
      "These are not rare events. They happen every day to businesses that have no real-time visibility into the environments their products and equipment depend on.",
      "EnviroWatch was built to close that gap — to give commercial businesses the same real-time environmental awareness that large enterprises have had for years, in a package that is affordable and simple enough for any business to deploy.",
    ],
  },
  {
    eyebrow: "Chapter 02 — What we build",
    title: "Hardware, software, and alerts — as one complete system",
    paragraphs: [
      "We build WiFi-connected temperature and humidity monitors, waterproof probes for contact environments, and the cloud platform that ties them together.",
      "The platform gives you live readings from every device, configurable alert thresholds, historical trend charts, and automated daily and weekly reports — all accessible from a web browser or mobile app.",
      "From a single location to a portfolio of commercial properties, EnviroWatch scales without requiring IT infrastructure or specialist setup.",
    ],
  },
  {
    eyebrow: "Chapter 03 — Who we serve",
    title: "The businesses that cannot afford to find out too late",
    paragraphs: [
      "Our customers are restaurants, grocery stores, pharmacies, clinics, warehouses, server rooms, greenhouses, and commercial buildings — any business where temperature, humidity, or equipment health directly affects product quality, compliance, or safety.",
      "They are typically not large enterprises with dedicated facilities teams. They are owner-operators and managers who need a monitoring system that works without constant attention, and alerts them the moment something goes wrong.",
    ],
  },
  {
    eyebrow: "Chapter 04 — Our approach",
    title: "Plug in, connect, and monitor — within minutes",
    paragraphs: [
      "We believe monitoring should be invisible when everything is fine and unmissable when something goes wrong.",
      "That means hardware that installs without tools, software that configures in a browser without training, and alerts that reach the right person immediately — whether they are on-site, at home, or on the other side of the world.",
    ],
  },
  {
    eyebrow: "Chapter 05 — Forward",
    title: "Protecting every commercial space, one location at a time",
    paragraphs: [
      "Product loss is preventable. Equipment failures are detectable before they become crises. Compliance paperwork does not have to be a burden.",
      "EnviroWatch is oriented toward making real-time environmental monitoring the standard for every commercial space — not just the ones that can afford enterprise infrastructure.",
    ],
  },
];

export const ABOUT_TEAM: AboutTeamMember[] = [
  {
    name: "Omid Kheirizadeh",
    role: "Co-founder & Engineering Director",
    bio: "Leads hardware engineering and firmware development, ensuring every device delivers accurate, reliable readings in commercial environments.",
    imageSrc: "/images/team/omid-kheirizadeh.png",
  },
  {
    name: "Ali Mirzaasgari",
    role: "Co-founder & CEO",
    bio: "Sets product direction and go-to-market strategy, focused on making real-time environmental monitoring accessible to every commercial business.",
    imageSrc: "/images/team/ali-mirzaasgari.png",
  },
  {
    name: "Matin Movahedi",
    role: "Co-founder & CTO",
    bio: "Drives platform architecture and data pipelines, building the cloud software that turns sensor readings into actionable business intelligence.",
    imageSrc: "/images/team/matin-movahedi.png",
  },
];

export const TAGLINES = [
  "Real-Time Environmental Monitoring for Commercial Spaces",
  "Monitor. Alert. Prevent.",
  "Know Before It Costs You",
  "Environmental Intelligence for Every Business",
] as const;
