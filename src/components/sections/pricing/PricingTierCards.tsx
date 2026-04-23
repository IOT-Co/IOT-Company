import { PRICING_TIERS } from "@/lib/pricing-data";
import { Button } from "@/components/ui/Button";
import { FadeInView } from "@/components/ui/Motion";
import Link from "next/link";

export function PricingTierCards() {
  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Program tiers
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Setup reflects instrumentation and deployment scope. Monthly
            software scales with projects, devices, and reporting depth.
          </p>
        </FadeInView>
        <div className="mt-14 grid gap-8 lg:grid-cols-3 lg:items-stretch">
          {PRICING_TIERS.map((tier, i) => (
            <FadeInView key={tier.id} delay={i * 0.08}>
              <article
                className={`relative flex h-full flex-col rounded-2xl border p-8 transition-[border-color,box-shadow] duration-200 ${
                  tier.featured
                    ? "border-accent/40 bg-gradient-to-b from-accent/[0.08] via-surface to-surface shadow-card"
                    : "border-border bg-surface shadow-card"
                }`}
              >
                {tier.featured ? (
                  <span className="absolute right-6 top-6 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                    Most selected
                  </span>
                ) : null}
                <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  {tier.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {tier.description}
                </p>
                <div className="mt-8 space-y-1 border-t border-border pt-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Setup
                  </p>
                  <p className="font-display text-xl font-semibold text-foreground">
                    {tier.setup}
                  </p>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Software
                  </p>
                  <p className="font-display text-xl font-semibold text-foreground">
                    {tier.monthly}
                  </p>
                </div>
                <div className="mt-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Best for
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-muted">
                    {tier.bestFor.map((line) => (
                      <li key={line} className="flex gap-2">
                        <span className="text-accent" aria-hidden>
                          ·
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <ul className="mt-8 flex-1 space-y-3 border-t border-border pt-8 text-sm text-muted">
                  {tier.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                        aria-hidden
                      />
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-10">
                  <Button
                    href="/contact?topic=quote"
                    variant={tier.featured ? "primary" : "outline"}
                    className="w-full min-w-0 sm:w-full"
                  >
                    {tier.id === "enterprise"
                      ? "Request custom quote"
                      : "Request a quote"}
                  </Button>
                </div>
              </article>
            </FadeInView>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-muted-foreground">
          Final pricing depends on sensor mix, site logistics, data retention,
          and integration scope.{" "}
          <Link
            href="/contact"
            prefetch={false}
            className="text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Contact sales
          </Link>{" "}
          for a structured estimate.
        </p>
      </div>
    </section>
  );
}
