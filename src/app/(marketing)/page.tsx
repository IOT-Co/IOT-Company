import { BrandStatement } from "@/components/sections/BrandStatement";
import { CustomizabilitySection } from "@/components/sections/CustomizabilitySection";
import { FeaturedProducts } from "@/components/sections/FeaturedProducts";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { SolutionsPreview } from "@/components/sections/SolutionsPreview";
import { TechnologyPreview } from "@/components/sections/TechnologyPreview";
import { TrustMetrics } from "@/components/sections/TrustMetrics";
import { UnifiedPlatformSection } from "@/components/sections/UnifiedPlatformSection";

export default function Home() {
  return (
    <>
      <Hero />
      <BrandStatement />
      <FeaturedProducts />
      <UnifiedPlatformSection />
      <SolutionsPreview />
      <CustomizabilitySection />
      <TechnologyPreview />
      <TrustMetrics />
      <FinalCta />
    </>
  );
}
