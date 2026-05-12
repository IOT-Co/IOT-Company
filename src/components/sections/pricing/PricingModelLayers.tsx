import { PRICING_MODEL_LAYERS } from "@/lib/pricing-data";
import { FadeInView } from "@/components/ui/Motion";

export function PricingModelLayers() {
  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            A hybrid platform, priced like infrastructure
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
            EnviroWatch combines environmental sensors, platform software,
            alert workflows, and compliance reporting into one scalable
            monitoring solution for commercial spaces.
          </p>
        </FadeInView>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PRICING_MODEL_LAYERS.map((layer, i) => (
            <FadeInView key={layer.title} delay={i * 0.06}>
              <article className="h-full tg-card p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-foreground">
                  {layer.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {layer.body}
                </p>
              </article>
            </FadeInView>
          ))}
        </div>
      </div>
    </section>
  );
}
