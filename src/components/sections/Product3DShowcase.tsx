"use client";

import { Product3DFallback } from "@/components/three/Product3DFallback";
import { FadeScaleInView } from "@/components/ui/Motion";
import { PRODUCTS } from "@/lib/constants";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";

const Product3DViewer = dynamic(
  () =>
    import("@/components/three/Product3DViewer").then((mod) => ({
      default: mod.Product3DViewer,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="relative aspect-[16/9] min-h-[200px] overflow-hidden rounded-sm border border-border bg-gradient-to-br from-accent/15 via-wash-mid to-transparent sm:min-h-[240px]">
        <Product3DFallback />
      </div>
    ),
  },
);

export function Product3DShowcase() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const product = PRODUCTS[index]!;

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % PRODUCTS.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <FadeScaleInView className="mb-14 sm:mb-16">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Live 3D preview
          </p>
          <p className="mt-2 max-w-md text-sm text-muted">
            Rotate each instrument family on the products page. Here, a single
            canvas cycles through the portfolio—same procedural geometry,
            premium materials.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <p className="font-display text-sm font-semibold tracking-tight text-foreground sm:text-right">
            {product.name}
          </p>
          <Link
            href={`/products/${product.id}`}
            prefetch={false}
            className="text-xs font-medium text-accent hover:text-foreground sm:text-right"
          >
            View details →
          </Link>
        </div>
      </div>
      <div className="mt-6">
        <Product3DViewer
          productId={product.id}
          label={product.name}
          compact
        />
      </div>
    </FadeScaleInView>
  );
}
