"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarketingDarkHero } from "@/components/marketing/MarketingDarkHero";
import { IndustryCard } from "@/components/website/IndustryCard";
import { CTASection } from "@/components/website/CTASection";
import { SectionLabel } from "@/components/website/SectionLabel";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { INDUSTRIES } from "@/lib/website/industries";

const ASSET_TYPES = [
  { label: "Dams & Embankments", href: "/industries/infrastructure" },
  { label: "Bridges & Tunnels", href: "/industries/transportation" },
  { label: "Tailings & Mine Slopes", href: "/industries/mining-manufacturing" },
  { label: "Oil & Gas Pipelines", href: "/industries/oil-gas" },
  { label: "Buildings & High-rise", href: "/industries/infrastructure" },
  { label: "Ports & Marine", href: "/industries/ports-marine" },
  { label: "Wind & Solar Farms", href: "/industries/energy-renewable" },
  { label: "Landslides & Slopes", href: "/industries/mining-manufacturing" },
  { label: "Environmental Sites", href: "/industries/environment-geohazards" },
];

export default function IndustriesPage() {
  return (
    <>
      <MarketingDarkHero
        imageSrc={IOT_IMAGES.energyInfrastructure}
        imageAlt="Wind turbines and renewable energy infrastructure"
      >
        <SectionLabel variant="onLight">Industries</SectionLabel>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl lg:text-6xl"
        >
          Built for every
          <br />
          critical sector
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="mt-5 max-w-xl text-lg leading-relaxed text-[#04342c]/75"
        >
          From offshore platforms to mountain slopes — our monitoring systems protect people, assets, and the
          environment across every major industrial sector.
        </motion.p>
      </MarketingDarkHero>

      <section className="border-t border-[#04342c]/10 bg-white pb-20 pt-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[#04342c]/10">
            {INDUSTRIES.map((industry, i) => (
              <IndustryCard key={industry.id} industry={industry} index={i} variant="row" />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#04342c]/10 bg-[#f7faf9] pb-24 pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <SectionLabel variant="onLight">Asset types</SectionLabel>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#04342c] sm:text-3xl">
              Find your monitoring solution
            </h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ASSET_TYPES.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <Link
                  href={item.href}
                  className="group flex items-center justify-between rounded-xl border border-[#04342c]/12 bg-white px-5 py-4 transition-all hover:border-[#0f6e56]/35 hover:shadow-sm"
                >
                  <span className="text-sm font-medium text-[#04342c] transition-colors group-hover:text-[#0f6e56]">
                    {item.label}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#04342c]/35 transition-all group-hover:translate-x-0.5 group-hover:text-[#0f6e56]" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CTASection
        heading="Not sure which industry fits?"
        subheading="Our engineers will help you scope the right monitoring program for your asset type and risk profile."
        primaryLabel="Request an Engineering Consultation"
        secondaryLabel="View Products"
        secondaryHref="/products"
      />
    </>
  );
}
