"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerContainer, StaggerItem } from "@/components/ui/Motion";

const bullets = [
  {
    title: "Flexible by project",
    body: "Each program carries its own device mix, thresholds, and reporting cadence.",
  },
  {
    title: "Multi-sensor native",
    body: "Charts and widgets resolve from device-type configuration—extend without redesigning the shell.",
  },
  {
    title: "Custom workflows",
    body: "Alert rules, acknowledgement paths, and review gates adapt to owner and regulator expectations.",
  },
  {
    title: "Scaling networks",
    body: "Add loggers, channels, and structures as the site evolves from pilot to production monitoring.",
  },
];

export function CustomizabilitySection() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Configuration"
          title="Modular. Configurable. Built to expand."
          description="The platform is built for flexibility: new EnviroWatch device types plug in through shared sensor profiles, device types, and chart mappings."
        />
        <StaggerContainer className="mt-14 grid gap-6 md:grid-cols-2">
          {bullets.map((b) => (
            <StaggerItem key={b.title}>
              <div className="group relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-wash-mid to-transparent p-8 transition-shadow duration-200 hover:shadow-[0_4px_24px_rgba(37,99,235,0.08)]">
                <div className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-[#2563eb] to-[#60a5fa] opacity-60" aria-hidden />
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {b.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {b.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
