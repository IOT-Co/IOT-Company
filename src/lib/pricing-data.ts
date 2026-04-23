export type PricingTier = {
  id: string;
  name: string;
  description: string;
  setup: string;
  monthly: string;
  bestFor: string[];
  highlights: string[];
  featured?: boolean;
};

export const PRICING_MODEL_LAYERS = [
  {
    title: "Hardware",
    body: "Instrumentation selected for your sensor mix, environment, and measurement integrity requirements—not a generic SKU list.",
  },
  {
    title: "Deployment",
    body: "Installation, commissioning, and validation aligned to site constraints, method statements, and engineering hold points.",
  },
  {
    title: "Monitoring software",
    body: "Dashboards, thresholds, alert workflows, and historical visibility scaled to project count and device footprint.",
  },
  {
    title: "Support & reporting",
    body: "Engineering-grade assistance, exportable records, and optional reporting cadences for stakeholders and compliance.",
  },
] as const;

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Pilot deployments and early programs where measurement discipline matters from day one.",
    setup: "Starting at $2,500",
    monthly: "From $149 / month",
    bestFor: [
      "Pilot deployments",
      "Small construction sites",
      "Early-stage monitoring programs",
      "Limited device counts and single assets",
    ],
    highlights: [
      "Up to 1 active project",
      "Up to 10 devices",
      "Real-time dashboard access",
      "Basic alert notifications",
      "Historical data retention & review",
      "Standard support (business hours)",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    description: "Active construction and multi-asset structural monitoring for consultants and owner teams.",
    setup: "Starting at $6,000",
    monthly: "From $399 / month",
    bestFor: [
      "Active construction monitoring",
      "Multiple structural or geotechnical assets",
      "Consulting and design-build teams",
      "Medium-scale monitoring programs",
    ],
    highlights: [
      "Up to 5 projects",
      "Up to 50 devices",
      "Advanced dashboards & layouts",
      "Configurable alert rules and thresholds",
      "Trend analytics and deeper visibility",
      "Exportable reporting packages",
      "Priority support",
    ],
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Major infrastructure, long-duration programs, and complex stakeholder environments.",
    setup: "Custom deployment pricing",
    monthly: "Custom monthly program pricing",
    bestFor: [
      "Major infrastructure (dams, tunnels, bridges)",
      "Multi-site and portfolio oversight",
      "Long-term asset performance regimes",
      "Enterprise security and governance needs",
    ],
    highlights: [
      "Unlimited or custom project scope",
      "High-volume device programs",
      "Multi-user access with roles",
      "Advanced reporting workflows",
      "Dedicated onboarding & success",
      "Named support and escalation paths",
      "Custom integrations and data exchange",
    ],
  },
];

export const PRICING_ADD_ONS = [
  "Additional device packs (scaled to channel count)",
  "Engineering reporting and interpretation retainers",
  "Advanced alert workflows and on-call routing",
  "Asset-type threshold libraries and playbooks",
  "On-site deployment and commissioning support",
  "Annual calibration and maintenance programs",
  "Dedicated account management",
  "Bulk export, archive, and third-party data packs",
] as const;

export const PRICING_COMPARISON_ROWS: {
  label: string;
  starter: string;
  professional: string;
  enterprise: string;
}[] = [
  {
    label: "Projects included",
    starter: "1",
    professional: "5",
    enterprise: "Custom / unlimited",
  },
  {
    label: "Devices included",
    starter: "Up to 10",
    professional: "Up to 50",
    enterprise: "High volume / custom",
  },
  {
    label: "Real-time dashboard",
    starter: "Included",
    professional: "Advanced",
    enterprise: "Advanced + custom views",
  },
  {
    label: "Alerts",
    starter: "Basic",
    professional: "Rules & thresholds",
    enterprise: "Enterprise workflows",
  },
  {
    label: "Historical data",
    starter: "Standard retention",
    professional: "Extended + trends",
    enterprise: "Tailored archives",
  },
  {
    label: "Reports",
    starter: "Self-serve export",
    professional: "Scheduled & exportable",
    enterprise: "Custom reporting programs",
  },
  {
    label: "Support level",
    starter: "Standard",
    professional: "Priority",
    enterprise: "Dedicated / named",
  },
  {
    label: "Deployment scope",
    starter: "Guided setup",
    professional: "On-site options available",
    enterprise: "Full deployment programs",
  },
  {
    label: "Custom integrations",
    starter: "—",
    professional: "Available add-on",
    enterprise: "Included / tailored",
  },
];

export const PRICING_FAQ = [
  {
    q: "Do you sell hardware separately?",
    a: "Hardware is specified as part of a monitoring program. We prioritize correct sensor selection, installation quality, and data integrity over commodity catalog sales.",
  },
  {
    q: "Is installation included?",
    a: "Deployment and commissioning are scoped in the setup phase. Complex sites may include on-site support as an add-on or as part of Enterprise programs.",
  },
  {
    q: "Can we start with a pilot project?",
    a: "Yes. Starter is designed for pilots and limited-device deployments, with a path to scale into Professional or Enterprise as scope grows.",
  },
  {
    q: "Can plans scale as projects grow?",
    a: "Programs are designed to expand project count, device footprint, and reporting depth without replatforming. Upgrades are structured around engineering needs, not arbitrary seat limits.",
  },
  {
    q: "Do you offer enterprise deployments?",
    a: "Enterprise covers major infrastructure, multi-site portfolios, custom integrations, and governance requirements—with deployment pricing and monthly fees tailored to the program.",
  },
  {
    q: "Are custom reports available?",
    a: "Yes. Professional includes exportable reporting; Enterprise adds custom workflows, stakeholder packages, and optional engineering interpretation retainers.",
  },
] as const;
