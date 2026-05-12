"use client";

import { PRICING_TIERS } from "@/lib/pricing-data";
import { Button } from "@/components/ui/Button";
import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Billing = "monthly" | "yearly";

function getPrice(monthlyStr: string, billing: Billing) {
  const match = monthlyStr.match(/\$(\d+)/);
  if (!match) return null;
  const monthly = parseInt(match[1], 10);
  if (billing === "yearly") {
    return Math.floor(monthly * 0.8);
  }
  return monthly;
}

function BillingToggle({
  billing,
  onChange,
}: {
  billing: Billing;
  onChange: (v: Billing) => void;
}) {
  return (
    <div className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onChange("monthly")}
        className={`text-sm font-semibold transition-colors ${
          billing === "monthly" ? "text-foreground" : "text-muted hover:text-foreground"
        }`}
      >
        Monthly
      </button>

      {/* pill track */}
      <button
        type="button"
        role="switch"
        aria-checked={billing === "yearly"}
        onClick={() => onChange(billing === "monthly" ? "yearly" : "monthly")}
        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            billing === "yearly" ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>

      <button
        type="button"
        onClick={() => onChange("yearly")}
        className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
          billing === "yearly" ? "text-foreground" : "text-muted hover:text-foreground"
        }`}
      >
        Yearly
        <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-bold text-accent ring-1 ring-accent/25">
          Save 20%
        </span>
      </button>
    </div>
  );
}

export function PricingTierCards() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const isYearly = billing === "yearly";

  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Program tiers
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Setup reflects instrumentation and deployment scope. Monthly
            software scales with projects, devices, and reporting depth.
          </p>
        </div>

        {/* Billing toggle */}
        <div className="mt-10">
          <BillingToggle billing={billing} onChange={setBilling} />
          {isYearly && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Billed annually — save two months every year
            </p>
          )}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {PRICING_TIERS.map((tier) => {
            const price = getPrice(tier.monthly, billing);

            return (
              <article
                key={tier.id}
                className={`relative flex h-full flex-col overflow-hidden rounded-2xl border transition-[box-shadow] duration-200 ${
                  tier.featured
                    ? "border-accent shadow-xl ring-1 ring-accent/20"
                    : "border-border bg-surface shadow-card"
                }`}
              >
                {tier.featured && (
                  <div className="h-1 w-full bg-gradient-to-r from-accent to-[#60a5fa]" />
                )}

                {/* Header */}
                <div className="p-8">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {tier.description}
                  </p>

                  {/* Price */}
                  <div className="mt-8 border-t border-border pt-8">
                    {price !== null ? (
                      <>
                        <div className="flex items-baseline gap-1">
                          <span className="mr-1 text-sm font-medium text-muted">From</span>
                          {isYearly && (
                            <span className="font-display text-2xl font-semibold text-muted line-through">
                              ${getPrice(tier.monthly, "monthly")}
                            </span>
                          )}
                          <span className="font-display text-5xl font-bold tracking-tight text-foreground">
                            ${price}
                          </span>
                          <span className="ml-1 text-base font-medium text-muted">/mo</span>
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          {isYearly
                            ? `Billed as $${price * 12}/yr · ${tier.setup}`
                            : `${tier.setup} · billed monthly`}
                        </p>
                        {isYearly && (
                          <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent">
                            You save ${(getPrice(tier.monthly, "monthly")! - price) * 12}/yr
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <span className="font-display text-4xl font-bold tracking-tight text-foreground">
                          Custom
                        </span>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          Tailored to your deployment
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Features */}
                <div className="flex-1 border-t border-border px-8 py-6">
                  <ul className="space-y-3">
                    {tier.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3 text-sm text-muted">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            tier.featured ? "text-accent" : "text-success"
                          }`}
                          aria-hidden
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <div className="px-8 pb-8 pt-6">
                  <Button
                    href="/contact?topic=quote"
                    variant={tier.featured ? "primary" : "outline"}
                    className="w-full"
                  >
                    {tier.id === "enterprise"
                      ? "Request custom quote"
                      : "Get started"}
                  </Button>
                </div>
              </article>
            );
          })}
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
