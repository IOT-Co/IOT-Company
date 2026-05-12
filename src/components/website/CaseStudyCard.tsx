"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CaseStudy } from "@/lib/website/projects-data";

interface CaseStudyCardProps {
  project: CaseStudy;
  index?: number;
  featured?: boolean;
  /** `light` matches B2B marketing (white cards on pale backgrounds). Default keeps legacy dark panels. */
  variant?: "dark" | "light";
}

export function CaseStudyCard({ project, index = 0, featured = false, variant = "dark" }: CaseStudyCardProps) {
  const isLight = variant === "light";

  const shell = isLight
    ? "group flex h-full flex-col overflow-hidden b2b-card border border-[#0f172a]/12 bg-white transition-all duration-300 hover:border-[#2563eb]/35"
    : "group flex h-full flex-col overflow-hidden border border-white/8 bg-white/[0.025] transition-all duration-300 hover:border-white/18 hover:bg-white/[0.045]";

  const topBar = isLight
    ? "flex items-center justify-between border-b border-[#0f172a]/10 px-5 py-3"
    : "flex items-center justify-between border-b border-white/6 px-5 py-3";

  const industry = isLight
    ? "text-xs font-semibold uppercase tracking-[0.15em] text-[#2563eb]"
    : "text-xs font-semibold uppercase tracking-[0.15em] text-brand/80";

  const location = isLight ? "text-xs text-[#0f172a]/50" : "text-xs text-white/25";

  const title = isLight
    ? `font-display font-semibold leading-snug text-[#0f172a] transition-colors group-hover:text-[#2563eb] ${
        featured ? "text-xl lg:text-2xl" : "text-base"
      }`
    : `font-display font-semibold leading-snug text-white/88 transition-colors group-hover:text-white ${
        featured ? "text-xl lg:text-2xl" : "text-base"
      }`;

  const body = isLight ? "mt-3 flex-1 text-sm leading-relaxed text-[#0f172a]/70" : "mt-3 flex-1 text-sm leading-relaxed text-white/40";

  const tag = isLight
    ? "rounded-md bg-[#dbeafe]/80 px-2 py-0.5 text-[10px] text-[#0f172a]/65"
    : "rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-white/35";

  const divider = isLight ? "mt-4 border-t border-[#0f172a]/10 pt-4" : "mt-4 border-t border-white/6 pt-4";

  const highlight = isLight ? "text-xs font-medium text-[#2563eb]" : "text-xs font-medium text-brand/80";

  const meta = isLight ? "text-xs text-[#0f172a]/45" : "text-xs text-white/25";

  const arrow = isLight
    ? "h-3.5 w-3.5 text-[#0f172a]/30 transition-transform group-hover:translate-x-1 group-hover:text-[#2563eb]"
    : "h-3.5 w-3.5 text-white/20 transition-transform group-hover:translate-x-1 group-hover:text-brand";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="h-full"
    >
      <Link href={`/projects/${project.slug}`} className={shell}>
        {/* Top: industry + location */}
        <div className={topBar}>
          <span className={industry}>{project.industry}</span>
          <span className={location}>{project.location}</span>
        </div>

        <div className={`flex flex-1 flex-col p-5 ${featured ? "lg:p-7" : ""}`}>
          <h3 className={title}>{project.title}</h3>

          <p className={body}>{project.problem.slice(0, featured ? 180 : 110)}…</p>

          {/* Sensors used — small tags */}
          {featured && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.sensors.slice(0, 4).map((s) => (
                <span key={s} className={tag}>
                  {s}
                </span>
              ))}
            </div>
          )}

          {/* Result highlight */}
          <div className={divider}>
            <p className={highlight}>{project.highlight}</p>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className={meta}>{project.assetType}</span>
            <ArrowRight className={arrow} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
