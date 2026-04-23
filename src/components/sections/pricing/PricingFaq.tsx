"use client";

import { PRICING_FAQ } from "@/lib/pricing-data";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function PricingFaq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Common questions
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-sm text-muted sm:text-base">
          Straight answers on how hardware, deployment, and software fees fit
          together.
        </p>
        <ul className="mt-12 space-y-2">
          {PRICING_FAQ.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} className="tg-card">
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left min-h-14"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="font-display text-sm font-semibold tracking-tight text-foreground sm:text-base">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`mt-0.5 h-5 w-5 shrink-0 text-muted transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>
                {isOpen ? (
                  <p className="border-t border-border px-5 pb-4 pt-3 text-sm leading-relaxed text-muted">
                    {item.a}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
