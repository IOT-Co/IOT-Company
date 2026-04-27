import { ContentImageBand } from "@/components/marketing/ContentImageBand";
import { PageHeader } from "@/components/sections/PageHeader";
import { TECH_ECOSYSTEM } from "@/lib/constants";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { FadeInView } from "@/components/ui/Motion";
import type { Metadata } from "next";
import {
  Activity,
  BarChart3,
  Bell,
  Cable,
  Cpu,
  Eye,
  Layers,
} from "lucide-react";

const stepIcons = [
  Cpu,
  Cable,
  Activity,
  Bell,
  Eye,
  BarChart3,
  Layers,
] as const;

export const metadata: Metadata = {
  title: "Technology",
  description:
    "Sensors, acquisition, logging, monitoring workflows, data visibility, and engineering interpretation—the TESTOGAUGE monitoring ecosystem.",
};

export default function TechnologyPage() {
  return (
    <>
      <PageHeader
        variant="split"
        imageSrc={IOT_IMAGES.dataCenter}
        imageAlt="Server racks and telemetry data infrastructure"
        title="The monitoring ecosystem"
        description="A linear view of how field measurements become engineering judgment—without pretending instrumentation is magic."
      />
      <ContentImageBand
        imageSrc={IOT_IMAGES.circuitSensors}
        imageAlt="Electronic sensors and circuit boards for instrumentation"
        title="Acquisition through to operations"
        description="Edge logging, secure transport, validation, and long-term archival—so the signal you rely on in a crisis is the same one you can explain years later."
      />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative">
          <div
            className="absolute left-[1.125rem] top-4 hidden h-[calc(100%-2rem)] w-px bg-gradient-to-b from-accent/50 via-border to-transparent md:block"
            aria-hidden
          />
          <ol className="flex flex-col gap-12 md:gap-16">
            {TECH_ECOSYSTEM.map((step, i) => {
              const Icon = stepIcons[i] ?? Cpu;
              return (
                <FadeInView key={step.title} delay={i * 0.05}>
                  <li className="relative grid gap-6 md:grid-cols-[auto_1fr] md:gap-10">
                    <div className="flex md:block">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-background text-accent md:relative md:z-10">
                        <Icon className="h-4 w-4" strokeWidth={1.5} />
                      </div>
                    </div>
                    <div className="pb-2 md:pb-0">
                      <h2 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                        {step.title}
                      </h2>
                      <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
                        {step.description}
                      </p>
                    </div>
                  </li>
                </FadeInView>
              );
            })}
          </ol>
        </div>
      </div>
    </>
  );
}
