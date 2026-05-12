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
    body: "Plug-and-play WiFi sensor devices and waterproof probes shipped to your door. No installation tools required.",
  },
  {
    title: "Setup",
    body: "Self-service onboarding with guided setup guides. Devices are online and reporting within minutes of unboxing.",
  },
  {
    title: "Monitoring platform",
    body: "Cloud dashboard with live readings, alert configuration, location management, and historical data access.",
  },
  {
    title: "Alerts & reports",
    body: "Configurable thresholds, 24/7 alert coverage, and automated daily and weekly environmental reports.",
  },
] as const;

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for a single location — one restaurant, pharmacy, server room, or storage area.",
    setup: "$0 setup fee",
    monthly: "From $49 / month",
    bestFor: [
      "Single location businesses",
      "Restaurants and cafes",
      "Small pharmacies and clinics",
      "Office server rooms",
    ],
    highlights: [
      "Up to 1 location",
      "Up to 5 devices",
      "Live dashboard access",
      "Email and SMS alerts",
      "30-day data history",
      "Daily temperature reports",
      "Standard support",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    description: "Ideal for businesses with multiple locations or a larger monitoring footprint.",
    setup: "$0 setup fee",
    monthly: "From $149 / month",
    bestFor: [
      "Multi-location businesses",
      "Grocery stores and cold storage",
      "Warehouse and distribution",
      "Pharmacy chains and clinics",
    ],
    highlights: [
      "Up to 10 locations",
      "Up to 50 devices",
      "Advanced dashboard with location overview",
      "Configurable alert rules and thresholds",
      "1-year data history and trend analytics",
      "Weekly and monthly automated reports",
      "CSV and PDF export",
      "Priority support",
    ],
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large portfolios, franchise networks, or businesses with compliance and integration requirements.",
    setup: "Custom",
    monthly: "Custom pricing",
    bestFor: [
      "Franchise and retail networks",
      "Large distribution and logistics",
      "Corporate facilities management",
      "Healthcare and pharmaceutical chains",
    ],
    highlights: [
      "Unlimited locations",
      "Unlimited devices",
      "Custom dashboard views",
      "Advanced alert workflows and escalation",
      "Unlimited data history",
      "Custom compliance reporting",
      "API access and webhooks",
      "Dedicated account management",
      "Custom integrations",
    ],
  },
];

export const PRICING_ADD_ONS = [
  "Additional device packs",
  "Extended data retention (up to 5 years)",
  "SMS alert credits (bulk)",
  "Custom compliance report templates",
  "White-label dashboard branding",
  "Priority hardware replacement",
  "Dedicated onboarding and setup support",
  "REST API access (Professional add-on)",
] as const;

export const PRICING_COMPARISON_ROWS: {
  label: string;
  starter: string;
  professional: string;
  enterprise: string;
}[] = [
  {
    label: "Locations included",
    starter: "1",
    professional: "Up to 10",
    enterprise: "Unlimited",
  },
  {
    label: "Devices included",
    starter: "Up to 5",
    professional: "Up to 50",
    enterprise: "Unlimited",
  },
  {
    label: "Live dashboard",
    starter: "Included",
    professional: "Advanced",
    enterprise: "Advanced + custom views",
  },
  {
    label: "Alerts",
    starter: "Email & SMS",
    professional: "Rules & thresholds",
    enterprise: "Enterprise workflows",
  },
  {
    label: "Data history",
    starter: "30 days",
    professional: "1 year + trends",
    enterprise: "Unlimited / custom",
  },
  {
    label: "Reports",
    starter: "Daily summary",
    professional: "Daily, weekly, monthly",
    enterprise: "Custom reporting",
  },
  {
    label: "Export",
    starter: "—",
    professional: "CSV & PDF",
    enterprise: "CSV, PDF, API",
  },
  {
    label: "Support level",
    starter: "Standard",
    professional: "Priority",
    enterprise: "Dedicated",
  },
  {
    label: "API access",
    starter: "—",
    professional: "Add-on",
    enterprise: "Included",
  },
];

export const PRICING_FAQ = [
  {
    q: "Do I need technical knowledge to set up the devices?",
    a: "No. EnviroWatch devices are plug-and-play. You connect them to your WiFi network, and they appear in your dashboard within minutes. No tools, cabling, or IT support required.",
  },
  {
    q: "Is hardware included in the monthly price?",
    a: "Hardware is purchased separately as a one-time cost. The monthly plan covers your platform access, alerts, reports, and support. We offer monitoring kits that bundle devices with a plan.",
  },
  {
    q: "Can I monitor multiple locations from one account?",
    a: "Yes. The Professional plan supports up to 10 locations, and Enterprise supports unlimited locations — all managed from a single dashboard and account.",
  },
  {
    q: "What happens if my WiFi goes down?",
    a: "ConnectHub devices buffer up to 72 hours of readings locally. EnviroSense Monitors also cache readings and sync automatically when connectivity is restored.",
  },
  {
    q: "Are the reports suitable for health inspections and audits?",
    a: "Yes. Reports include time-stamped readings for every device, alert history, and temperature range summaries. They are designed to satisfy HACCP, pharmaceutical, and general food safety audit requirements.",
  },
  {
    q: "Can I upgrade my plan as I add more locations?",
    a: "Yes. You can upgrade your plan at any time as your monitoring footprint grows — no replatforming or hardware changes required.",
  },
] as const;
