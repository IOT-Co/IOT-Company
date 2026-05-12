import { TRUST_METRICS } from "@/lib/constants";
import { FadeInView } from "@/components/ui/Motion";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function TrustMetrics() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Trust"
          title="Capabilities that scale with responsibility"
          description="No inflated metrics—just the pillars serious owners and engineers expect from a monitoring partner."
          align="center"
        />
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_METRICS.map((item, i) => (
            <FadeInView key={item.title} delay={i * 0.05}>
              <article className="relative h-full overflow-hidden rounded-xl border border-border bg-gradient-to-b from-wash-mid to-transparent p-8">
                <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2563eb] to-[#60a5fa]" aria-hidden />
                <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-[#dbeafe]">
                  <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
                </div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {item.description}
                </p>
              </article>
            </FadeInView>
          ))}
        </div>
      </div>
    </section>
  );
}
