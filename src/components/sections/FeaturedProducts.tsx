"use client";

import { Product3DShowcase } from "@/components/sections/Product3DShowcase";
import { PRODUCTS } from "@/lib/constants";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StaggerContainer, StaggerItem } from "@/components/ui/Motion";

export function FeaturedProducts() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Connected ecosystem"
          title="Multiple instruments. One monitoring fabric."
          description="EnviroSense monitors, TempProbe WP sensors, ConnectHub gateways, and the cloud platform are specified as a system — every device registers against the same dashboard core."
        />
        <Product3DShowcase />
        <StaggerContainer className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
