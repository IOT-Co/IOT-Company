"use client";

import { FadeInView, useReducedMotionAfterMount } from "@/components/ui/Motion";
import { motion } from "framer-motion";

type SolutionSectionProps = {
  title: string;
  description: string;
  bullets: string[];
  reverse?: boolean;
};

export function SolutionSection({
  title,
  description,
  bullets,
  reverse = false,
}: SolutionSectionProps) {
  const reduce = useReducedMotionAfterMount();

  return (
    <FadeInView>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={reverse ? "lg:order-2" : undefined}>
          <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h3>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {description}
          </p>
          <ul className="mt-6 space-y-3 text-sm text-muted sm:text-base">
            {bullets.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <motion.div
          className={`relative aspect-[4/3] overflow-hidden rounded-xl border border-[#2563eb]/20 bg-gradient-to-br from-[#dbeafe]/60 via-[#f0f6ff] to-white ${reverse ? "lg:order-1" : ""}`}
          aria-hidden
          initial={reduce ? false : { opacity: 0.85, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Sensor network SVG visualization */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 480 360" preserveAspectRatio="xMidYMid meet" aria-hidden>
            {/* Grid lines */}
            {[60,120,180,240,300,360,420].map(x => (
              <line key={`vg${x}`} x1={x} y1="0" x2={x} y2="360" stroke="rgba(37,99,235,0.06)" strokeWidth="1" />
            ))}
            {[60,120,180,240,300].map(y => (
              <line key={`hg${y}`} x1="0" y1={y} x2="480" y2={y} stroke="rgba(37,99,235,0.06)" strokeWidth="1" />
            ))}
            {/* Trend line */}
            <path d="M 30 270 C 80 250, 120 200, 160 190 S 230 170, 270 155 S 360 130, 420 120" fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            {/* Data point dots */}
            {[[80,248],[160,188],[240,162],[320,138],[420,122]].map(([cx,cy],i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="10" fill="#60a5fa" opacity="0.15" />
                <circle cx={cx} cy={cy} r="5" fill="#2563eb" opacity="0.8" />
              </g>
            ))}
            {/* Status cards */}
            <rect x="24" y="24" width="120" height="48" rx="8" fill="white" opacity="0.9" />
            <rect x="24" y="24" width="120" height="48" rx="8" fill="none" stroke="rgba(37,99,235,0.2)" strokeWidth="1" />
            <circle cx="42" cy="48" r="5" fill="#60a5fa" />
            <rect x="54" y="38" width="72" height="6" rx="3" fill="#0f172a" opacity="0.25" />
            <rect x="54" y="50" width="48" height="5" rx="2.5" fill="#2563eb" opacity="0.18" />
            <rect x="260" y="24" width="120" height="48" rx="8" fill="white" opacity="0.9" />
            <rect x="260" y="24" width="120" height="48" rx="8" fill="none" stroke="rgba(37,99,235,0.2)" strokeWidth="1" />
            <circle cx="278" cy="48" r="5" fill="#60a5fa" />
            <rect x="290" y="38" width="72" height="6" rx="3" fill="#0f172a" opacity="0.25" />
            <rect x="290" y="50" width="48" height="5" rx="2.5" fill="#2563eb" opacity="0.18" />
            {/* Alert indicator */}
            <rect x="142" y="280" width="196" height="52" rx="8" fill="white" opacity="0.9" />
            <rect x="142" y="280" width="196" height="52" rx="8" fill="none" stroke="rgba(37,99,235,0.2)" strokeWidth="1" />
            <circle cx="165" cy="306" r="7" fill="#60a5fa" opacity="0.3" />
            <circle cx="165" cy="306" r="3.5" fill="#2563eb" />
            <rect x="180" y="296" width="112" height="6" rx="3" fill="#0f172a" opacity="0.22" />
            <rect x="180" y="308" width="82" height="5" rx="2.5" fill="#2563eb" opacity="0.16" />
          </svg>
          {/* Top accent */}
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2563eb] to-[#60a5fa]" />
        </motion.div>
      </div>
    </FadeInView>
  );
}
