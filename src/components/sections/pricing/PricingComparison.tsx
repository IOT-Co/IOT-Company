import { PRICING_COMPARISON_ROWS } from "@/lib/pricing-data";
import { FadeInView } from "@/components/ui/Motion";
import { Check, Minus } from "lucide-react";

function CellValue({ value, accent }: { value: string; accent?: boolean }) {
  if (value === "—") {
    return (
      <span className="inline-flex items-center justify-center">
        <Minus className="h-4 w-4 text-border-strong" aria-label="Not included" />
      </span>
    );
  }
  if (value === "Included") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <Check className={`h-4 w-4 shrink-0 ${accent ? "text-accent" : "text-success"}`} aria-hidden />
        <span className={accent ? "text-accent font-medium" : "text-muted"}>{value}</span>
      </span>
    );
  }
  return <span className={accent ? "font-medium text-foreground" : "text-muted"}>{value}</span>;
}

export function PricingComparison() {
  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Capability comparison
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            A concise view of how programs differ. Enterprise rows reflect
            negotiated scope—not fixed caps.
          </p>
        </FadeInView>

        <FadeInView className="mt-12 overflow-x-auto rounded-xl border border-border shadow-card">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="w-[38%] px-6 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Capability
                </th>
                <th className="px-6 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-foreground">
                  Starter
                </th>
                <th className="bg-accent/[0.05] px-6 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                  Professional
                </th>
                <th className="px-6 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-foreground">
                  Enterprise
                </th>
              </tr>
            </thead>
            <tbody>
              {PRICING_COMPARISON_ROWS.map((row, i) => (
                <tr
                  key={row.label}
                  className={`border-b border-border last:border-0 ${
                    i % 2 === 0 ? "bg-surface" : "bg-surface-muted/40"
                  }`}
                >
                  <th
                    scope="row"
                    className="px-6 py-4 font-medium text-foreground"
                  >
                    {row.label}
                  </th>
                  <td className="px-6 py-4">
                    <CellValue value={row.starter} />
                  </td>
                  <td className="bg-accent/[0.04] px-6 py-4">
                    <CellValue value={row.professional} accent />
                  </td>
                  <td className="px-6 py-4">
                    <CellValue value={row.enterprise} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </FadeInView>
      </div>
    </section>
  );
}
