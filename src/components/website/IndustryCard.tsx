"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Zap, Gauge, Anchor, Train, Building2, HardHat, Leaf } from "lucide-react";
import type { Industry } from "@/lib/website/industries";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "energy-renewable": Zap,
  "oil-gas": Gauge,
  "ports-marine": Anchor,
  "transportation": Train,
  "infrastructure": Building2,
  "mining-manufacturing": HardHat,
  "environment-geohazards": Leaf,
};

interface IndustryCardProps {
  industry: Industry;
  index?: number;
  variant?: "row" | "grid";
}

export function IndustryCard({ industry, index = 0, variant = "grid" }: IndustryCardProps) {
  const Icon = ICONS[industry.slug] ?? Zap;
  const num = String(index + 1).padStart(2, "0");

  if (variant === "row") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-20px" }}
        transition={{ duration: 0.4, delay: index * 0.06 }}
      >
        <Link
          href={`/industries/${industry.slug}`}
          className="group flex items-center gap-6 border-b border-[#0f172a]/10 py-5 transition-colors hover:border-[#2563eb]/25"
        >
          <span className="w-8 shrink-0 font-mono text-xs text-[#0f172a]/40">{num}</span>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0f172a]/12 text-[#0f172a]/55 transition-colors group-hover:border-[#2563eb]/35 group-hover:text-[#2563eb]">
            <Icon className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-[#0f172a] transition-colors group-hover:text-[#2563eb]">
              {industry.name}
            </span>
            <span className="block truncate text-xs text-[#0f172a]/55">
              {industry.subIndustries.slice(0, 3).map((s) => s.name).join(" · ")}
            </span>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#0f172a]/30 transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#2563eb]" />
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
    >
      <Link
        href={`/industries/${industry.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#0f172a]/12 bg-white p-6 transition-all duration-300 hover:border-[#2563eb]/35 hover:shadow-md"
      >
        <div className="mb-5 flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#0f172a]/12 text-[#0f172a]/60 transition-colors group-hover:border-[#2563eb]/35 group-hover:text-[#2563eb]">
            <Icon className="h-[18px] w-[18px]" />
          </div>
          <span className="font-mono text-xs text-[#0f172a]/35">{num}</span>
        </div>

        <h3 className="font-display text-base font-semibold text-[#0f172a] transition-colors group-hover:text-[#2563eb]">
          {industry.name}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-[#0f172a]/65">{industry.tagline}</p>

        <div className="mt-5 flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {industry.subIndustries.slice(0, 2).map((sub) => (
              <span
                key={sub.id}
                className="rounded-md bg-[#dbeafe]/80 px-2 py-0.5 text-[10px] text-[#0f172a]/65"
              >
                {sub.name}
              </span>
            ))}
          </div>
          <ArrowRight className="h-4 w-4 text-[#0f172a]/30 transition-all group-hover:translate-x-0.5 group-hover:text-[#2563eb]" />
        </div>
      </Link>
    </motion.div>
  );
}
