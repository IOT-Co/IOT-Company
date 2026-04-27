export const B2B_HOME_STATS = [
  { value: "14", label: "Sectors served" },
  { value: "60+", label: "Sensor families" },
  { value: "3,200+", label: "Projects delivered" },
  { value: "24/7", label: "Helpdesk" },
] as const;

export const B2B_HOME_SECTORS = [
  { title: "Energy & renewable", href: "/industries/energy-renewable", blurb: "Wind, solar, hydro, and storage civil assets." },
  { title: "Oil & gas", href: "/industries/oil-gas", blurb: "Pipelines, terminals, and offshore structures." },
  { title: "Ports & marine", href: "/industries/ports-marine", blurb: "Wharves, quay walls, and coastal protection." },
  { title: "Bridges", href: "/industries/transportation", blurb: "Deck, piers, bearings, and stay systems." },
  { title: "Tunnels & metros", href: "/industries/transportation", blurb: "Convergence, settlement, and convergence monitoring." },
  { title: "Mining & tailings", href: "/sectors/mining-tailings", blurb: "TSFs, slopes, and water management." },
] as const;

export const B2B_STACK = [
  { n: "01", title: "Sensors", body: "Geotechnical, structural, environmental, and process instrumentation calibrated for harsh field duty." },
  { n: "02", title: "Connectivity", body: "LTE, LoRaWAN, satellite, and industrial buses with secure edge acquisition." },
  { n: "03", title: "Software", body: "Acquisition, validation, alarming, and long-term records aligned to owner workflows." },
  { n: "04", title: "Solutions", body: "Program design, installation, commissioning, and lifecycle support from one accountable team." },
] as const;

export const B2B_HOME_PROJECTS = [
  {
    slug: "tailings",
    title: "Tailings dam integrity",
    href: "/projects/tailings-dam-monitoring",
    size: "large" as const,
    blurb: "Distributed piezometers, inclinometers, and GNSS on a high-consequence TSF.",
  },
  {
    slug: "metro",
    title: "Metro convergence",
    href: "/projects",
    size: "small" as const,
    blurb: "Tunnel rings, shafts, and third-party assets under inner-city constraints.",
  },
  {
    slug: "offshore",
    title: "Offshore jacket monitoring",
    href: "/projects",
    size: "small" as const,
    blurb: "Fatigue-critical joints with long-baseline displacement sensing.",
  },
] as const;

export const B2B_HOME_NEWS = [
  { title: "GISTM-aligned monitoring kits now shipping", date: "Mar 2026", href: "/changelog" },
  { title: "New ATEX/IECEx catalog for process interfaces", date: "Feb 2026", href: "/products" },
] as const;

export const B2B_HOME_PODCAST = {
  title: "Signals & Structures",
  episode: "Ep. 42 — Designing redundancy without dashboard noise",
  href: "/resources",
} as const;
