import { PRICING_COMPARISON_ROWS } from "@/lib/pricing-data";
import { FadeInView } from "@/components/ui/Motion";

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
        <FadeInView className="mt-12 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-5 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Capability
                </th>
                <th className="px-5 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-foreground">
                  Starter
                </th>
                <th className="px-5 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                  Professional
                </th>
                <th className="px-5 py-4 font-display text-xs font-semibold uppercase tracking-[0.15em] text-foreground">
                  Enterprise
                </th>
              </tr>
            </thead>
            <tbody>
              {PRICING_COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.label}
                  className="border-b border-border last:border-0"
                >
                  <th
                    scope="row"
                    className="px-5 py-3.5 font-medium text-foreground"
                  >
                    {row.label}
                  </th>
                  <td className="px-5 py-3.5 text-muted">{row.starter}</td>
                  <td className="bg-accent/[0.06] px-5 py-3.5 text-muted">
                    {row.professional}
                  </td>
                  <td className="px-5 py-3.5 text-muted">{row.enterprise}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </FadeInView>
      </div>
    </section>
  );
}
