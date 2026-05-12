export const B2B_HOME_STATS = [
  { value: "500+", label: "Locations monitored" },
  { value: "8", label: "Industries served" },
  { value: "< 5 min", label: "Setup time per device" },
  { value: "24/7", label: "Alert coverage" },
] as const;

export const B2B_HOME_SECTORS = [
  { title: "Restaurants & Food Service", href: "/industries/restaurants", blurb: "Walk-in fridges, freezers, and food storage monitoring." },
  { title: "Pharmacies & Clinics", href: "/industries/pharmacies", blurb: "Medication and vaccine cold storage compliance." },
  { title: "Cold Storage & Grocery", href: "/industries/cold-storage", blurb: "Display cases, back-of-house, and cold chain visibility." },
  { title: "Warehouses", href: "/industries/warehouses", blurb: "Zone-based temperature and humidity for large facilities." },
  { title: "Server Rooms", href: "/industries/server-rooms", blurb: "Rack-level heat and humidity to protect IT infrastructure." },
  { title: "Greenhouses", href: "/industries/greenhouses", blurb: "Growing zone climate control and soil temperature monitoring." },
] as const;

export const B2B_STACK = [
  { n: "01", title: "Sensor devices", body: "Compact WiFi monitors measuring temperature, humidity, and pressure. Installs in minutes with no tools or cabling." },
  { n: "02", title: "Connectivity", body: "WiFi with local offline buffering — no data lost during outages. ConnectHub for multi-probe locations." },
  { n: "03", title: "Dashboard", body: "Live readings, device status, alert history, and location management from one cloud platform." },
  { n: "04", title: "Alerts & reports", body: "Configurable thresholds, instant notifications, and automated daily and weekly reports." },
] as const;

export const B2B_HOME_PROJECTS = [
  {
    slug: "restaurant",
    title: "Restaurant cold chain monitoring",
    href: "/projects",
    size: "large" as const,
    blurb: "Four EnviroSense monitors covering walk-in fridge, walk-in freezer, prep area, and dry storage — with overnight alerts for the owner.",
  },
  {
    slug: "pharmacy",
    title: "Pharmacy compliance monitoring",
    href: "/projects",
    size: "small" as const,
    blurb: "Continuous medication fridge monitoring with tamper-evident logs for regulatory audits.",
  },
  {
    slug: "warehouse",
    title: "Multi-zone warehouse",
    href: "/projects",
    size: "small" as const,
    blurb: "Six ConnectHub devices across three warehouse zones, managed from a single dashboard.",
  },
] as const;

export const B2B_HOME_NEWS = [
  { title: "EnviroWatch now supports SMS alerts for all plans", date: "Apr 2026", href: "/changelog" },
  { title: "New automated weekly report format with trend charts", date: "Mar 2026", href: "/changelog" },
] as const;

export const B2B_HOME_PODCAST = {
  title: "Cold Chain & Beyond",
  episode: "Ep. 08 — Why most food businesses find out about fridge failures too late",
  href: "/resources",
} as const;
