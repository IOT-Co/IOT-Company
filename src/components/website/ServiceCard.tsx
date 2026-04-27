"use client";

import { motion } from "framer-motion";
import { ArrowRight, Radio, BarChart2, Wrench, Cpu, GraduationCap, FlaskConical, Cog, ScanLine } from "lucide-react";
import type { Service } from "@/lib/website/services-data";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "monitoring-programs": Radio,
  "data-visualization": BarChart2,
  "iot-connectivity": Cpu,
  "calibration": ScanLine,
  "repairs": Wrench,
  "ndt-services": FlaskConical,
  "pipe-inspection": ScanLine,
  "structural-engineering": Cog,
  "municipal-engineering": Cog,
  "construction-inspection": Cog,
  "management-consulting": BarChart2,
  "process-control": Cpu,
  "machine-control": Cog,
  "control-panels": Cpu,
  "instrumentation-panels": Cpu,
  "monitoring-training": GraduationCap,
  "ndt-training": GraduationCap,
};

interface ServiceCardProps {
  service: Service;
  index?: number;
}

export function ServiceCard({ service, index = 0 }: ServiceCardProps) {
  const Icon = ICON_MAP[service.id] ?? Wrench;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="group flex flex-col rounded-2xl border border-white/8 bg-white/[0.025] p-6 transition-all duration-300 hover:border-white/18 hover:bg-white/[0.045]"
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-white/45 transition-colors group-hover:border-white/25 group-hover:text-white/75">
          <Icon className="h-4 w-4" />
        </div>
        <ArrowRight className="h-4 w-4 text-white/15 transition-all group-hover:translate-x-0.5 group-hover:text-brand" />
      </div>

      <h3 className="font-display text-sm font-semibold text-white/82 transition-colors group-hover:text-white">
        {service.name}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-white/38">
        {service.description}
      </p>

      {service.items && (
        <ul className="mt-4 space-y-1.5 border-t border-white/6 pt-4">
          {service.items.slice(0, 3).map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs text-white/30">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white/25" />
              {item}
            </li>
          ))}
          {service.items.length > 3 && (
            <li className="text-xs text-white/20">+{service.items.length - 3} more</li>
          )}
        </ul>
      )}
    </motion.div>
  );
}
