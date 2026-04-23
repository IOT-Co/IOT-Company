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
    body: "Piezometers, inclinometers, tiltmeters, strain, crack, and loggers—mixed per project.",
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
          description="TESTOGAUGE connects heterogeneous instrumentation into a single monitoring fabric—designed for mixed fleets, not one-SKU dashboards."
        />
        <StaggerContainer className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s) => (
            <StaggerItem key={s.title}>
              <div className="flex h-full flex-col rounded-2xl border border-border/80 bg-surface/85 p-6 shadow-card backdrop-blur-sm">
                <s.icon
                  className="h-6 w-6 text-accent"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <h3 className="mt-4 font-display text-base font-semibold text-foreground">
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
