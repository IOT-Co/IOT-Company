"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/Motion";
import { Activity, Bell, Cpu, FileText, Radio } from "lucide-react";

const steps = [
  {
    title: "Field devices",
    body: "EnviroSense monitors, TempProbe WP, ConnectHub gateways—mixed per location and zone.",
    icon: Cpu,
  },
  {
    title: "Acquisition",
    body: "Time-synced capture, edge buffering, and resilient uplink to the platform core.",
    icon: Radio,
  },
  {
    title: "Dashboard",
    body: "One command center: KPIs, adaptive charts, and device-type-aware modules.",
    icon: Activity,
  },
  {
    title: "Alerts",
    body: "Threshold logic keyed to sensor physics—not a single generic alarm template.",
    icon: Bell,
  },
  {
    title: "Reports",
    body: "Engineering exports, audit trails, and stakeholder-ready summaries.",
    icon: FileText,
  },
];

export function UnifiedPlatformSection() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Unified platform"
          title="One ecosystem. Every sensor class."
          description="EnviroWatch connects all your environmental sensors into a single monitoring platform—designed for multi-location businesses, not single-room installs."
        />
        <StaggerContainer className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <StaggerItem key={s.title}>
              <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface/85 p-6 shadow-card backdrop-blur-sm">
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{ background: `linear-gradient(to right, #2563eb ${i * 20}%, #60a5fa ${50 + i * 10}%, transparent)` }}
                  aria-hidden
                />
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-[#2563eb]/20 bg-[#dbeafe]">
                  <s.icon
                    className="h-4.5 w-4.5 text-[#2563eb]"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#2563eb]">
                  Step {i + 1}
                </p>
                <h3 className="mt-1.5 font-display text-base font-semibold text-foreground">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {s.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
