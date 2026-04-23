import { Product3DViewer } from "@/components/three/Product3DViewer";
import { productIcons } from "@/lib/product-icons";
import type { Product } from "@/lib/types";
import type { ReactNode } from "react";

type ProductDetailBlockProps = {
  product: Product;
  /** e.g. link to dedicated URL on the catalog page */
  afterHeading?: ReactNode;
  /** Limit concurrent WebGL contexts when the page renders many 3D viewers. */
  strictWebGl?: boolean;
};

export function ProductDetailBlock({
  product,
  afterHeading,
  strictWebGl = false,
}: ProductDetailBlockProps) {
  const Icon = productIcons[product.icon];

  return (
    <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-surface-hover/90 text-accent">
          <Icon className="h-7 w-7" strokeWidth={1.25} />
        </div>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {product.name}
        </h2>
        {afterHeading ? <div className="mt-3">{afterHeading}</div> : null}
        <p className="mt-3 text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
          {product.shortDescription}
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          {product.description}
        </p>
        <div className="mt-8 space-y-6 border-t border-border pt-8">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Ideal applications
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              {product.applications}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Key capability
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              {product.capability}
            </p>
          </div>
          {product.accuracy || product.standards?.length ? (
            <div className="space-y-3">
              {product.accuracy ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Accuracy
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-foreground">
                    {product.accuracy}
                  </p>
                </div>
              ) : null}
              {product.standards?.length ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Standards compliance
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.standards.map((std) => (
                      <span
                        key={std}
                        className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent"
                      >
                        {std}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              {product.connectivity?.length ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Connectivity
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.connectivity.map((c) => (
                      <span
                        key={c}
                        className="rounded-full border border-border bg-surface-hover px-3 py-1 text-xs font-medium text-muted-foreground"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              {product.ipRating ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    IP rating
                  </h3>
                  <p className="mt-1.5 text-sm font-medium text-foreground">
                    {product.ipRating}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <Product3DViewer
        productId={product.id}
        label={product.name}
        strictInView={strictWebGl}
      />
    </div>
  );
}
