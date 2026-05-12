import { Button } from "@/components/ui/Button";
import type { Product } from "@/lib/types";
import Link from "next/link";

type ProductExtendedDetailsProps = {
  product: Product;
};

export function ProductExtendedDetails({ product }: ProductExtendedDetailsProps) {
  return (
    <div className="mt-16 space-y-16 border-t border-border pt-16">
      <section aria-labelledby={`highlights-${product.id}`}>
        <h2
          id={`highlights-${product.id}`}
          className="font-display text-lg font-semibold tracking-tight text-foreground"
        >
          Program highlights
        </h2>
        <ul className="mt-4 list-inside list-disc space-y-2 text-sm leading-relaxed text-muted sm:text-base">
          {product.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby={`specs-${product.id}`}>
        <h2
          id={`specs-${product.id}`}
          className="font-display text-lg font-semibold tracking-tight text-foreground"
        >
          Representative specifications
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Values are typical for marketing and planning. Confirm ranges, certifications,
          and interfaces with your distributor or engineering package.
        </p>
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[480px] text-left text-sm">
            <tbody>
              {product.specifications.map((row) => (
                <tr
                  key={row.label}
                  className="border-b border-border last:border-0 odd:bg-surface/40"
                >
                  <th
                    scope="row"
                    className="w-[40%] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    {row.label}
                  </th>
                  <td className="px-4 py-3 text-muted">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby={`platform-${product.id}`}>
        <h2
          id={`platform-${product.id}`}
          className="font-display text-lg font-semibold tracking-tight text-foreground"
        >
          EnviroWatch platform fit
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          {product.platformIntegration}
        </p>
        <p className="mt-6">
          <Link
            href="/docs"
            prefetch={false}
            className="text-sm font-medium text-accent hover:text-foreground"
          >
            Read integration overview →
          </Link>
        </p>
      </section>

      {product.datasheetHref ? (
        <section className="rounded-2xl border border-border/80 bg-surface/60 px-6 py-8 sm:px-8">
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
            Documentation
          </h2>
          <p className="mt-2 text-sm text-muted">
            Receive calibration notes, wiring diagrams, and ordering options from the team.
          </p>
          <div className="mt-5">
            <Button
              href={product.datasheetHref}
              variant="primary"
            >
              {product.datasheetLabel ?? "Request datasheet"}
            </Button>
          </div>
        </section>
      ) : null}

      {product.faqs?.length ? (
        <section aria-labelledby={`faq-${product.id}`}>
          <h2
            id={`faq-${product.id}`}
            className="font-display text-lg font-semibold tracking-tight text-foreground"
          >
            Frequently asked questions
          </h2>
          <dl className="mt-6 space-y-8">
            {product.faqs.map((item) => (
              <div key={item.q}>
                <dt className="font-medium text-foreground">{item.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </div>
  );
}
