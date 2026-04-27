"use client";

import { motion } from "framer-motion";

interface Stat {
  value: string;
  label: string;
  suffix?: string;
}

const STATS: Stat[] = [
  { value: "2,400+", label: "Monitoring nodes deployed" },
  { value: "99.7%", label: "Platform uptime" },
  { value: "40+", label: "Countries served" },
  { value: "18", label: "Industry sectors" },
];

interface StatsRowProps {
  stats?: Stat[];
  dark?: boolean;
  className?: string;
}

export function StatsRow({ stats = STATS, dark = false, className = "" }: StatsRowProps) {
  return (
    <div
      className={`border-y ${dark ? "border-white/10 bg-white/[0.03]" : "border-border bg-surface/40"} ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-0 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`border-r px-6 py-8 last:border-r-0 ${
                dark ? "border-white/10" : "border-border"
              } even:border-r-0 lg:even:border-r`}
            >
              <p
                className={`font-display text-3xl font-bold tracking-tight sm:text-4xl ${
                  dark ? "text-white" : "text-foreground"
                }`}
              >
                {stat.value}
              </p>
              <p
                className={`mt-1 text-sm ${dark ? "text-white/55" : "text-muted"}`}
              >
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
