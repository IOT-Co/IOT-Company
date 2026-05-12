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
  { label: "Restaurants & Food Service", href: "/solutions" },
  { label: "Walk-in Fridges & Freezers", href: "/solutions" },
  { label: "Pharmacies & Clinics", href: "/solutions" },
  { label: "Cold Storage & Distribution", href: "/solutions" },
  { label: "Warehouses & 3PL", href: "/solutions" },
  { label: "Server Rooms & Data Closets", href: "/solutions" },
  { label: "Greenhouses & Grow Rooms", href: "/solutions" },
  { label: "Commercial Buildings & Offices", href: "/solutions" },
  { label: "Laboratories & Research", href: "/solutions" },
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
          className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl lg:text-6xl"
        >
          Built for every
          <br />
          critical sector
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="mt-5 max-w-xl text-lg leading-relaxed text-[#0f172a]/75"
        >
          From restaurants and pharmacies to server rooms and warehouses — EnviroWatch protects businesses across every commercial sector where temperature and environment matter.
        </motion.p>
      </MarketingDarkHero>

      <section className="border-t border-[#0f172a]/10 bg-white pb-20 pt-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[#0f172a]/10">
            {INDUSTRIES.map((industry, i) => (
              <IndustryCard key={industry.id} industry={industry} index={i} variant="row" />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#0f172a]/10 bg-[#f8fafc] pb-24 pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <SectionLabel variant="onLight">Asset types</SectionLabel>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
              Find your business type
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
                  className="group flex items-center justify-between rounded-xl border border-[#0f172a]/12 bg-white px-5 py-4 transition-all hover:border-[#2563eb]/35 hover:shadow-sm"
                >
                  <span className="text-sm font-medium text-[#0f172a] transition-colors group-hover:text-[#2563eb]">
                    {item.label}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#0f172a]/35 transition-all group-hover:translate-x-0.5 group-hover:text-[#2563eb]" />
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
