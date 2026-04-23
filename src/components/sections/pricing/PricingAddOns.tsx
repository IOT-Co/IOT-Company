import { PRICING_ADD_ONS } from "@/lib/pricing-data";
import { FadeInView } from "@/components/ui/Motion";

export function PricingAddOns() {
  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Optional services
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Add capacity, expertise, and field support without compromising a
            single monitoring architecture.
          </p>
        </FadeInView>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRICING_ADD_ONS.map((item, i) => (
            <FadeInView key={item} delay={i * 0.04}>
              <div className="tg-card px-5 py-4 text-sm leading-relaxed text-muted">
                {item}
              </div>
            </FadeInView>
          ))}
        </div>
      </div>
    </section>
  );
}
