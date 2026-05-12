"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { B2BBreadcrumb } from "@/components/b2b-marketing/B2BBreadcrumb";
import { B2BCTABanner } from "@/components/b2b-marketing/B2BCTABanner";
import { B2BSection } from "@/components/b2b-marketing/B2BSection";
import { CaseStudyCard } from "@/components/website/CaseStudyCard";
import { CASE_STUDIES } from "@/lib/website/projects-data";

const FILTERS = [
  "All",
  "Restaurants",
  "Pharmacies",
  "Warehouses",
  "Server Rooms",
  "Greenhouses",
  "Cold Chain",
];

export default function ProjectsPage() {
  const [activeFilter, setActiveFilter] = useState("All");

  const filtered =
    activeFilter === "All"
      ? CASE_STUDIES
      : CASE_STUDIES.filter(
          (cs) =>
            cs.industry.toLowerCase().includes(activeFilter.toLowerCase()) ||
            cs.tags.some((t) => t.toLowerCase().includes(activeFilter.toLowerCase())),
        );

  return (
    <>
      <B2BBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />

      <B2BSection variant="surface" pad="lg" className="relative overflow-hidden border-b border-[#0f172a]/10">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #ffffff 0%, transparent 55%), radial-gradient(circle at 72% 18%, rgba(96,165,250,0.18) 0, transparent 46%)",
          }}
        />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2563eb]">Projects &amp; case studies</p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="mt-4 max-w-3xl font-[family-name:var(--font-b2b-display)] text-3xl font-semibold leading-tight tracking-tight text-[#0f172a] sm:text-4xl lg:text-5xl"
          >
            Proven in the field
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-[#0f172a]/75 sm:text-lg"
          >
            Real-world results from commercial monitoring programs — restaurants, pharmacies, warehouses, server rooms, greenhouses, and more.
          </motion.p>
        </div>
      </B2BSection>

      <div className="sticky top-16 z-40 border-b border-[#0f172a]/10 bg-[#f8fafc]/95 backdrop-blur-md supports-[backdrop-filter]:bg-[#f8fafc]/88">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setActiveFilter(f)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors duration-200 ${
                  activeFilter === f
                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                    : "border-[#0f172a]/15 bg-white text-[#0f172a]/75 hover:border-[#2563eb]/35"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <B2BSection variant="warm" pad="md">
        <p className="mb-6 text-xs font-medium uppercase tracking-wider text-[#0f172a]/50">
          {filtered.length} project{filtered.length !== 1 ? "s" : ""}
        </p>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cs, i) => (
            <CaseStudyCard key={cs.id} project={cs} index={i} variant="light" />
          ))}
        </div>
      </B2BSection>

      <B2BCTABanner
        title="Have a project in mind?"
        subtitle="Share your asset type, risk drivers, and monitoring goals. We will design a system that delivers defensible data."
        primary={{ label: "Request a quote", href: "/contact?topic=quote" }}
        secondary={{ label: "Explore industries", href: "/industries" }}
      />
    </>
  );
}
