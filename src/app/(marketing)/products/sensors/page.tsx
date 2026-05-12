import { B2BBreadcrumb } from "@/components/b2b-marketing/B2BBreadcrumb";
import { ProductsSensorsView } from "@/components/b2b-marketing/ProductsSensorsView";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sensors catalog",
  description:
    "Temperature, humidity, and environmental sensors for commercial monitoring — filter by category and explore the full hardware catalog.",
};

export default function ProductsSensorsPage() {
  return (
    <>
      <B2BBreadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: "Sensors" },
        ]}
      />
      <ProductsSensorsView />
    </>
  );
}
