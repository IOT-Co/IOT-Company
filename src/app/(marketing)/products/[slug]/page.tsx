import { ProductDetailBlock } from "@/components/sections/ProductDetailBlock";
import { ProductExtendedDetails } from "@/components/sections/ProductExtendedDetails";
import { PRODUCT_CATEGORY_LABELS, PRODUCTS, SITE } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.id === slug);
  if (!product) {
    return { title: "Product" };
  }
  return {
    title: `${product.name} | ${SITE.name}`,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.id === slug);
  if (!product) {
    notFound();
  }

  const related = PRODUCTS.filter((p) => p.id !== product.id).sort((a, b) => {
    const shareA = a.categories.some((c) => product.categories.includes(c));
    const shareB = b.categories.some((c) => product.categories.includes(c));
    return Number(shareB) - Number(shareA);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <nav className="text-sm text-muted" aria-label="Breadcrumb">
        <Link
          href="/products"
          prefetch={false}
          className="font-medium text-accent hover:text-foreground"
        >
          ← All products
        </Link>
      </nav>

      <div className="mt-10">
        <div className="mb-6 flex flex-wrap gap-2">
          {product.categories.map((c) => (
            <span
              key={c}
              className="rounded-sm border border-border bg-surface-muted/80 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              {PRODUCT_CATEGORY_LABELS[c]}
            </span>
          ))}
        </div>
        <ProductDetailBlock product={product} />
        <ProductExtendedDetails product={product} />
      </div>

      <section className="mt-20 border-t border-border pt-12">
        <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
          Related products
        </h2>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {related.map((p) => (
            <li key={p.id}>
              <Link
                href={`/products/${p.id}`}
                prefetch={false}
                className="text-sm text-muted transition-colors hover:text-accent"
              >
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-12 text-center">
        <Link
          href="/contact"
          prefetch={false}
          className="text-sm font-medium text-accent hover:text-foreground"
        >
          Discuss {product.name} for your program →
        </Link>
      </p>
    </div>
  );
}
