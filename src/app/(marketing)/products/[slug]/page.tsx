import { productIcons } from "@/lib/product-icons";
import { PRODUCT_CATEGORY_LABELS, PRODUCTS, SITE } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Check, ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Product } from "@/lib/types";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.id === slug);
  if (!product) return { title: "Product" };
  return {
    title: `${product.name} | ${SITE.name}`,
    description: product.shortDescription,
  };
}

function CategoryPill({ category }: { category: string }) {
  return (
    <span className="rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
      {PRODUCT_CATEGORY_LABELS[category as keyof typeof PRODUCT_CATEGORY_LABELS] ?? category}
    </span>
  );
}

function SpecBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-sm font-semibold text-foreground">
        {value}
      </p>
    </div>
  );
}

function ProductHero({ product }: { product: Product }) {
  const Icon = productIcons[product.icon];

  const quickSpecs = [
    product.accuracy && { label: "Accuracy", value: product.accuracy },
    product.ipRating && { label: "IP Rating", value: product.ipRating },
    product.connectivity?.[0] && {
      label: "Connectivity",
      value: product.connectivity.slice(0, 2).join(" / "),
    },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <section className="relative border-b border-border bg-gradient-to-b from-surface-2 to-surface pb-16 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-10 flex items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
          <Link
            href="/products"
            prefetch={false}
            className="inline-flex items-center gap-1.5 font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Products
          </Link>
          <span className="text-border-strong">/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Left — content */}
          <div>
            <div className="flex flex-wrap gap-2">
              {product.categories.map((c) => (
                <CategoryPill key={c} category={c} />
              ))}
            </div>

            <div className="mt-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-white shadow-sm text-accent">
              <Icon className="h-7 w-7" strokeWidth={1.5} />
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base font-medium text-muted-foreground sm:text-lg">
              {product.shortDescription}
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              {product.description}
            </p>

            {quickSpecs.length > 0 && (
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {quickSpecs.map((s) => (
                  <SpecBadge key={s.label} label={s.label} value={s.value} />
                ))}
              </div>
            )}

            {product.standards?.length ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.standards.map((std) => (
                  <span
                    key={std}
                    className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent"
                  >
                    {std}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href={product.datasheetHref ?? "/contact?topic=quote"} variant="primary">
                {product.datasheetLabel ?? "Request a quote"}
              </Button>
              <Button href="/contact" variant="outline">
                Talk to sales
              </Button>
            </div>
          </div>

          {/* Right — visual card */}
          <div className="rounded-2xl border border-border bg-white p-8 shadow-card lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-border pb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Key capability
              </p>
              <span className="flex items-center gap-1.5 text-xs font-medium text-accent">
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
                Live monitoring
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
              {product.capability}
            </p>

            <div className="mt-6 border-t border-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Ideal for
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {product.applications}
              </p>
            </div>

            {product.connectivity?.length ? (
              <div className="mt-5 border-t border-border pt-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Connectivity
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.connectivity.map((c) => (
                    <span
                      key={c}
                      className="rounded-lg border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductHighlights({ product }: { product: Product }) {
  return (
    <section className="border-b border-border bg-surface py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          What makes it different
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {product.highlights.map((h, i) => (
            <div
              key={h}
              className="flex gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-muted">
                <Check className="h-4 w-4 text-accent" aria-hidden />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  0{i + 1}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{h}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductSpecs({ product }: { product: Product }) {
  return (
    <section className="border-b border-border py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Specifications
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Representative values for planning. Confirm ranges and certifications with your sales contact before procurement.
          </p>
        </div>
        <div className="mt-8 overflow-hidden rounded-xl border border-border shadow-xs">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="w-[40%] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Parameter
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Value
                </th>
              </tr>
            </thead>
            <tbody>
              {product.specifications.map((row, i) => (
                <tr
                  key={row.label}
                  className={`border-b border-border last:border-0 ${
                    i % 2 === 0 ? "bg-surface" : "bg-surface-muted/40"
                  }`}
                >
                  <th scope="row" className="px-5 py-3.5 font-medium text-foreground">
                    {row.label}
                  </th>
                  <td className="px-5 py-3.5 font-mono text-sm text-muted">
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ProductPlatformFit({ product }: { product: Product }) {
  return (
    <section className="border-b border-border bg-surface-2 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Platform integration
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Works natively with EnviroWatch
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {product.platformIntegration}
            </p>
            <div className="mt-6 flex gap-4">
              <Link
                href="/docs"
                prefetch={false}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-foreground"
              >
                Read integration docs
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Visual strip */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              In the dashboard
            </p>
            {[
              { label: "Live readings", detail: "Every 30 seconds" },
              { label: "Configurable alerts", detail: "Email, SMS, webhook" },
              { label: "Historical trend charts", detail: "Up to 2 years" },
              { label: "Automated reports", detail: "Daily / weekly / monthly" },
              { label: "Multi-user access", detail: "Role-based permissions" },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between border-t border-border py-3 first:border-0 first:pt-0"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                  <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                  {row.label}
                </span>
                <span className="text-xs text-muted">{row.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductFaq({ product }: { product: Product }) {
  if (!product.faqs?.length) return null;
  return (
    <section className="border-b border-border py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Common questions
        </h2>
        <dl className="mt-8 space-y-6">
          {product.faqs.map((item) => (
            <div key={item.q} className="rounded-xl border border-border bg-surface p-6 shadow-xs">
              <dt className="font-display text-sm font-semibold tracking-tight text-foreground sm:text-base">
                {item.q}
              </dt>
              <dd className="mt-3 text-sm leading-relaxed text-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function RelatedProducts({ current, all }: { current: Product; all: Product[] }) {
  const related = all
    .filter((p) => p.id !== current.id)
    .sort((a, b) => {
      const scoreA = a.categories.some((c) => current.categories.includes(c)) ? 1 : 0;
      const scoreB = b.categories.some((c) => current.categories.includes(c)) ? 1 : 0;
      return scoreB - scoreA;
    })
    .slice(0, 3);

  if (!related.length) return null;

  return (
    <section className="border-b border-border bg-surface-2 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
          Related products
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {related.map((p) => {
            const Icon = productIcons[p.icon];
            return (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                prefetch={false}
                className="group flex gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs transition-[border-color,box-shadow] hover:border-accent/40 hover:shadow-md"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold text-foreground group-hover:text-accent">
                    {p.name}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {p.shortDescription}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProductCta({ product }: { product: Product }) {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#1d4ed8] px-8 py-12 sm:px-12">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Discuss {product.name} for your program
              </h2>
              <p className="mt-2 text-base text-white/70">
                Our team will confirm specifications, compatibility, and pricing for your deployment.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <a
                href={product.datasheetHref ?? "/contact?topic=quote"}
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#1d4ed8] shadow-sm transition-all hover:bg-white/90"
              >
                {product.datasheetLabel ?? "Request a quote"}
              </a>
              <a
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
              >
                Talk to sales
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.id === slug);
  if (!product) notFound();

  return (
    <div>
      <ProductHero product={product} />
      <ProductHighlights product={product} />
      <ProductSpecs product={product} />
      <ProductPlatformFit product={product} />
      <ProductFaq product={product} />
      <RelatedProducts current={product} all={PRODUCTS} />
      <ProductCta product={product} />
    </div>
  );
}
