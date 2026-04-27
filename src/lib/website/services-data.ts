export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  items?: string[];
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  services: Service[];
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "monitoring",
    name: "Monitoring & Data",
    description:
      "End-to-end monitoring programs—from sensor installation through continuous data acquisition, visualization, and reporting.",
    services: [
      {
        id: "monitoring-programs",
        name: "Monitoring Programs",
        category: "monitoring",
        description:
          "Bespoke short-term, medium-term, and long-term monitoring programs designed to your asset type, risk profile, and regulatory requirements.",
        icon: "📡",
        items: [
          "Short-term monitoring (construction phase)",
          "Real-time continuous monitoring",
          "Mid-term / periodic monitoring",
          "Long-term infrastructure surveillance",
          "Overall monitoring program management",
        ],
      },
      {
        id: "data-visualization",
        name: "Data Visualization & Collection",
        category: "monitoring",
        description:
          "Custom dashboards, automated data collection, and reporting workflows that turn sensor streams into engineering decisions.",
        icon: "📊",
        items: [
          "Live dashboard design and deployment",
          "Automated data quality control",
          "Threshold alert configuration",
          "Scheduled report generation",
          "CSV / XLSX data export",
        ],
      },
    ],
  },
  {
    id: "engineering",
    name: "Engineering Services",
    description:
      "Structural, geotechnical, and process engineering expertise to complement our monitoring technology.",
    services: [
      {
        id: "structural-engineering",
        name: "Structural Engineering",
        category: "engineering",
        description:
          "Structural analysis, load assessments, and SHM program design for bridges, buildings, dams, and industrial structures.",
        icon: "🏗️",
      },
      {
        id: "municipal-engineering",
        name: "Municipal Engineering",
        category: "engineering",
        description:
          "Infrastructure condition assessment and monitoring program design for municipal assets—roads, utilities, and public buildings.",
        icon: "🏙️",
      },
      {
        id: "construction-inspection",
        name: "Construction Inspection",
        category: "engineering",
        description:
          "Third-party inspection and instrumentation services during construction to verify design assumptions and protect adjacent assets.",
        icon: "🔍",
      },
      {
        id: "management-consulting",
        name: "Management Consulting",
        category: "engineering",
        description:
          "Monitoring strategy, technology selection, and program governance consulting for asset owners and operators.",
        icon: "💼",
      },
    ],
  },
  {
    id: "connectivity",
    name: "Connectivity",
    description:
      "IoT network design, installation, and management for remote and industrial sensor deployments.",
    services: [
      {
        id: "iot-connectivity",
        name: "IoT Network Design",
        category: "connectivity",
        description:
          "LoRaWAN, LTE-M, cellular, and satellite network design and deployment for distributed sensor systems.",
        icon: "📶",
        items: [
          "LoRaWAN gateway installation",
          "LTE-M / NB-IoT device configuration",
          "Satellite IoT for remote assets",
          "Wired Ethernet and fiber backbone",
          "Edge computing node deployment",
        ],
      },
    ],
  },
  {
    id: "testing-calibration",
    name: "Testing, Calibration & Repairs",
    description:
      "Instrument calibration, sensor repair, and performance testing to NIST-traceable standards.",
    services: [
      {
        id: "calibration",
        name: "Calibration Services",
        category: "testing-calibration",
        description:
          "NIST-traceable calibration for pressure, temperature, flow, level, and structural monitoring instruments.",
        icon: "⚖️",
        items: [
          "On-site field calibration",
          "Laboratory calibration with certificates",
          "Calibration management programs",
          "Pre-deployment testing",
        ],
      },
      {
        id: "repairs",
        name: "Instrument Repairs",
        category: "testing-calibration",
        description:
          "Factory and field repair services for sensors, transmitters, data loggers, and communication equipment.",
        icon: "🔧",
      },
    ],
  },
  {
    id: "inspection-ndt",
    name: "Inspection & NDT",
    description:
      "Non-destructive testing and inspection services using industry-standard techniques and certified personnel.",
    services: [
      {
        id: "pipe-inspection",
        name: "Pipe Inspection",
        category: "inspection-ndt",
        description:
          "Internal and external pipeline inspection using CCTV, ultrasonic, and corrosion-mapping techniques.",
        icon: "🔎",
      },
      {
        id: "ndt-services",
        name: "NDT Services",
        category: "inspection-ndt",
        description:
          "Comprehensive non-destructive testing using certified Level II and Level III technicians.",
        icon: "🧪",
        items: [
          "Eddy Current Testing (ET)",
          "Magnetic Testing (MT)",
          "Penetrant Testing (PT)",
          "Radiographic Testing (RT)",
          "Ultrasonic Testing (UT)",
          "Visual Testing (VT)",
        ],
      },
    ],
  },
  {
    id: "industrial-automation",
    name: "Industrial Automation",
    description:
      "Process control, instrumentation panels, and automation systems for industrial facilities.",
    services: [
      {
        id: "process-control",
        name: "Process Control",
        category: "industrial-automation",
        description:
          "PLC programming, SCADA configuration, and distributed control system integration for industrial processes.",
        icon: "⚙️",
      },
      {
        id: "machine-control",
        name: "Industrial Machine Control",
        category: "industrial-automation",
        description:
          "Motion control, drives configuration, and machine automation for manufacturing and processing equipment.",
        icon: "🤖",
      },
      {
        id: "control-panels",
        name: "Control & Relay Panels",
        category: "industrial-automation",
        description:
          "Custom design, build, and FAT testing of electrical control, relay protection, and MCC panels.",
        icon: "🔌",
      },
      {
        id: "instrumentation-panels",
        name: "Instrumentation Panels",
        category: "industrial-automation",
        description:
          "Loop wiring, marshalling panel design, junction box fabrication, and field instrument installation.",
        icon: "🎛️",
      },
    ],
  },
  {
    id: "training",
    name: "Training",
    description:
      "Operator and engineer training programs to maximise the value of monitoring systems and NDT capabilities.",
    services: [
      {
        id: "monitoring-training",
        name: "Monitoring Systems Training",
        category: "training",
        description:
          "Platform administration, alert configuration, and data interpretation training for engineering and operations teams.",
        icon: "📚",
      },
      {
        id: "ndt-training",
        name: "NDT Training & Certification",
        category: "training",
        description:
          "PCN and ASNT-aligned NDT training courses for ET, MT, PT, RT, UT, and VT techniques.",
        icon: "🎓",
      },
    ],
  },
];

export const ALL_SERVICES: Service[] = SERVICE_CATEGORIES.flatMap((c) => c.services);
