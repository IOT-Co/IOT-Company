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
          description="TESTOGAUGE combines disciplined instrumentation with logging and delivery practices that respect how serious projects are run."
        />
        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          {TECH_PREVIEW_PILLARS.map((pillar, i) => {
            const Icon = icons[i] ?? Cpu;
            return (
              <FadeInView key={pillar.title} delay={i * 0.06}>
                <article className="flex h-full flex-col tg-card p-6">
                  <Icon
                    className="h-8 w-8 text-accent"
                    strokeWidth={1.25}
                    aria-hidden
                  />
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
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
