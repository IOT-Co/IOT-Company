export interface NavDropdownItem {
  href: string;
  label: string;
  description?: string;
}

export interface NavSection {
  title: string;
  items: NavDropdownItem[];
}

export interface NavItem {
  href: string;
  label: string;
  dropdown?: NavSection[];
}

export const ENTERPRISE_NAV: NavItem[] = [
  {
    href: "/",
    label: "Home",
  },
  {
    href: "/industries",
    label: "Industries",
    dropdown: [
      {
        title: "Food & Beverage",
        items: [
          { href: "/industries/restaurants", label: "Restaurants & Food Service", description: "Fridges, freezers, food storage" },
          { href: "/industries/cold-storage", label: "Cold Storage & Grocery", description: "Display cases, cold rooms, retail" },
          { href: "/industries/food-production", label: "Food Processing", description: "Production zones, HACCP compliance" },
        ],
      },
      {
        title: "Healthcare & Compliance",
        items: [
          { href: "/industries/pharmacies", label: "Pharmacies & Clinics", description: "Medication and vaccine storage" },
          { href: "/industries/warehouses", label: "Warehouses & Distribution", description: "Zone-based environmental control" },
        ],
      },
      {
        title: "Commercial & Industrial",
        items: [
          { href: "/industries/server-rooms", label: "Server Rooms & Data Centers", description: "Heat and humidity protection" },
          { href: "/industries/greenhouses", label: "Greenhouses", description: "Climate and soil temperature control" },
          { href: "/industries/commercial-buildings", label: "Commercial Buildings", description: "HVAC and building environment" },
        ],
      },
    ],
  },
  {
    href: "/products",
    label: "Products",
    dropdown: [
      {
        title: "Devices",
        items: [
          { href: "/products/envirosense", label: "EnviroSense Monitor", description: "Temperature, humidity & pressure" },
          { href: "/products/tempprobe-wp", label: "TempProbe WP", description: "Waterproof temperature probe" },
          { href: "/products/connecthub", label: "ConnectHub Gateway", description: "Multi-sensor WiFi gateway" },
        ],
      },
      {
        title: "Platform",
        items: [
          { href: "/products/envirowatch-platform", label: "EnviroWatch Platform", description: "Dashboard, alerts & reports" },
          { href: "/products/sensors", label: "All products", description: "Full product catalog" },
        ],
      },
    ],
  },
  {
    href: "/services",
    label: "Services",
    dropdown: [
      {
        title: "Monitoring Services",
        items: [
          { href: "/services#setup", label: "Device Setup", description: "Guided onboarding and configuration" },
          { href: "/services#alerts", label: "Alert Configuration", description: "Threshold and notification setup" },
          { href: "/services#reporting", label: "Compliance Reporting", description: "HACCP and regulatory reports" },
        ],
      },
      {
        title: "Support",
        items: [
          { href: "/services#support", label: "Technical Support", description: "Device and platform support" },
          { href: "/contact", label: "Contact Us", description: "Talk to our team" },
        ],
      },
    ],
  },
  {
    href: "/pricing",
    label: "Pricing",
  },
  {
    href: "/company",
    label: "Company",
  },
  {
    href: "/contact",
    label: "Contact",
  },
];
