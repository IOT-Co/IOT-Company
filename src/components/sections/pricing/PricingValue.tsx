import { FadeInView } from "@/components/ui/Motion";

const benefits = [
  "Earlier detection of movement, pressure, and strain trends",
  "Fewer blind spots across structures, ground, and water systems",
  "Faster response when thresholds and rates of change demand action",
  "Clearer project visibility for owners, engineers, and contractors",
  "Stronger long-term documentation for renewals and oversight",
  "More confident asset governance across the program lifecycle",
] as const;

export function PricingValue() {
  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <FadeInView>
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              The cost of monitoring is lower than the cost of uncertainty.
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
              Instrumentation and disciplined data workflows reduce reactive
              spend, schedule risk, and the downstream cost of explaining what
              was not measured.
            </p>
          </FadeInView>
          <FadeInView delay={0.1}>
            <ul className="space-y-4">
              {benefits.map((b) => (
                <li key={b} className="flex gap-3 text-sm leading-relaxed text-muted sm:text-base">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden
                  />
                  {b}
                </li>
              ))}
            </ul>
          </FadeInView>
        </div>
      </div>
    </section>
  );
}
