import { FadeInView } from "@/components/ui/Motion";

const points = [
  {
    title: "Hardware",
    body: "Priced from the monitoring scope and sensor mix—piezometric, displacement, strain, tilt, crack response, and logging channels.",
  },
  {
    title: "Setup & deployment",
    body: "Reflects site complexity, installation windows, commissioning depth, and validation rigor required for defensible data.",
  },
  {
    title: "Monthly software",
    body: "Scales with active projects, enrolled devices, user access, alert sophistication, and reporting expectations.",
  },
  {
    title: "Enterprise programs",
    body: "May bundle onboarding, integration, governance reviews, and long-term support into a tailored commercial framework.",
  },
] as const;

export function PricingHowItWorks() {
  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <FadeInView>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              How pricing works
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              TESTOGAUGE is not a seat-based SaaS bolt-on. Programs align to
              instrumentation, deployment labor, software scale, and the
              operational decisions monitoring must support.
            </p>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Quotes are prepared after a short technical scope review—asset
              types, risk drivers, device counts, and reporting cadence—so
              numbers map to engineering reality.
            </p>
          </FadeInView>
          <div className="flex flex-col gap-8">
            {points.map((p, i) => (
              <FadeInView key={p.title} delay={i * 0.07}>
                <div className="border-t border-border pt-8 first:border-t-0 first:pt-0">
                  <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                    {p.body}
                  </p>
                </div>
              </FadeInView>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
