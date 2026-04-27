"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { MarketingDarkHero } from "@/components/marketing/MarketingDarkHero";
import { CTASection } from "@/components/website/CTASection";
import { SectionLabel } from "@/components/website/SectionLabel";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";

const PRODUCT_CATEGORIES = [
  {
    id: "geotechnical",
    label: "Geotechnical & Structural Sensors",
    color: "#F5A623",
    description: "Engineering-grade instrumentation for geotechnical, structural, and civil monitoring programs.",
    products: [
      { name: "Piezometers", desc: "Vibrating wire and digital pore pressure measurement" },
      { name: "Inclinometers", desc: "Borehole and in-place lateral deformation sensors" },
      { name: "Tiltmeters", desc: "High-precision structural and slope tilt sensing" },
      { name: "Extensometers", desc: "Rock and soil displacement measurement" },
      { name: "Crack Meters", desc: "Structural crack width and movement monitoring" },
      { name: "Strain Gauges & Strain Meters", desc: "Surface and embedment structural strain sensing" },
      { name: "Load Cells", desc: "Anchor, strut, and pile load measurement" },
      { name: "Settlement Systems", desc: "Liquid-level and magnetic settlement sensors" },
      { name: "Vibration & Overpressure Sensors", desc: "Blast and machine vibration monitoring" },
      { name: "Thermistors", desc: "Embedded and borehole temperature sensing" },
      { name: "Pressure Cells", desc: "Earth and contact pressure measurement" },
      { name: "GNSS / GPS Sensors", desc: "Sub-millimetre surface displacement monitoring" },
      { name: "Grout Monitors", desc: "Grouting pressure and volume monitoring" },
    ],
  },
  {
    id: "industrial",
    label: "Industrial Process Sensors",
    color: "#0ea5e9",
    description: "ATEX / IECEx rated process instrumentation for oil & gas, water, and manufacturing industries.",
    subCategories: [
      {
        name: "Temperature",
        products: [
          { name: "Thermocouple", desc: "Type J, K, T, E for high-temperature process measurement" },
          { name: "RTD (PT100/PT1000)", desc: "High-accuracy resistance temperature detectors" },
          { name: "Temperature Transmitter", desc: "4–20 mA loop-powered HART transmitters" },
          { name: "Temperature Switch", desc: "Process safety high/low temperature trip" },
          { name: "Temperature Gauge", desc: "Local indicating bimetallic and gas-actuated gauges" },
        ],
      },
      {
        name: "Pressure",
        products: [
          { name: "Pressure Transmitter", desc: "Smart HART / FOUNDATION Fieldbus pressure transmitter" },
          { name: "Pressure Gauge", desc: "Bourdon tube glycerine-filled gauges" },
          { name: "Pressure Switch", desc: "Adjustable set-point process trip" },
          { name: "Differential Pressure Gauge", desc: "Filter and flow differential indication" },
        ],
      },
      {
        name: "Flow",
        products: [
          { name: "Ultrasonic Flow Meter", desc: "Clamp-on and inline transit-time flow measurement" },
          { name: "Magnetic Flow Meter", desc: "Electromagnetic flow for conductive liquids" },
          { name: "Variable Area Flow Meter", desc: "Rotameter for local flow indication" },
          { name: "Differential Pressure Transmitter", desc: "Flow from orifice plate, V-cone, or venturi" },
        ],
      },
      {
        name: "Level",
        products: [
          { name: "Hydrostatic Level Transmitter", desc: "Submersible pressure sensor for tank and well level" },
          { name: "Non-contact Level Transmitter", desc: "Radar and ultrasonic for slurry and bulk solids" },
          { name: "Float Level Switch", desc: "Simple high/low level trip for sump and tank" },
        ],
      },
      {
        name: "Controllers & Recorders",
        products: [
          { name: "Programmable Logic Controller", desc: "Siemens S7, Allen-Bradley, and Omron PLC platforms" },
          { name: "Distributed Control System", desc: "Process control DCS for facility-wide integration" },
          { name: "Paperless Recorder", desc: "Multi-channel touchscreen data recorder" },
          { name: "Data Logger & HMI", desc: "Field data acquisition with local HMI display" },
        ],
      },
      {
        name: "Liquid Analysis",
        products: [
          { name: "pH Sensor", desc: "Online process pH measurement" },
          { name: "Chlorine Sensor", desc: "Residual chlorine for water treatment" },
          { name: "Conductivity Sensor", desc: "Inline conductivity and TDS measurement" },
          { name: "Redox / Oxygen Sensor", desc: "ORP and dissolved oxygen measurement" },
        ],
      },
    ],
  },
  {
    id: "connectivity",
    label: "Connectivity & Gateways",
    color: "#8b5cf6",
    description: "Multi-protocol IoT gateways and wireless infrastructure for distributed sensor networks.",
    products: [
      { name: "LoRaWAN Gateways", desc: "Indoor and outdoor multi-channel LoRaWAN network servers" },
      { name: "LTE-M / NB-IoT Modems", desc: "Cellular IoT for remote and low-power deployments" },
      { name: "Satellite IoT Terminals", desc: "Iridium and Inmarsat for off-grid assets" },
      { name: "Industrial Data Loggers", desc: "Multi-channel solar-powered field data acquisition" },
      { name: "Wireless Sensor Nodes", desc: "Battery-powered mesh sensor platforms" },
      { name: "Wired Data Acquisition Units", desc: "RS-485, MODBUS, SDI-12, and analog multiplexers" },
      { name: "Edge Computing Nodes", desc: "Rugged Linux edge nodes for local processing and alerting" },
    ],
  },
  {
    id: "software",
    label: "Software Applications",
    color: "#22c55e",
    description: "Cloud-based monitoring platform and specialised applications for structural, geotechnical, and process monitoring.",
    products: [
      { name: "IoT Monitoring Platform", desc: "Multi-tenant real-time data acquisition, dashboards, and alerts" },
      { name: "Structural Health Monitoring", desc: "SHM application for bridges, buildings, and dams" },
      { name: "Condition Monitoring", desc: "Asset condition and predictive maintenance platform" },
      { name: "Ground Vibration Monitoring", desc: "Blast and traffic vibration analysis with PPV reporting" },
      { name: "Digital Twin", desc: "3D asset model overlaid with live sensor data" },
      { name: "Data Visualisation", desc: "Custom dashboard builder with threshold alert engine" },
      { name: "CSV / XLSX Export", desc: "Scheduled and on-demand data export with QA flags" },
    ],
  },
  {
    id: "ews",
    label: "Early Warning Systems",
    color: "#ef4444",
    description: "Fully integrated early warning systems for landslides, dams, floods, and critical infrastructure.",
    products: [
      { name: "Landslide EWS", desc: "GNSS, inclinometer, and rainfall-correlated slope warning system" },
      { name: "Dam Safety EWS", desc: "Piezometer and seepage network with regulator alert protocols" },
      { name: "Flood Warning Systems", desc: "River level and rainfall sensor networks with siren control" },
      { name: "Mine Tailings EWS", desc: "GISTM-compliant TSF real-time monitoring and alert dispatch" },
      { name: "Structural Alert Platform", desc: "Threshold-based SMS, email, and push notifications" },
      { name: "Emergency Management Integration", desc: "Interface to national emergency management systems" },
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
          className="mt-5 font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl lg:text-6xl"
        >
          The complete sensing stack
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="mt-5 max-w-xl text-lg leading-relaxed text-[#04342c]/75"
        >
          From geotechnical piezometers to industrial process transmitters, connectivity gateways, and software platforms — everything you need for a complete monitoring system.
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
              className="rounded-lg border border-[#04342c]/15 bg-white/90 px-4 py-2 text-sm font-medium text-[#04342c]/75 shadow-sm transition-all hover:border-[#0f6e56]/35 hover:bg-white"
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
          className={`border-t border-[#04342c]/10 py-20 ${ci % 2 === 0 ? "bg-white" : "bg-[#f7faf9]"}`}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <motion.h2
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="font-display text-3xl font-bold tracking-tight text-[#04342c] sm:text-4xl"
                >
                  {cat.label}
                </motion.h2>
                <p className="mt-2 max-w-xl text-[#04342c]/70">{cat.description}</p>
              </div>
              <Link
                href="/contact"
                className="shrink-0 inline-flex items-center gap-2 rounded-lg border border-[#04342c]/18 bg-white px-4 py-2.5 text-sm font-medium text-[#04342c] transition-all hover:border-[#0f6e56]/40"
              >
                Request datasheet
              </Link>
            </div>

            {"subCategories" in cat && cat.subCategories ? (
              <div className="space-y-10">
                {cat.subCategories.map((sub) => (
                  <div key={sub.name}>
                    <h3 className="mb-4 flex items-center gap-3 font-display text-lg font-semibold text-[#04342c]/85">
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
                          className="group rounded-2xl border border-[#04342c]/12 bg-white p-4 shadow-sm transition-all hover:border-[#0f6e56]/30 hover:shadow-md"
                        >
                          <div
                            className="mb-2 h-0.5 w-6 rounded-full transition-all duration-300 group-hover:w-10"
                            style={{ backgroundColor: cat.color }}
                          />
                          <h4 className="text-sm font-semibold text-[#04342c]">{product.name}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#04342c]/65">{product.desc}</p>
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
                {cat.products?.map((product, pi) => (
                  <motion.div
                    key={product.name}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: pi * 0.05 }}
                    className="group rounded-2xl border border-[#04342c]/12 bg-white p-4 shadow-sm transition-all hover:border-[#0f6e56]/30 hover:shadow-md"
                  >
                    <div
                      className="mb-2 h-0.5 w-6 rounded-full transition-all duration-300 group-hover:w-10"
                      style={{ backgroundColor: cat.color }}
                    />
                    <h4 className="text-sm font-semibold text-[#04342c]">{product.name}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#04342c]/65">{product.desc}</p>
                    <Link
                      href="/contact"
                      className="mt-3 block text-xs font-medium text-brand/70 transition-colors hover:text-brand"
                    >
                      Request info →
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}

      {/* EWS Spotlight */}
      <section className="border-t border-[#04342c]/10 bg-[#f1efe8] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center">
            <div>
              <SectionLabel variant="onLight">Early Warning</SectionLabel>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-4 font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl"
              >
                Real-time alerts.<br />Zero missed events.
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 text-lg leading-relaxed text-[#04342c]/72"
              >
                TestoGauge Early Warning Systems combine multi-sensor fusion, configurable threshold logic, and automated multi-channel notification to protect lives and assets before incidents occur.
              </motion.p>
              <ul className="mt-8 space-y-3">
                {[
                  "Risk detection from fused sensor streams",
                  "Configurable Green / Amber / Red threshold levels",
                  "Automated SMS, email, and push notifications",
                  "Client portal with live status and alert history",
                  "Integration with national emergency management systems",
                  "Full audit trail and regulator-ready reporting",
                ].map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    className="flex items-start gap-3 text-sm text-[#04342c]/75"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    {item}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#04342c] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0f6e56]"
                >
                  Request EWS Consultation
                </Link>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="rounded-3xl border border-[#04342c]/12 bg-white p-8 shadow-sm"
            >
              <div className="mb-6 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#04342c]/45">Alert Status</p>
                <span className="flex items-center gap-1.5 text-xs text-brand">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
                  Live
                </span>
              </div>
              {[
                { level: "RED", asset: "Dam crest displacement", value: "42 mm", status: "ACTIVE" },
                { level: "AMBER", asset: "Slope piezometer 7B", value: "3.4 m WT", status: "MONITORING" },
                { level: "GREEN", asset: "Bridge strain — midspan", value: "218 µε", status: "OK" },
                { level: "GREEN", asset: "Tunnel crown settlement", value: "8.2 mm", status: "OK" },
              ].map((alert, i) => (
                <motion.div
                  key={alert.asset}
                  initial={{ opacity: 0, x: 10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12 }}
                  className="mb-3 flex items-center justify-between rounded-xl border border-[#04342c]/10 bg-[#f7faf9] px-4 py-3"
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
                      <p className="text-xs font-medium text-[#04342c]">{alert.asset}</p>
                      <p className="text-[10px] text-[#04342c]/50">{alert.value}</p>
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
