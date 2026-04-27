/** B2B industrial marketing — site-wide copy and navigation. */

export const B2B_BRAND = {
  name: "Testogauge",
  tagline: "Sensing the world's critical infrastructure",
  utility: {
    badges: ["ISO 9001", "ISO 17025", "Helpdesk 24/7"],
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Sign up", href: "/sign-up" },
      { label: "Helpdesk", href: "/contact?topic=helpdesk" },
      { label: "Support", href: "/contact?topic=support" },
    ],
    locales: ["EN", "FR", "AR"] as const,
  },
  nav: [
    { label: "Sectors", href: "/industries" },
    { label: "Products", href: "/products/sensors" },
    { label: "Solutions", href: "/solutions" },
    { label: "Services", href: "/services" },
    { label: "Projects", href: "/projects" },
    { label: "Company", href: "/company" },
  ],
  ctaQuote: { label: "Request a quote", href: "/contact?topic=quote" },
} as const;

export const B2B_FOOTER = {
  columns: [
    {
      title: "Sectors",
      links: [
        { label: "Mining & tailings", href: "/sectors/mining-tailings" },
        { label: "Energy & renewable", href: "/industries/energy-renewable" },
        { label: "Oil & gas", href: "/industries/oil-gas" },
        { label: "All sectors", href: "/industries" },
      ],
    },
    {
      title: "Products",
      links: [
        { label: "Sensors catalog", href: "/products/sensors" },
        { label: "Product families", href: "/products" },
        { label: "Technology", href: "/technology" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "Service lines", href: "/services" },
        { label: "Projects", href: "/projects" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Careers", href: "/careers" },
        { label: "Resources", href: "/resources" },
        { label: "Privacy", href: "/privacy" },
        { label: "Sign in", href: "/sign-in" },
        { label: "Sign up", href: "/sign-up" },
      ],
    },
  ],
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/testogauge" },
    { label: "YouTube", href: "https://www.youtube.com" },
  ],
  legal: "© 2026 Testogauge Ltd. All rights reserved.",
} as const;

export const B2B_CERTS = [
  "ISO 9001:2015",
  "ISO 17025",
  "ISO 14001",
  "ISO 45001",
  "ATEX / IECEx",
] as const;
