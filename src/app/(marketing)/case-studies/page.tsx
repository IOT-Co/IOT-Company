import { PageHeader } from "@/components/sections/PageHeader";
import { FadeInView } from "@/components/ui/Motion";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Case studies",
  description:
    "Representative monitoring outcomes with TESTOGAUGE-style programs.",
};

const studies = [
  {
    title: "River crossing — lateral movement watch",
    summary:
      "Inclinometer strings and tiltmeters on a tied-arch approach gave engineers early warning of acceleration during high-flow events, with alert thresholds aligned to the geotech model.",
    tags: ["Bridge", "Inclinometer", "Tilt"],
  },
  {
    title: "Deep excavation — pore pressure control",
    summary:
      "Piezometer clusters and dewatering telemetry were fused into nightly digests so the contractor and owner’s engineer shared one defensible trend narrative for regulator check-ins.",
    tags: ["Geotechnical", "Piezometer", "Reporting"],
  },
  {
    title: "Heritage facade — crack kinematics",
    summary:
      "Crack meters and environmental sensors produced seasonal baselines; anomaly detection highlighted excursions tied to HVAC commissioning rather than structural distress.",
    tags: ["Structural", "Crack meter", "AI assist"],
  },
] as const;

export default function CaseStudiesPage() {
  return (
    <>
      <PageHeader
        title="Case studies"
        description="Illustrative programs that mirror how serious infrastructure teams use instrumentation, archives, and governance-ready reporting."
      />
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3">
          {studies.map((s, i) => (
            <FadeInView key={s.title} delay={i * 0.06}>
              <article className="h-full tg-card p-6">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  {s.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {s.summary}
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <li
                      key={t}
                      className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            </FadeInView>
          ))}
        </div>
        <p className="mt-12 text-center text-xs text-muted-foreground">
          Narratives are composite examples for product storytelling—not
          attestations for any single site.
        </p>
      </div>
    </>
  );
}
