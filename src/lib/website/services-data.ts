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
    id: "setup",
    name: "Setup & Onboarding",
    description:
      "Get your devices online and your locations configured — guided or self-service, within minutes of unboxing.",
    services: [
      {
        id: "device-setup",
        name: "Device Setup",
        category: "setup",
        description:
          "Plug-in configuration guides to get EnviroSense and ConnectHub devices connected to your WiFi network and reporting to the dashboard.",
        icon: "📡",
        items: [
          "WiFi network pairing",
          "Device registration in dashboard",
          "Location and area assignment",
          "First reading confirmation",
          "Remote setup support available",
        ],
      },
      {
        id: "dashboard-config",
        name: "Dashboard Configuration",
        category: "setup",
        description:
          "Location setup, device naming, area grouping, and layout configuration tailored to your business structure.",
        icon: "📊",
        items: [
          "Location and area setup",
          "Device naming and labelling",
          "User account creation",
          "Role-based access configuration",
          "Multi-location account structure",
        ],
      },
    ],
  },
  {
    id: "alerts",
    name: "Alerts & Monitoring",
    description:
      "Configure safe thresholds and notification contacts so alerts reach the right person at the right time.",
    services: [
      {
        id: "alert-config",
        name: "Alert Configuration",
        category: "alerts",
        description:
          "Define warning and critical thresholds for temperature and humidity at each device. Configure email, SMS, and webhook notification contacts.",
        icon: "🔔",
        items: [
          "Temperature warning and critical thresholds",
          "Humidity warning and critical thresholds",
          "Device offline alerts",
          "Notification contact setup",
          "Alert escalation configuration",
        ],
      },
      {
        id: "multi-location",
        name: "Multi-Location Monitoring",
        category: "alerts",
        description:
          "Expand monitoring across multiple sites with consistent configuration, managed from one account.",
        icon: "📍",
        items: [
          "New location onboarding",
          "Per-location threshold configuration",
          "Portfolio-level alert overview",
          "Location health dashboard",
        ],
      },
    ],
  },
  {
    id: "reporting",
    name: "Reporting & Compliance",
    description:
      "Automated reports and compliance-ready documentation for food safety, pharmaceutical, and regulatory requirements.",
    services: [
      {
        id: "compliance-reports",
        name: "Compliance Reporting",
        category: "reporting",
        description:
          "Daily and weekly environmental reports configured for HACCP, pharmaceutical cold chain, or building compliance requirements.",
        icon: "📋",
        items: [
          "Daily temperature summary reports",
          "Weekly environmental reports",
          "Alert history and incident log",
          "HACCP-aligned log formats",
          "PDF and CSV export",
        ],
      },
      {
        id: "data-history",
        name: "Historical Data & Trends",
        category: "reporting",
        description:
          "Access and analyze historical environmental data with trend charts, anomaly detection, and time-range filtering.",
        icon: "📈",
        items: [
          "Time-range data review",
          "Temperature and humidity trend charts",
          "Anomaly detection",
          "Data export for external systems",
        ],
      },
    ],
  },
  {
    id: "support",
    name: "Support & Maintenance",
    description:
      "Ongoing technical support, device troubleshooting, firmware updates, and account management.",
    services: [
      {
        id: "technical-support",
        name: "Technical Support",
        category: "support",
        description:
          "Device troubleshooting, connectivity issues, and platform support via email and live chat.",
        icon: "🛠️",
        items: [
          "Device connectivity troubleshooting",
          "Platform support",
          "Firmware updates",
          "Replacement device coordination",
        ],
      },
      {
        id: "account-management",
        name: "Account Management",
        category: "support",
        description:
          "Dedicated account management for Professional and Enterprise customers, including quarterly reviews and expansion planning.",
        icon: "👤",
        items: [
          "Quarterly account reviews",
          "Expansion planning",
          "Priority support escalation",
          "Custom reporting assistance",
        ],
      },
    ],
  },
];

export const ALL_SERVICES: Service[] = SERVICE_CATEGORIES.flatMap((c) => c.services);
