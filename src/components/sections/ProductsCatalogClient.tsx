"use client";

import { ProductCard } from "@/components/ui/ProductCard";
import {
  PRODUCT_CATEGORY_LABELS,
  PRODUCT_CATEGORY_ORDER,
  PRODUCTS,
} from "@/lib/constants";
import type { ProductCategoryId } from "@/lib/types";
import { useMemo, useState } from "react";

export function ProductsCatalogClient() {
  const [active, setActive] = useState<ProductCategoryId | "all">("all");

  const filtered = useMemo(() => {
    if (active === "all") return PRODUCTS;
    return PRODUCTS.filter((p) => p.categories.includes(active));
  }, [active]);

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-4 border-b border-border/80 bg-background/90 px-4 py-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Filter by job category
        </p>
        <div
          className="mt-3 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Product categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={active === "all"}
            onClick={() => setActive("all")}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              active === "all"
                ? "border-accent/50 bg-accent/15 text-foreground"
                : "border-border text-muted hover:border-border-strong hover:text-foreground"
            }`}
          >
            All products
          </button>
          {PRODUCT_CATEGORY_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active === id}
              onClick={() => setActive(id)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                active === id
                  ? "border-accent/50 bg-accent/15 text-foreground"
                  : "border-border text-muted hover:border-border-strong hover:text-foreground"
              }`}
            >
              {PRODUCT_CATEGORY_LABELS[id]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          Showing{" "}
          <span className="font-medium text-foreground">{filtered.length}</span>{" "}
          of {PRODUCTS.length} product families
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted">
          No products in this category. Try another filter.
        </p>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
