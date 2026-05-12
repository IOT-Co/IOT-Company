import { TECH_PREVIEW_PILLARS } from "@/lib/constants";
import { FadeInView } from "@/components/ui/Motion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  Activity,
  BarChart3,
  Cpu,
  Radio,
  ShieldCheck,
} from "lucide-react";

const icons = [Cpu, Radio, ShieldCheck, Activity, BarChart3] as const;

export function TechnologyPreview() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Monitoring intelligence"
          title="Field truth, engineered into visibility"
          description="EnviroWatch combines precise environmental sensors with reliable data delivery and alerting practices built for commercial operations."
        />
        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          {TECH_PREVIEW_PILLARS.map((pillar, i) => {
            const Icon = icons[i] ?? Cpu;
            return (
              <FadeInView key={pillar.title} delay={i * 0.06}>
                <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface p-6 shadow-card transition-shadow duration-200 hover:shadow-[0_4px_20px_rgba(37,99,235,0.1)]">
                  <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2563eb] to-[#60a5fa]" aria-hidden />
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#dbeafe]">
                    <Icon
                      className="h-5 w-5 text-[#2563eb]"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold tracking-tight text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pillar.description}
                  </p>
                </article>
              </FadeInView>
            );
          })}
        </div>
      </div>
    </section>
  );
}
