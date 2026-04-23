import { CtaSection } from "@/components/sections/CtaSection";

export function FinalCta() {
  return (
    <CtaSection
      title="Build a monitoring system tailored to your project."
      subtitle="From pilot deployments to portfolio-scale programs—mixed sensors, unified dashboards, and engineering-grade reporting."
      primary={{ label: "Request a Quote", href: "/contact?topic=quote" }}
      secondary={{ label: "Contact Sales", href: "/contact" }}
    />
  );
}
