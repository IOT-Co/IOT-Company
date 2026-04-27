/** All brand/product content extracted from the Testogauge marketing website */

export const BRAND = {
  name: "testogauge",
  tagline: "Measure. Optimize. Perform.",
  subtagline: "Science-Backed Hormonal Health",
  description:
    "Testogauge delivers clinical-grade testosterone testing, intelligent health tracking, and science-backed supplementation — putting precision hormonal health in your hands.",
  ticker: "TGGE",
  exchange: "NASDAQ",
  sharePrice: "$24.80",
  priceChange: "+2.4%",
  copyright: "© 2026 Testogauge Ltd. All rights reserved. ABN 12 345 678 901",
  sustainabilityProgress: 80,
};

export const STATS = [
  { value: "500K+", label: "Tests Processed", target: 500000 },
  { value: "98%",   label: "Lab Accuracy Rating", target: 98 },
  { value: "42",    label: "Countries Served", target: 42 },
  { value: "15+",   label: "Years of Research", target: 15 },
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
    id: "testing",
    title: "Testing Solutions",
    description:
      "Clinical-grade at-home and lab testosterone panels with results in 48 hours. Biomarker accuracy you can trust — processed in CLIA-certified laboratories.",
    cta: "Explore Testing",
    color: "from-[#1A4080] via-[#002D5E] to-[#E8511A]",
  },
  {
    id: "digital",
    title: "Digital Health Platform",
    description:
      "Your personal hormonal health dashboard. Track trends, receive AI-driven insights, and share data securely with your healthcare provider — all in one place.",
    cta: "Explore Platform",
    color: "from-[#003366] via-[#0055A5] to-[#0080FF]",
    featured: true,
  },
  {
    id: "supplements",
    title: "Supplement Science",
    description:
      "Clinically formulated testosterone support backed by peer-reviewed research. Ingredients dosed for efficacy, third-party tested for purity and potency.",
    cta: "Explore Supplements",
    color: "from-[#1A3A1A] via-[#0D4A1A] to-[#2E8B3A]",
  },
];

export const FEATURES = [
  {
    id: "precision-testing",
    tag: "Precision Testing",
    title: "Clinical Accuracy, From Home",
    description:
      "Testogauge's at-home testing kits use the same immunoassay technology trusted by hospitals worldwide. Simply collect your sample, mail it to our CLIA-certified partner lab, and receive a comprehensive hormonal report within 48 hours — complete with physician-reviewed interpretation.",
    bullets: [
      "Total & Free Testosterone",
      "SHBG, LH, FSH, Estradiol",
      "DHEA-S, Cortisol, Thyroid panel",
      "Physician-reviewed results",
    ],
    cta: "View Testing Kits",
  },
  {
    id: "digital-platform",
    tag: "Digital Intelligence",
    title: "Your Hormonal Health, Intelligently Tracked",
    description:
      "The Testogauge digital platform transforms raw biomarker data into actionable health intelligence. Monitor trends over time, receive personalized recommendations powered by machine learning, and collaborate with your clinician through our secure provider portal.",
    bullets: [
      "Longitudinal trend analysis",
      "AI-powered health recommendations",
      "Secure clinician data sharing",
      "iOS & Android apps",
    ],
    cta: "Explore the Platform",
  },
  {
    id: "supplements",
    tag: "Supplement Science",
    title: "Formulated for Real Results",
    description:
      "Every Testogauge supplement is developed by our in-house scientific advisory board, manufactured in FDA-registered, GMP-certified facilities, and independently verified by third-party testing. No proprietary blends. No hidden fillers. Just transparency.",
    bullets: [
      "Peer-reviewed ingredient selection",
      "Clinically effective dosages",
      "Third-party purity verified",
      "Subscription & free shipping",
    ],
    cta: "Shop Supplements",
  },
] as const;

export const RESEARCH_STATS = [
  { value: "23", label: "Published Studies" },
  { value: "8",  label: "Patents Filed" },
  { value: "12", label: "Clinical Trials" },
] as const;

export const TESTIMONIALS = [
  {
    id: "james-m",
    quote:
      "Testogauge gave me a complete picture of my hormonal health I never had before. The dashboard is intuitive and the results were life-changing.",
    author: "James M.",
    role: "Verified Customer, USA",
    initials: "JM",
    color: "#E8511A",
  },
  {
    id: "dr-rachel",
    quote:
      "As a physician, I recommend Testogauge to patients who want data-driven insight into their testosterone health between clinic visits. The clinician portal is excellent.",
    author: "Dr. Rachel T., MD",
    role: "Endocrinologist, Toronto",
    initials: "DR",
    color: "#002D5E",
  },
  {
    id: "alex-p",
    quote:
      "I've tried every testosterone supplement on the market. Testogauge is the only brand that showed me real numbers alongside the product — and they worked.",
    author: "Alex P.",
    role: "Verified Customer, UK",
    initials: "AP",
    color: "#1A6E3C",
  },
] as const;

export const NEWS = [
  {
    id: "cognitive-study",
    tag: "Research",
    title:
      "New Study Links Optimized Testosterone to Improved Cognitive Function in Men Over 40",
    excerpt:
      "Our research team published findings in the Journal of Clinical Endocrinology showing a 34% improvement in executive function scores among men with optimized T levels.",
    date: "Apr 2026",
    featured: true,
  },
  {
    id: "15-biomarker-panel",
    tag: "Product",
    title: "Testogauge Launches Comprehensive 15-Biomarker Executive Panel",
    date: "Mar 2026",
  },
  {
    id: "apac-expansion",
    tag: "Company",
    title:
      "Testogauge Expands Operations to 12 New Countries in Asia-Pacific Region",
    date: "Feb 2026",
  },
] as const;

export const SUSTAINABILITY = {
  heading: "Health for People. Care for the Planet.",
  description:
    "Testogauge is committed to sustainable operations — from compostable test kit packaging and carbon-neutral shipping to fair-trade ingredient sourcing and transparent supply chains.",
  goals: [
    {
      icon: "🌿",
      title: "Carbon Neutral by 2028",
      desc: "Across all operations and logistics",
    },
    {
      icon: "♻️",
      title: "100% Recyclable Packaging",
      desc: "Plastic-free test kits by 2026",
    },
    {
      icon: "🤝",
      title: "Ethical Sourcing",
      desc: "Fair-trade verified ingredient partners",
    },
  ],
  progress: 80,
} as const;

export const NAV = {
  products: {
    label: "Products & Solutions",
    sections: {
      "Testing Kits": [
        "At-Home Testosterone Test",
        "Comprehensive Hormone Panel",
        "Executive Health Screen",
      ],
      Supplements: [
        "Testosterone Support Formula",
        "Performance Stack",
        "Recovery Blend",
      ],
      "Digital Solutions": [
        "Testogauge App",
        "Health Dashboard",
        "Clinician Portal",
      ],
    },
  },
  digital: {
    label: "Digital Health",
    sections: {
      Platform: ["Health Analytics", "Trend Monitoring", "AI Insights"],
    },
  },
  topLinks: ["About Us", "Investors", "Careers", "Contact"],
  mainLinks: ["Science", "Sustainability", "Investors", "Careers"],
};

export const FOOTER = {
  tagline: "Precision hormonal health for performance-driven individuals.",
  copyright: "© 2026 Testogauge Ltd. All rights reserved. ABN 12 345 678 901",
  columns: {
    Products: [
      "At-Home Test Kits",
      "Hormone Panel",
      "Executive Screen",
      "Testosterone Support",
      "Performance Stack",
    ],
    "Digital Health": [
      "Testogauge App",
      "Health Dashboard",
      "Clinician Portal",
      "API Access",
    ],
    Company: [
      "About Us",
      "Science & Research",
      "Sustainability",
      "Investors",
      "Newsroom",
      "Careers",
    ],
    Support: [
      "Contact Us",
      "FAQ",
      "How It Works",
      "Shipping & Returns",
      "Privacy Policy",
    ],
  },
  newsletter: {
    heading: "Stay informed",
    subtext:
      "Subscribe to our newsletter for research updates, product launches, and health insights.",
  },
  legal: ["Privacy Policy", "Terms of Use", "Cookie Settings", "Accessibility"],
};

export const PARTNERS = [
  "MayoClinic",
  "Cleveland Clinic",
  "Johns Hopkins",
  "NHS",
  "Cedars Sinai",
  "Mount Sinai",
];

export const INVESTOR = {
  heading: "Creating Long-Term Value",
  description:
    "Testogauge is listed on the NASDAQ. We are committed to transparent reporting and delivering sustainable shareholder value through innovation in precision health.",
  links: [
    "Annual Reports",
    "ASX Announcements",
    "Financial Calendar",
    "Investor Day 2026",
  ],
};

export const CAREERS = {
  heading: "Join the Team Shaping the Future of Men's Health",
  subtext:
    "We're hiring across science, engineering, clinical, and business roles globally.",
};
