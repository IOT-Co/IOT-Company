/** EnviroWatch — site-wide copy and navigation. */

export const B2B_BRAND = {
  name: "EnviroWatch",
  tagline: "Real-time environmental monitoring for commercial spaces",
  utility: {
    badges: ["99.9% Uptime", "24/7 Alerts", "Easy Setup"],
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Sign up", href: "/sign-up" },
      { label: "Support", href: "/contact?topic=support" },
    ],
    locales: ["EN"] as const,
  },
  nav: [
    { label: "Industries", href: "/industries" },
    { label: "Products", href: "/products/sensors" },
    { label: "Solutions", href: "/solutions" },
    { label: "Services", href: "/services" },
    { label: "Pricing", href: "/pricing" },
    { label: "Company", href: "/company" },
  ],
  ctaQuote: { label: "Start monitoring", href: "/sign-up" },
} as const;

export const B2B_FOOTER = {
  columns: [
    {
      title: "Industries",
      links: [
        { label: "Restaurants & Food Service", href: "/industries/restaurants" },
        { label: "Pharmacies & Clinics", href: "/industries/pharmacies" },
        { label: "Cold Storage", href: "/industries/cold-storage" },
        { label: "Server Rooms", href: "/industries/server-rooms" },
        { label: "All industries", href: "/industries" },
      ],
    },
    {
      title: "Products",
      links: [
        { label: "EnviroSense Monitor", href: "/products/envirosense" },
        { label: "TempProbe WP", href: "/products/tempprobe-wp" },
        { label: "ConnectHub Gateway", href: "/products/connecthub" },
        { label: "All products", href: "/products/sensors" },
      ],
    },
    {
      title: "Platform",
      links: [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Pricing", href: "/pricing" },
        { label: "Documentation", href: "/docs" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Careers", href: "/careers" },
        { label: "Privacy", href: "/privacy" },
        { label: "Sign in", href: "/sign-in" },
        { label: "Sign up", href: "/sign-up" },
      ],
    },
  ],
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/envirowatch" },
  ],
  legal: "© 2026 EnviroWatch. All rights reserved.",
} as const;

export const B2B_CERTS = [
  "WiFi Connected",
  "Cloud Dashboard",
  "24/7 Alerts",
  "PDF & CSV Reports",
  "Multi-Location",
  "API Access",
] as const;
