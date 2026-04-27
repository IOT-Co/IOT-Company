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
        title: "Energy",
        items: [
          { href: "/industries/energy-renewable", label: "Energy & Renewable", description: "Wind, solar, substations" },
          { href: "/industries/oil-gas", label: "Oil & Gas", description: "Upstream, midstream, downstream" },
        ],
      },
      {
        title: "Infrastructure",
        items: [
          { href: "/industries/transportation", label: "Rail & Transportation", description: "Bridges, tunnels, rail" },
          { href: "/industries/infrastructure", label: "Dams & Buildings", description: "Dams, foundations, civil" },
          { href: "/industries/ports-marine", label: "Ports & Marine", description: "Ports, offshore, subsea" },
        ],
      },
      {
        title: "Earth & Environment",
        items: [
          { href: "/industries/mining-manufacturing", label: "Mining & Manufacturing", description: "Tailings, slopes, assets" },
          { href: "/industries/environment-geohazards", label: "Environment & Geohazards", description: "Early warning, climate" },
        ],
      },
    ],
  },
  {
    href: "/products",
    label: "Products",
    dropdown: [
      {
        title: "Sensing",
        items: [
          { href: "/products#geotechnical", label: "Geotechnical Sensors", description: "Piezometers, inclinometers, extensometers" },
          { href: "/products#structural", label: "Structural Sensors", description: "Strain gauges, tiltmeters, crack meters" },
          { href: "/products#industrial", label: "Industrial Sensors", description: "Pressure, temperature, flow, level" },
          { href: "/products#vibration", label: "Vibration & Overpressure", description: "Seismographs, blast monitoring" },
        ],
      },
      {
        title: "Systems",
        items: [
          { href: "/products#connectivity", label: "Connectivity & Gateways", description: "LoRaWAN, LTE, satellite" },
          { href: "/products#software", label: "Software Applications", description: "IoT platform, SHM, digital twin" },
          { href: "/products#ews", label: "Early Warning Systems", description: "Real-time alerts and notifications" },
        ],
      },
    ],
  },
  {
    href: "/services",
    label: "Services",
    dropdown: [
      {
        title: "Technical Services",
        items: [
          { href: "/services#monitoring", label: "Monitoring Programs", description: "Short, mid, long-term monitoring" },
          { href: "/services#engineering", label: "Engineering Services", description: "Structural, geotechnical, civil" },
          { href: "/services#ndt", label: "Inspection & NDT", description: "ET, MT, PT, RT, UT, VT" },
        ],
      },
      {
        title: "Industrial Services",
        items: [
          { href: "/services#automation", label: "Industrial Automation", description: "PLC, SCADA, panels, control" },
          { href: "/services#calibration", label: "Calibration & Repairs", description: "NIST-traceable, field & lab" },
          { href: "/services#training", label: "Training", description: "Operator and certification training" },
        ],
      },
    ],
  },
  {
    href: "/projects",
    label: "Projects",
  },
  {
    href: "/learning",
    label: "Learning",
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
