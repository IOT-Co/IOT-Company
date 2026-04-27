import { ContentImageBand } from "@/components/marketing/ContentImageBand";
import { PageHeader } from "@/components/sections/PageHeader";
import { SOLUTIONS_PILLARS } from "@/lib/constants";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { FadeInView } from "@/components/ui/Motion";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Structural health, geotechnical, construction risk, water pressure, and long-term asset monitoring programs for infrastructure and built environment.",
};

export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        variant="split"
        imageSrc={IOT_IMAGES.industrialWorkshop}
        imageAlt="Industrial workshop with monitoring and control equipment"
        title="Solutions for critical assets"
        description="Editorial programs that connect instrumentation to the decisions engineers and owners must make—without diluting technical seriousness."
      />
      <ContentImageBand
        imageSrc={IOT_IMAGES.blueprintStructure}
        imageAlt="Structural engineering drawings and plans"
        imageRight={false}
        title="From drawings to defensible field data"
        description="Programs are designed around how your team actually reviews alarms, exports evidence, and answers regulators—not around generic dashboard widgets."
      />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-20 lg:gap-24">
          {SOLUTIONS_PILLARS.map((pillar, index) => (
            <FadeInView key={pillar.title}>
              <article
                className={`grid gap-10 border-t border-border pt-16 lg:grid-cols-12 lg:gap-12 lg:pt-20 ${
                  index === 0 ? "border-t-0 pt-0 lg:pt-0" : ""
                }`}
              >
                <div className="lg:col-span-4">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    {pillar.title}
                  </h2>
                </div>
                <div className="lg:col-span-8">
                  <p className="text-base leading-relaxed text-muted sm:text-lg">
                    {pillar.description}
                  </p>
                  <ul className="mt-8 space-y-4">
                    {pillar.points.map((point) => (
                      <li
                        key={point}
                        className="flex gap-3 text-sm leading-relaxed text-muted sm:text-base"
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden
                        />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </FadeInView>
          ))}
        </div>
      </div>
    </>
  );
}
