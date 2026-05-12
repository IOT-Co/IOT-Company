"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { MarketingDarkHero } from "@/components/marketing/MarketingDarkHero";
import { CTASection } from "@/components/website/CTASection";
import { SectionLabel } from "@/components/website/SectionLabel";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";

const PRODUCT_CATEGORIES = [
  {
    id: "sensors",
    label: "Environmental Sensors",
    color: "#2563eb",
    description: "Commercial-grade temperature, humidity, and air quality sensors for every indoor environment.",
    products: [
      { name: "EnviroSense Monitor", desc: "Combined temperature and humidity sensor, ±0.3°C accuracy, WiFi-connected", slug: "envirosense" },
      { name: "TempProbe WP", desc: "Waterproof external probe for walk-in fridges, freezers, and cold storage", slug: "tempprobe-wp" },
      { name: "FreezeGuard Sensor", desc: "Low-temperature specialist rated to −40°C for deep-freeze monitoring", slug: "freezeguard" },
      { name: "AirQuality Node", desc: "CO₂, VOC, PM2.5, temperature, and humidity in one compact unit", slug: "airquality-node" },
      { name: "DualZone Sensor", desc: "Monitors two independent temperature zones from a single device" },
      { name: "WallMount Pro", desc: "Flush-mount sensor for server rooms and climate-controlled offices" },
      { name: "ExternalProbe Kit", desc: "3 m stainless probe for refrigerated display cases and deli counters" },
      { name: "GreenSense T/H", desc: "Greenhouse-grade sensor with UV-stabilised housing for grow facilities" },
    ],
  },
  {
    id: "connectivity",
    label: "Connectivity & Gateways",
    color: "#2563eb",
    description: "Plug-and-play gateways that connect your sensors to the EnviroWatch cloud — no IT involvement required.",
    products: [
      { name: "ConnectHub Gateway", desc: "WiFi gateway connects up to 8 sensors per site with 72-hour offline buffer", slug: "connecthub" },
      { name: "ConnectHub LTE", desc: "Built-in LTE-M for sites without reliable WiFi — includes SIM card", slug: "connecthub-lte" },
      { name: "ConnectHub LoRa Plus", desc: "Long-range LoRaWAN gateway for warehouses and multi-building campuses" },
      { name: "SiteRepeater", desc: "Wireless range extender for large floor plans and basement deployments" },
      { name: "MultiSite Hub", desc: "Centrally managed hub supporting up to 5 locations from one device" },
      { name: "USB DataBridge", desc: "Direct USB export for facilities without internet connectivity" },
    ],
  },
  {
    id: "software",
    label: "Software & Platform",
    color: "#60a5fa",
    description: "Cloud monitoring platform with real-time dashboards, intelligent alerts, and compliance-ready reporting.",
    subCategories: [
      {
        name: "Monitoring & Alerts",
        products: [
          { name: "Live Dashboard", desc: "Real-time sensor readings across all locations on one screen" },
          { name: "Smart Alert Engine", desc: "Configurable Green/Amber/Red thresholds with SMS, email, and push delivery" },
          { name: "Escalation Rules", desc: "Multi-tier escalation — notify backup contacts if primary doesn't acknowledge" },
          { name: "Predictive Alerts", desc: "Rate-of-change detection flags slow drifts before limits are breached" },
        ],
      },
      {
        name: "Compliance & Reporting",
        products: [
          { name: "HACCP Report Builder", desc: "Auto-generated daily/weekly temperature logs formatted for food safety audits" },
          { name: "Pharmacy Compliance Pack", desc: "WHO PQS and USP 1079-aligned temperature reports for regulatory submission" },
          { name: "Scheduled PDF Reports", desc: "Automatic delivery to compliance officers on a daily, weekly, or monthly cadence" },
          { name: "Audit Export", desc: "Full sensor history export in CSV or XLSX with calibration certificates attached" },
        ],
      },
      {
        name: "Management & Integrations",
        products: [
          { name: "Multi-Location Manager", desc: "Manage unlimited sites from one account with role-based access control" },
          { name: "API & Webhooks", desc: "Push sensor data to any third-party system via REST API or webhook" },
          { name: "Mobile App", desc: "iOS and Android app with live readings, alert acknowledgement, and history" },
          { name: "White-Label Option", desc: "Branded portal for service providers managing client monitoring programs" },
        ],
      },
    ],
  },
  {
    id: "accessories",
    label: "Accessories & Supplies",
    color: "#0f172a",
    description: "Mounting hardware, calibration tools, and replacement parts to keep your monitoring network running.",
    products: [
      { name: "Magnetic Mount Kit", desc: "Adhesive and magnetic mounts for sensor installation on any surface" },
      { name: "DIN Rail Bracket", desc: "Panel-mount bracket for server room and electrical cabinet sensors" },
      { name: "Calibration Certificate", desc: "NIST-traceable calibration certificate with annual renewal option" },
      { name: "Replacement Battery Pack", desc: "Pre-charged CR123A and AA packs for field sensor replacement" },
      { name: "Weatherproof Enclosure", desc: "IP66 outdoor enclosure for external sensor deployments" },
      { name: "Probe Extension Cable", desc: "5 m shielded extension cable for hard-to-reach cold zones" },
    ],
  },
];

export default function ProductsPage() {
  return (
    <>
      {/* Hero */}
      <MarketingDarkHero
        imageSrc={IOT_IMAGES.circuitSensors}
        imageAlt="Industrial sensors and electronic instrumentation hardware"
      >
        <SectionLabel variant="onLight">Products</SectionLabel>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-5 font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl lg:text-6xl"
        >
          The complete sensing stack
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="mt-5 max-w-xl text-lg leading-relaxed text-[#0f172a]/75"
        >
          Temperature and humidity sensors, plug-and-play gateways, and compliance-ready software — everything you need for a complete commercial monitoring system, up and running in under an hour.
        </motion.p>

        {/* Category nav pills */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38 }}
          className="mt-10 flex flex-wrap gap-2"
        >
          {PRODUCT_CATEGORIES.map((cat) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              className="rounded-lg border border-[#0f172a]/15 bg-white/90 px-4 py-2 text-sm font-medium text-[#0f172a]/75 shadow-sm transition-all hover:border-[#2563eb]/35 hover:bg-white"
            >
              {cat.label.split(" ").slice(0, 2).join(" ")}
            </a>
          ))}
        </motion.div>
      </MarketingDarkHero>

      {/* Product Categories */}
      {PRODUCT_CATEGORIES.map((cat, ci) => (
        <section
          key={cat.id}
          id={cat.id}
          className={`border-t border-[#0f172a]/10 py-20 ${ci % 2 === 0 ? "bg-white" : "bg-[#f8fafc]"}`}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <motion.h2
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="font-display text-3xl font-bold tracking-tight text-[#0f172a] sm:text-4xl"
                >
                  {cat.label}
                </motion.h2>
                <p className="mt-2 max-w-xl text-[#0f172a]/70">{cat.description}</p>
              </div>
              <Link
                href="/contact"
                className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-[#0f172a]/18 bg-white px-4 py-2.5 text-sm font-medium text-[#0f172a] transition-all hover:border-[#2563eb]/40"
              >
                Request datasheet
              </Link>
            </div>

            {"subCategories" in cat && cat.subCategories ? (
              <div className="space-y-10">
                {cat.subCategories.map((sub) => (
                  <div key={sub.name}>
                    <h3 className="mb-4 flex items-center gap-3 font-display text-lg font-semibold text-[#0f172a]/85">
                      <span
                        className="inline-block h-0.5 w-6 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {sub.name}
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {sub.products.map((product, pi) => (
                        <motion.div
                          key={product.name}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.4, delay: pi * 0.05 }}
                          className="group rounded-2xl border border-[#0f172a]/12 bg-white p-4 shadow-sm transition-all hover:border-[#2563eb]/30 hover:shadow-md"
                        >
                          <div
                            className="mb-2 h-0.5 w-6 rounded-full transition-all duration-300 group-hover:w-10"
                            style={{ backgroundColor: cat.color }}
                          />
                          <h4 className="text-sm font-semibold text-[#0f172a]">{product.name}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#0f172a]/65">{product.desc}</p>
                          <Link
                            href="/contact"
                            className="mt-3 block text-xs font-medium text-brand/70 transition-colors hover:text-brand"
                          >
                            Request info →
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {cat.products?.map((product, pi) => {
                  const href = "slug" in product && product.slug
                    ? `/products/${product.slug}`
                    : "/contact";
                  const linkLabel = "slug" in product && product.slug
                    ? "View details →"
                    : "Request info →";
                  return (
                    <motion.div
                      key={product.name}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: pi * 0.05 }}
                      className="group rounded-2xl border border-[#0f172a]/12 bg-white p-4 shadow-sm transition-all hover:border-[#2563eb]/30 hover:shadow-md"
                    >
                      <div
                        className="mb-2 h-0.5 w-6 rounded-full transition-all duration-300 group-hover:w-10"
                        style={{ backgroundColor: cat.color }}
                      />
                      <h4 className="text-sm font-semibold text-[#0f172a]">{product.name}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#0f172a]/65">{product.desc}</p>
                      <Link
                        href={href}
                        prefetch={false}
                        className="mt-3 block text-xs font-medium text-brand/70 transition-colors hover:text-brand"
                      >
                        {linkLabel}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ))}

      {/* Alert Spotlight */}
      <section className="border-t border-[#0f172a]/10 bg-[#f1f5f9] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            <div>
              <SectionLabel variant="onLight">Smart Alerts</SectionLabel>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-4 font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl"
              >
                Real-time alerts.<br />Zero missed events.
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 text-lg leading-relaxed text-[#0f172a]/72"
              >
                EnviroWatch combines configurable threshold logic, rate-of-change detection, and automated multi-channel notification to protect inventory and operations before incidents escalate.
              </motion.p>
              <ul className="mt-8 space-y-3">
                {[
                  "Green / Amber / Red thresholds per sensor and per location",
                  "SMS, email, and push notifications in under 5 minutes",
                  "Escalation chains if alerts go unacknowledged",
                  "Predictive alerts on rate-of-change before limits are breached",
                  "Live alert dashboard with full acknowledgement history",
                  "Regulator-ready audit trail for every alert event",
                ].map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    className="flex items-start gap-3 text-sm text-[#0f172a]/75"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    {item}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0f172a] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2563eb]"
                >
                  See alerts in action →
                </Link>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="rounded-3xl border border-[#0f172a]/12 bg-white p-8 shadow-sm"
            >
              <div className="mb-6 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a]/45">Alert Status</p>
                <span className="flex items-center gap-1.5 text-xs text-brand">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
                  Live
                </span>
              </div>
              {[
                { level: "RED", asset: "Walk-in freezer — Zone A", value: "−12 °C → −4 °C", status: "ACTIVE" },
                { level: "AMBER", asset: "Medication fridge — Pharmacy 2", value: "6.8 °C (limit 6 °C)", status: "MONITORING" },
                { level: "GREEN", asset: "Server room — Rack 3", value: "22.1 °C", status: "OK" },
                { level: "GREEN", asset: "Produce cold room — Main", value: "3.4 °C", status: "OK" },
              ].map((alert, i) => (
                <motion.div
                  key={alert.asset}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12 }}
                  className="mb-3 flex items-center justify-between rounded-xl border border-[#0f172a]/10 bg-[#f8fafc] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        alert.level === "RED" ? "bg-danger animate-pulse"
                          : alert.level === "AMBER" ? "bg-warning animate-pulse"
                          : "bg-success"
                      }`}
                    />
                    <div>
                      <p className="text-xs font-medium text-[#0f172a]">{alert.asset}</p>
                      <p className="text-[10px] text-[#0f172a]/50">{alert.value}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      alert.level === "RED" ? "bg-danger/20 text-danger"
                        : alert.level === "AMBER" ? "bg-warning/20 text-warning"
                        : "bg-success/10 text-success"
                    }`}
                  >
                    {alert.status}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <CTASection
        heading="Request a product datasheet"
        subheading="Our technical team will match the right sensors and systems to your monitoring requirements."
        primaryLabel="Contact Technical Sales"
        secondaryLabel="View Services"
        secondaryHref="/services"
      />
    </>
  );
}
