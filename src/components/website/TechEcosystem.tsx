"use client";

import { motion } from "framer-motion";
import { Radio, Wifi, Monitor, Wrench } from "lucide-react";
import { SectionLabel } from "./SectionLabel";

const LAYERS = [
  {
    number: "01",
    title: "Edge Devices",
    subtitle: "Sensors & Instruments",
    Icon: Radio,
    description:
      "Vibrating wire, MEMS, and digital sensors for strain, pressure, displacement, tilt, temperature, flow, and vibration in the most demanding industrial environments.",
    items: ["Structural sensors", "Geotechnical sensors", "Industrial instruments", "GNSS / GPS arrays"],
  },
  {
    number: "02",
    title: "Connectivity",
    subtitle: "Networks & Gateways",
    Icon: Wifi,
    description:
      "Multi-protocol wireless and wired infrastructure bringing data from field sensors to the cloud reliably, securely, and at scale.",
    items: ["LoRaWAN networks", "LTE-M / NB-IoT", "Satellite uplink", "Industrial Ethernet"],
  },
  {
    number: "03",
    title: "Software",
    subtitle: "Platforms & Applications",
    Icon: Monitor,
    description:
      "Cloud-based monitoring platform with real-time dashboards, configurable threshold alert engine, automated reporting, and AI-assisted anomaly detection.",
    items: ["IoT platform", "SHM dashboards", "Alert management", "Digital twin"],
  },
  {
    number: "04",
    title: "Solutions",
    subtitle: "Services & Systems",
    Icon: Wrench,
    description:
      "Complete turnkey solutions — instrumentation, connectivity, software, and engineering — delivered as integrated programmes or individual components.",
    items: ["Early warning systems", "Monitoring programs", "NDT inspection", "Engineering services"],
  },
];

export function TechEcosystem() {
  return (
    <section className="border-t border-white/8 bg-[#060d1f] py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionLabel variant="white">Technology</SectionLabel>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl"
            >
              From sensor to decision
            </motion.h2>
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="max-w-xs text-sm leading-relaxed text-white/40 sm:text-right"
          >
            A complete four-layer stack — delivered as integrated systems or individual components.
          </motion.p>
        </div>

        {/* Desktop: horizontal steps */}
        <div className="hidden gap-0 lg:grid lg:grid-cols-4">
          {LAYERS.map((layer, i) => (
            <motion.div
              key={layer.number}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
              className="group relative border-l border-white/8 px-6 py-6 first:border-l-0 first:pl-0"
            >
              {/* Connector dot */}
              <div className="absolute -left-1.5 top-6 hidden h-3 w-3 rounded-full border border-white/20 bg-[#060d1f] group-first:hidden lg:block" />

              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/40">
                  <layer.Icon className="h-3.5 w-3.5" />
                </div>
                <span className="font-mono text-xs text-white/20">{layer.number}</span>
              </div>

              <h3 className="font-display text-lg font-semibold text-white">{layer.title}</h3>
              <p className="text-xs text-white/35">{layer.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/40">{layer.description}</p>

              <ul className="mt-4 space-y-1.5">
                {layer.items.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-white/30">
                    <span className="h-px w-3 bg-brand/50" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Mobile: stacked */}
        <div className="space-y-4 lg:hidden">
          {LAYERS.map((layer, i) => (
            <motion.div
              key={layer.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="rounded-2xl border border-white/8 bg-white/[0.02] p-5"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/40">
                  <layer.Icon className="h-3.5 w-3.5" />
                </div>
                <div>
                  <span className="font-display text-sm font-semibold text-white">{layer.title}</span>
                  <span className="ml-2 text-xs text-white/30">{layer.subtitle}</span>
                </div>
                <span className="ml-auto font-mono text-xs text-white/15">{layer.number}</span>
              </div>
              <p className="text-sm leading-relaxed text-white/38">{layer.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
