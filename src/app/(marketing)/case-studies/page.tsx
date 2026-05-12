import { PageHeader } from "@/components/sections/PageHeader";
import { FadeInView } from "@/components/ui/Motion";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Case studies",
  description:
    "Representative environmental monitoring outcomes with EnviroWatch.",
};

const studies = [
  {
    title: "Restaurant — walk-in fridge & freezer",
    summary:
      "Four EnviroSense monitors across walk-in fridge, freezer, prep area, and dry storage. An alert at 11:30pm caught a compressor failure before morning, preventing $3,200 in stock loss.",
    tags: ["Restaurants", "Cold Chain", "Alerts"],
  },
  {
    title: "Pharmacy — medication cold storage compliance",
    summary:
      "Continuous 2-minute interval monitoring replaced manual twice-daily logs. Automated daily reports provide a complete audit trail; a door-ajar excursion was fully documented without manual effort.",
    tags: ["Pharmacies", "Compliance", "Reporting"],
  },
  {
    title: "Server room — IT infrastructure protection",
    summary:
      "Ambient and rack-level temperature monitoring caught two HVAC economy-mode failures outside business hours. Historical data helped justify HVAC schedule changes to building management.",
    tags: ["Server Rooms", "IT Infrastructure", "HVAC"],
  },
] as const;

export default function CaseStudiesPage() {
  return (
    <>
      <PageHeader
        title="Case studies"
        description="Real monitoring outcomes from restaurants, pharmacies, warehouses, server rooms, and commercial properties across Canada."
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
