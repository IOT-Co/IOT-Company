import { PageHeader } from "@/components/sections/PageHeader";
import { ProductsCatalogClient } from "@/components/sections/ProductsCatalogClient";
import { ProductsUnifiedDashboard } from "@/components/sections/ProductsUnifiedDashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products",
  description:
    "High-precision instrumentation for critical infrastructure: piezometers, inclinometers, tiltmeters, and strain gauges.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Instrumentation portfolio"
        description="Filter by job category—geotechnical, structural, environmental, construction, or data acquisition—then open any family for full specifications, platform fit, and FAQs."
      />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <ProductsCatalogClient />
        <ProductsUnifiedDashboard />
      </div>
    </>
  );
}
