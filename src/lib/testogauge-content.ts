/** All brand/product content for the EnviroWatch marketing website */

export const BRAND = {
  name: "EnviroWatch",
  tagline: "Monitor. Alert. Prevent.",
  subtagline: "Real-Time Environmental Monitoring for Commercial Spaces",
  description:
    "EnviroWatch delivers real-time temperature and humidity monitoring for restaurants, pharmacies, cold storage, warehouses, server rooms, and commercial buildings — helping businesses prevent product loss before it happens.",
  copyright: "© 2026 EnviroWatch. All rights reserved.",
  sustainabilityProgress: 0,
};

export const STATS = [
  { value: "500+", label: "Locations monitored", target: 500 },
  { value: "99.9%",  label: "Platform uptime", target: 99.9 },
  { value: "8",    label: "Industries served", target: 8 },
  { value: "24/7", label: "Alert coverage", target: 24 },
] as const;

export type Pillar = {
  id: string;
  title: string;
  description: string;
  cta: string;
  color: string;
  featured?: boolean;
};

export const PILLARS: Pillar[] = [
  {
    id: "monitoring",
    title: "Real-Time Monitoring",
    description:
      "Live temperature and humidity readings from every device, delivered to your dashboard within seconds. Know what is happening across all your locations at any moment.",
    cta: "Explore Monitoring",
    color: "from-[#0f172a] via-[#2563eb] to-[#2563eb]",
  },
  {
    id: "alerts",
    title: "Instant Alerts",
    description:
      "Configurable warning and critical thresholds with immediate notifications via email, SMS, or webhook. Be the first to know — not the last.",
    cta: "Explore Alerts",
    color: "from-[#2563eb] via-[#2563eb] to-[#60a5fa]",
    featured: true,
  },
  {
    id: "reports",
    title: "Automated Reports",
    description:
      "Daily summaries and weekly environmental reports generated automatically. Compliance-ready logs for food safety, pharmaceutical, and regulatory audits.",
    cta: "Explore Reports",
    color: "from-[#1A3A1A] via-[#0D4A1A] to-[#2E8B3A]",
  },
];

export const FEATURES = [
  {
    id: "live-monitoring",
    tag: "Live Monitoring",
    title: "See Every Location in Real Time",
    description:
      "EnviroWatch gives you a live view of temperature, humidity, and device status across all your commercial locations. Whether you manage one restaurant or a portfolio of pharmacies, every reading is visible in a single dashboard — updated continuously, accessible from any device.",
    bullets: [
      "Temperature and humidity from every device",
      "Device online/offline status",
      "Location-by-location overview",
      "Mobile and desktop access",
    ],
    cta: "View Dashboard Demo",
  },
  {
    id: "alert-engine",
    tag: "Smart Alerts",
    title: "Get Notified Before It Becomes a Problem",
    description:
      "Define safe ranges for each device and let EnviroWatch watch around the clock. When a reading crosses a warning or critical threshold — or a device goes offline — you receive an immediate notification. No manual checking required.",
    bullets: [
      "High and low temperature alerts",
      "High humidity alerts",
      "Device offline notifications",
      "Email, SMS, and webhook delivery",
    ],
    cta: "Configure Your Alerts",
  },
  {
    id: "reports",
    tag: "Reporting",
    title: "Compliance Reports Without the Manual Work",
    description:
      "EnviroWatch generates daily and weekly environmental reports automatically. Every reading is logged with a timestamp and exportable to PDF or CSV — giving you the audit trail that food safety, pharmaceutical, and building compliance requires.",
    bullets: [
      "Daily temperature summary reports",
      "Weekly environmental overview",
      "Alert history and incident log",
      "PDF and CSV export",
    ],
    cta: "Explore Reports",
  },
] as const;

export const RESEARCH_STATS = [
  { value: "2–4°C", label: "Fridge drift before damage" },
  { value: "15 min", label: "Avg time to alert" },
  { value: "90%", label: "Loss events preventable" },
] as const;

export const TESTIMONIALS = [
  {
    id: "sarah-m",
    quote:
      "We had a walk-in fridge fail on a Friday night. EnviroWatch sent an alert at 11pm and we had someone there before we lost $3,000 of stock. It paid for itself in one incident.",
    author: "Sarah M.",
    role: "Restaurant Owner, Toronto",
    initials: "SM",
    color: "#2563eb",
  },
  {
    id: "dr-patel",
    quote:
      "As a pharmacy, medication storage compliance is non-negotiable. EnviroWatch gives us continuous logs and automated reports that satisfy every audit requirement without any manual work.",
    author: "Dr. Patel",
    role: "Pharmacy Manager, Vancouver",
    initials: "DP",
    color: "#0f172a",
  },
  {
    id: "mark-r",
    quote:
      "We monitor 12 locations from one dashboard. Setting up each site took about 10 minutes. The alerts have caught two fridge failures and one HVAC issue that would have been expensive to miss.",
    author: "Mark R.",
    role: "Facilities Manager, Metro Grocery",
    initials: "MR",
    color: "#2563eb",
  },
] as const;

export const NEWS = [
  {
    id: "cold-chain-guide",
    tag: "Guide",
    title: "How to Build a Food Safety Temperature Monitoring Program for Your Restaurant",
    excerpt:
      "A practical guide for restaurant owners and managers on setting up continuous temperature monitoring, configuring alerts, and generating HACCP-aligned reports.",
    date: "Apr 2026",
    featured: true,
  },
  {
    id: "pharmacy-compliance",
    tag: "Compliance",
    title: "Pharmaceutical Cold Storage Monitoring: What Regulators Expect in 2026",
    date: "Mar 2026",
  },
  {
    id: "server-room-guide",
    tag: "IT Operations",
    title: "Server Room Temperature Monitoring: Preventing Hardware Failure Before It Happens",
    date: "Feb 2026",
  },
] as const;

export const SUSTAINABILITY = {
  heading: "Built to Last, Designed to Reduce Waste",
  description:
    "By helping businesses catch equipment failures early, EnviroWatch reduces food waste, prevents unnecessary equipment replacement, and supports energy-efficient operations through better environmental data.",
  goals: [
    {
      icon: "🌿",
      title: "Reduce Food Waste",
      desc: "Prevent spoilage from undetected cold chain failures",
    },
    {
      icon: "⚡",
      title: "Energy Efficiency",
      desc: "Use environmental data to optimize HVAC and refrigeration",
    },
    {
      icon: "♻️",
      title: "Long Device Life",
      desc: "Durable hardware designed for years of continuous operation",
    },
  ],
  progress: 0,
} as const;

export const NAV = {
  products: {
    label: "Products",
    sections: {
      "Monitoring Devices": [
        "EnviroSense Monitor",
        "TempProbe WP",
        "ConnectHub Gateway",
      ],
      Platform: [
        "EnviroWatch Dashboard",
        "Alerts & Notifications",
        "Reports & Compliance",
      ],
      "By Industry": [
        "Restaurants & Food Service",
        "Pharmacies & Clinics",
        "Warehouses & Cold Storage",
      ],
    },
  },
  solutions: {
    label: "Solutions",
    sections: {
      Industries: [
        "Food Service",
        "Healthcare",
        "Logistics",
        "Commercial Buildings",
      ],
    },
  },
  topLinks: ["About Us", "Pricing", "Careers", "Contact"],
  mainLinks: ["Products", "Solutions", "Industries", "Pricing"],
};

export const FOOTER = {
  tagline: "Real-time environmental monitoring for commercial spaces.",
  copyright: "© 2026 EnviroWatch. All rights reserved.",
  columns: {
    Products: [
      "EnviroSense Monitor",
      "TempProbe WP",
      "ConnectHub Gateway",
      "EnviroWatch Platform",
    ],
    Solutions: [
      "Restaurants & Food Service",
      "Pharmacies & Clinics",
      "Cold Storage",
      "Server Rooms",
      "Warehouses",
      "Greenhouses",
    ],
    Company: [
      "About Us",
      "Pricing",
      "Careers",
      "Changelog",
      "Contact",
    ],
    Support: [
      "Documentation",
      "FAQs",
      "Getting Started",
      "Privacy Policy",
      "Terms of Service",
    ],
  },
  newsletter: {
    heading: "Stay informed",
    subtext:
      "Product updates, monitoring guides, and best practices for commercial environmental monitoring.",
  },
  legal: ["Privacy Policy", "Terms of Use", "Cookie Settings"],
};

export const PARTNERS = [
  "Food Safety Alliance",
  "National Restaurant Association",
  "Cold Chain Federation",
  "Pharmacy Guild",
  "Data Centre Alliance",
  "Greenhouse Growers Association",
];

export const INVESTOR = {
  heading: "Building the Standard for Commercial Environmental Monitoring",
  description:
    "EnviroWatch is building the monitoring infrastructure that commercial businesses depend on to protect products, meet compliance requirements, and prevent avoidable losses.",
  links: [
    "Company Overview",
    "Market Opportunity",
    "Contact Investors",
  ],
};

export const CAREERS = {
  heading: "Help Us Protect Every Commercial Space",
  subtext:
    "We are hiring across engineering, product, sales, and customer success roles.",
};
