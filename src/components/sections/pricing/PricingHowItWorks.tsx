import { FadeInView } from "@/components/ui/Motion";

const points = [
  {
    title: "Devices",
    body: "Priced by sensor type and quantity—temperature monitors, probes, gateways, and humidity sensors for each location and zone.",
  },
  {
    title: "Setup & onboarding",
    body: "Reflects the number of locations, device configuration, alert threshold setup, and any compliance reporting requirements.",
  },
  {
    title: "Monthly software",
    body: "Scales with active locations, enrolled devices, user accounts, alert rules, and automated reporting cadence.",
  },
  {
    title: "Enterprise plans",
    body: "May bundle multi-site management, API integration, priority support, and custom compliance reporting into a tailored agreement.",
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
              EnviroWatch is not a per-seat subscription. Plans align to
              device count, location scale, software features, and the
              compliance requirements your business needs to meet.
            </p>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Quotes are prepared after a brief scope review—business type,
              number of locations, device count, and reporting needs—so
              pricing reflects your actual setup.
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
