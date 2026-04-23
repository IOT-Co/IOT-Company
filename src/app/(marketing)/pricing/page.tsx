import { CtaSection } from "@/components/sections/CtaSection";
import { PricingAddOns } from "@/components/sections/pricing/PricingAddOns";
import { PricingComparison } from "@/components/sections/pricing/PricingComparison";
import { PricingFaq } from "@/components/sections/pricing/PricingFaq";
import { PricingHero } from "@/components/sections/pricing/PricingHero";
import { PricingHowItWorks } from "@/components/sections/pricing/PricingHowItWorks";
import { PricingModelLayers } from "@/components/sections/pricing/PricingModelLayers";
import { PricingTierCards } from "@/components/sections/pricing/PricingTierCards";
import { PricingValue } from "@/components/sections/pricing/PricingValue";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Premium monitoring programs for structures and geotechnical assets—hardware, deployment, software, and enterprise support. Request a quote.",
};

export default function PricingPage() {
  return (
    <>
      <PricingHero />
      <PricingModelLayers />
      <PricingTierCards />
      <PricingComparison />
      <PricingAddOns />
      <PricingHowItWorks />
      <PricingValue />
      <PricingFaq />
      <CtaSection
        title="Build the right monitoring system for your project."
        subtitle="Share scope, asset types, and risk drivers—we will align instrumentation, deployment, and software to the program you are accountable for."
        primary={{ label: "Request a Quote", href: "/contact?topic=quote" }}
        secondary={{ label: "Contact Sales", href: "/contact" }}
      />
    </>
  );
}
