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
    id: "restaurants",
    slug: "restaurants",
    name: "Restaurants & Food Service",
    shortName: "Food Service",
    tagline: "Temperature monitoring for commercial kitchens and food storage",
    description:
      "Restaurants and food service businesses depend on consistent refrigeration and food storage temperatures. EnviroWatch provides continuous monitoring across walk-in fridges, freezers, prep areas, and dry storage — with instant alerts when conditions fall outside safe ranges.",
    icon: "🍽️",
    problem:
      "A single fridge failure overnight can mean thousands of dollars in spoiled stock. Most businesses find out too late — after the damage is done — because there is no automated monitoring in place.",
    challenges: [
      "Walk-in fridges and freezers failing outside staffed hours",
      "Temperature drift that develops slowly and is missed during busy service",
      "Health code compliance requiring temperature documentation",
      "Multiple storage units across front and back of house",
    ],
    sensors: [
      "EnviroSense Monitor (ambient temperature & humidity)",
      "TempProbe WP (direct contact and immersion)",
      "ConnectHub Gateway (multi-unit locations)",
    ],
    connectivity: ["WiFi 2.4GHz", "MQTT", "Cloud sync"],
    software: [
      "Real-time temperature dashboard",
      "High and low temperature alerts",
      "Daily food safety temperature logs",
      "HACCP-aligned compliance reports",
    ],
    subIndustries: [
      {
        id: "restaurants",
        name: "Full-Service Restaurants",
        description:
          "Walk-in fridge, walk-in freezer, prep area, and dry storage monitoring with overnight and weekend alerting.",
      },
      {
        id: "quick-service",
        name: "Quick Service & Fast Food",
        description:
          "Compact monitoring for reach-in fridges, freezers, and holding equipment in high-turnover kitchens.",
      },
      {
        id: "catering",
        name: "Catering & Food Production",
        description:
          "Large-volume food production and cold storage monitoring for catering facilities.",
      },
      {
        id: "cafes",
        name: "Cafes & Bakeries",
        description:
          "Display fridge, ingredient storage, and ambient humidity monitoring for baked goods and perishables.",
      },
    ],
    projects: ["restaurant-cold-monitoring", "kitchen-temperature-compliance"],
    color: "#f97316",
  },
  {
    id: "cold-storage",
    slug: "cold-storage",
    name: "Cold Storage & Grocery",
    shortName: "Cold Storage",
    tagline: "Continuous cold chain monitoring for retail food and grocery",
    description:
      "Grocery stores and cold storage businesses depend on uninterrupted refrigeration across dozens of display cases and back-of-house units. EnviroWatch monitors every unit continuously and alerts staff the moment a temperature exceedance is detected.",
    icon: "🧊",
    problem:
      "In a grocery store, a failing display case can ruin hundreds of products before anyone notices. Product loss from undetected refrigeration failures is one of the most preventable costs in food retail.",
    challenges: [
      "Many display cases and cold storage units across a large floor plan",
      "Overnight and weekend periods when staff are not present",
      "Compressor failures that cause gradual temperature rise",
      "HACCP documentation requirements for food safety compliance",
    ],
    sensors: [
      "EnviroSense Monitor",
      "TempProbe WP (inside display cases)",
      "ConnectHub Gateway (multi-zone)",
    ],
    connectivity: ["WiFi", "MQTT", "Cloud"],
    software: [
      "Multi-unit live temperature overview",
      "Critical and warning temperature alerts",
      "Automated compliance reports",
      "Device health and online/offline status",
    ],
    subIndustries: [
      {
        id: "grocery",
        name: "Grocery Stores",
        description:
          "Full store monitoring covering all display cases, meat and dairy cabinets, and back-of-house cold rooms.",
      },
      {
        id: "cold-rooms",
        name: "Commercial Cold Rooms",
        description:
          "Walk-in coolers and freezer rooms with multi-probe coverage for even temperature distribution.",
      },
      {
        id: "food-distribution",
        name: "Food Distribution & 3PL",
        description:
          "Warehouse cold storage and refrigerated dock monitoring for food distribution operations.",
      },
    ],
    projects: ["grocery-cold-chain", "cold-room-monitoring"],
    color: "#06b6d4",
  },
  {
    id: "pharmacies",
    slug: "pharmacies",
    name: "Pharmacies & Clinics",
    shortName: "Pharmacies",
    tagline: "Regulatory-compliant medication and vaccine storage monitoring",
    description:
      "Pharmacies and healthcare clinics must maintain strict temperature control for medications and vaccines. EnviroWatch provides continuous monitoring with tamper-evident digital logs and automated reports designed for regulatory audits.",
    icon: "💊",
    problem:
      "Medications and vaccines stored outside their required temperature range can be rendered ineffective or unsafe. Regulatory bodies require continuous monitoring records — manual temperature logs are no longer sufficient for compliance.",
    challenges: [
      "Strict temperature range requirements for different medication classes",
      "Regulatory requirement for continuous monitoring records",
      "Unattended periods outside clinic or pharmacy hours",
      "Multiple fridges for different medication types",
    ],
    sensors: [
      "EnviroSense Monitor",
      "TempProbe WP (internal fridge probes)",
    ],
    connectivity: ["WiFi", "MQTT"],
    software: [
      "Continuous temperature and humidity logging",
      "Critical alert escalation for out-of-range events",
      "Tamper-evident time-stamped digital records",
      "Regulatory-ready daily and weekly reports",
    ],
    subIndustries: [
      {
        id: "pharmacies",
        name: "Retail Pharmacies",
        description:
          "Medication fridge and controlled substance storage monitoring with automated compliance logs.",
      },
      {
        id: "clinics",
        name: "Medical Clinics",
        description:
          "Vaccine cold chain monitoring and medication storage for GP and specialist clinics.",
      },
      {
        id: "veterinary",
        name: "Veterinary Clinics",
        description:
          "Pharmaceutical refrigeration monitoring for veterinary medication and vaccine storage.",
      },
    ],
    projects: ["pharmacy-compliance-monitoring", "vaccine-cold-chain"],
    color: "#8b5cf6",
  },
  {
    id: "warehouses",
    slug: "warehouses",
    name: "Warehouses & Distribution",
    shortName: "Warehouses",
    tagline: "Zone-based environmental monitoring for large commercial facilities",
    description:
      "Warehouses storing temperature-sensitive goods — food, chemicals, electronics, pharmaceuticals — need zone-level environmental visibility. EnviroWatch provides multi-zone monitoring with a single dashboard view across the entire facility.",
    icon: "🏭",
    problem:
      "A single warehouse zone falling outside specification can damage an entire pallet of goods. Large facilities are difficult to monitor manually, and problems are often discovered during picking rather than when they occur.",
    challenges: [
      "Large floor plans requiring zone-by-zone monitoring",
      "Temperature and humidity compliance for stored goods",
      "Overnight periods with minimal staffing",
      "Multi-location portfolio management",
    ],
    sensors: [
      "EnviroSense Monitor",
      "TempProbe WP",
      "ConnectHub Gateway (multi-zone hubs)",
    ],
    connectivity: ["WiFi", "MQTT"],
    software: [
      "Zone-by-zone temperature and humidity dashboard",
      "Out-of-spec alerts with zone identification",
      "Device health monitoring",
      "Multi-location management",
    ],
    subIndustries: [
      {
        id: "food-warehouses",
        name: "Food Warehouses",
        description:
          "Temperature-controlled storage for dry goods, refrigerated products, and frozen food.",
      },
      {
        id: "pharmaceutical-warehouses",
        name: "Pharmaceutical Warehouses",
        description:
          "GDP-aligned temperature monitoring for pharmaceutical product storage and distribution.",
      },
      {
        id: "general-warehouses",
        name: "General & 3PL Warehouses",
        description:
          "Multi-tenant and third-party logistics facilities with per-zone monitoring and reporting.",
      },
    ],
    projects: ["warehouse-zone-monitoring", "multi-location-logistics"],
    color: "#f59e0b",
  },
  {
    id: "server-rooms",
    slug: "server-rooms",
    name: "Server Rooms & Data Centers",
    shortName: "Server Rooms",
    tagline: "Protect IT infrastructure with real-time heat and humidity monitoring",
    description:
      "Server room overheating is the leading cause of preventable hardware failure. EnviroWatch monitors temperature and humidity at rack level and room level, alerting IT staff before thermal damage occurs.",
    icon: "🖥️",
    problem:
      "Server hardware is expensive to replace and downtime is costly. Most server room failures involving heat could have been prevented if someone had been alerted to the rising temperature before it reached a critical level.",
    challenges: [
      "HVAC failure causing rapid temperature rise",
      "Hot spots at individual racks not visible from room averages",
      "Humidity that causes condensation or static damage",
      "After-hours hardware failure with no on-site staff",
    ],
    sensors: [
      "EnviroSense Monitor (rack-level and room-level)",
      "TempProbe WP (inside rack units)",
    ],
    connectivity: ["WiFi", "MQTT"],
    software: [
      "Rack-level and room-level temperature monitoring",
      "Humidity monitoring for condensation prevention",
      "Critical heat alerts with immediate notification",
      "Historical temperature trends for capacity planning",
    ],
    subIndustries: [
      {
        id: "server-rooms",
        name: "Corporate Server Rooms",
        description:
          "Office server room monitoring for SMEs and mid-market businesses with on-premise infrastructure.",
      },
      {
        id: "data-centers",
        name: "Small Data Centers",
        description:
          "Colocation and edge data center monitoring with per-rack and per-zone visibility.",
      },
      {
        id: "network-closets",
        name: "Network Closets",
        description:
          "Temperature and humidity monitoring for network equipment rooms and telco closets.",
      },
    ],
    projects: ["server-room-heat-monitoring", "data-center-environmental"],
    color: "#2563eb",
  },
  {
    id: "greenhouses",
    slug: "greenhouses",
    name: "Greenhouses & Horticulture",
    shortName: "Greenhouses",
    tagline: "Climate monitoring for greenhouse zones and controlled growing environments",
    description:
      "Optimal plant growth requires precise temperature and humidity control. EnviroWatch provides zone-based monitoring across greenhouse sections with soil temperature probes, helping growers protect crops and optimize growing conditions.",
    icon: "🌱",
    problem:
      "A temperature drop or humidity spike in a greenhouse zone can damage crops worth thousands of dollars. Manual monitoring requires constant physical checks and misses overnight and weekend events.",
    challenges: [
      "Temperature and humidity variation across greenhouse zones",
      "Night-time temperature drops that damage sensitive crops",
      "Humidity management to prevent mold and disease",
      "Soil temperature for root zone management",
    ],
    sensors: [
      "EnviroSense Monitor (ambient air)",
      "TempProbe WP (soil temperature)",
      "ConnectHub Gateway (multi-zone)",
    ],
    connectivity: ["WiFi", "MQTT"],
    software: [
      "Zone-based climate monitoring",
      "Temperature and humidity trend analysis",
      "Overnight and weekend alert coverage",
      "Historical data for growing condition optimization",
    ],
    subIndustries: [
      {
        id: "commercial-greenhouses",
        name: "Commercial Greenhouses",
        description:
          "Large-scale greenhouse monitoring with zone-by-zone environmental visibility.",
      },
      {
        id: "vertical-farms",
        name: "Vertical Farms",
        description:
          "Level-by-level temperature and humidity monitoring for indoor vertical farming operations.",
      },
      {
        id: "nurseries",
        name: "Plant Nurseries",
        description:
          "Propagation area and storage temperature monitoring for plant nurseries.",
      },
    ],
    projects: ["greenhouse-climate-monitoring", "vertical-farm-environmental"],
    color: "#22c55e",
  },
  {
    id: "commercial-buildings",
    slug: "commercial-buildings",
    name: "Commercial Buildings",
    shortName: "Commercial",
    tagline: "Building environment monitoring for offices, hotels, and commercial properties",
    description:
      "Commercial building managers need visibility into environmental conditions across floors, plant rooms, and mechanical spaces. EnviroWatch provides a simple, scalable platform for monitoring building environments without complex BMS integration.",
    icon: "🏢",
    problem:
      "Building HVAC failures, water ingress, and uncontrolled humidity are expensive to remediate after the fact. Early detection through continuous monitoring prevents damage before it becomes a major repair.",
    challenges: [
      "Large buildings with many rooms, floors, and mechanical spaces",
      "HVAC failure detection before occupant complaints",
      "Humidity monitoring in basements and plant rooms",
      "Multi-building portfolio management",
    ],
    sensors: [
      "EnviroSense Monitor",
      "ConnectHub Gateway (multi-floor)",
    ],
    connectivity: ["WiFi", "MQTT"],
    software: [
      "Floor-by-floor and room-by-room environmental overview",
      "HVAC performance monitoring",
      "Humidity alerts for mold prevention",
      "Multi-property management dashboard",
    ],
    subIndustries: [
      {
        id: "offices",
        name: "Office Buildings",
        description:
          "Floor-level temperature and humidity monitoring with HVAC performance visibility.",
      },
      {
        id: "hotels",
        name: "Hotels & Hospitality",
        description:
          "Back-of-house and mechanical room monitoring for hotels and accommodation facilities.",
      },
      {
        id: "retail",
        name: "Retail Spaces",
        description:
          "Retail store temperature monitoring for perishable display and customer comfort.",
      },
    ],
    projects: ["commercial-building-hvac", "multi-property-monitoring"],
    color: "#64748b",
  },
  {
    id: "food-production",
    slug: "food-production",
    name: "Food Processing & Production",
    shortName: "Food Production",
    tagline: "Production environment and cold chain monitoring for food manufacturers",
    description:
      "Food processing facilities must maintain strict environmental controls across production areas, ingredient storage, and finished goods warehouses. EnviroWatch provides continuous monitoring with the compliance documentation that food manufacturing requires.",
    icon: "🥩",
    problem:
      "Temperature exceedances in food production environments can trigger product recalls, regulatory action, and significant financial loss. Real-time monitoring with automated logging is the foundation of a defensible food safety program.",
    challenges: [
      "Multiple production zones with different temperature requirements",
      "Ingredient and finished goods cold storage compliance",
      "HACCP and food safety management system requirements",
      "Cleaning cycles that affect monitoring continuity",
    ],
    sensors: [
      "EnviroSense Monitor",
      "TempProbe WP (contact measurement)",
      "ConnectHub Gateway",
    ],
    connectivity: ["WiFi", "MQTT"],
    software: [
      "Production zone environmental monitoring",
      "HACCP-aligned temperature logging",
      "Automated compliance reports",
      "Alert escalation for critical temperature events",
    ],
    subIndustries: [
      {
        id: "meat-processing",
        name: "Meat & Seafood Processing",
        description:
          "Production floor, chill room, and blast freezer monitoring for meat and seafood processors.",
      },
      {
        id: "bakery",
        name: "Bakeries & Confectionery",
        description:
          "Ingredient storage, production area, and finished goods cold storage monitoring.",
      },
      {
        id: "beverage",
        name: "Beverage Production",
        description:
          "Fermentation, cold storage, and distribution temperature monitoring for beverage manufacturers.",
      },
    ],
    projects: ["food-production-haccp", "cold-chain-compliance"],
    color: "#dc2626",
  },
];

export function getIndustryBySlug(slug: string): Industry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}
