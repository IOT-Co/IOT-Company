export type B2BProductFilter =
  | "all"
  | "environmental"
  | "hardware"
  | "connectivity"
  | "software";

export const B2B_SENSOR_FILTERS: { id: B2BProductFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "environmental", label: "Environmental" },
  { id: "hardware", label: "Hardware" },
  { id: "connectivity", label: "Connectivity" },
  { id: "software", label: "Platform" },
] as const;

export type B2BProductItem = {
  name: string;
  desc: string;
  filter: B2BProductFilter | B2BProductFilter[];
  /** Links to /products/[slug] when set */
  slug?: string;
};

export const B2B_MONITORING_PRODUCTS: B2BProductItem[] = [
  { name: "EnviroSense Monitor", desc: "Temperature, humidity & pressure. WiFi-connected, wall-mountable.", filter: ["environmental", "hardware"], slug: "envirosense" },
  { name: "TempProbe WP", desc: "Waterproof stainless steel temperature probe. IP68 rated.", filter: ["environmental", "hardware"], slug: "tempprobe-wp" },
  { name: "FreezeGuard Sensor", desc: "Low-temperature specialist rated to −40°C for deep-freeze monitoring.", filter: ["environmental", "hardware"], slug: "freezeguard" },
  { name: "AirQuality Node", desc: "CO₂, VOC, PM2.5, temperature & humidity in one compact unit.", filter: ["environmental", "hardware"], slug: "airquality-node" },
  { name: "ConnectHub Gateway", desc: "Multi-sensor WiFi gateway. Up to 8 probe inputs, 72-hour buffer.", filter: ["connectivity", "hardware"], slug: "connecthub" },
  { name: "ConnectHub LTE", desc: "LTE-M cellular gateway for sites without reliable WiFi. SIM included.", filter: ["connectivity", "hardware"], slug: "connecthub-lte" },
  { name: "EnviroWatch Platform", desc: "Cloud dashboard, alerts, reports, and multi-location management.", filter: "software", slug: "envirowatch-platform" },
];

export const B2B_PROCESS_PRODUCTS: B2BProductItem[] = [
  { name: "Temperature monitoring", desc: "Ambient air, surface contact, and immersion probes.", filter: "environmental" },
  { name: "Humidity monitoring", desc: "Relative humidity sensing for climate-controlled spaces.", filter: "environmental" },
  { name: "Pressure monitoring", desc: "Barometric pressure for environmental context.", filter: "environmental" },
  { name: "Device health monitoring", desc: "Online/offline status, battery, and signal strength.", filter: "hardware" },
  { name: "Alert notifications", desc: "Email, SMS, and webhook delivery for threshold breaches.", filter: "software" },
  { name: "Compliance reports", desc: "Daily and weekly PDF/CSV reports for audits.", filter: "software" },
];
