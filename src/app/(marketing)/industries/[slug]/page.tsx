"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { CTASection } from "@/components/website/CTASection";
import { SectionLabel } from "@/components/website/SectionLabel";
import { CaseStudyCard } from "@/components/website/CaseStudyCard";
import { getIndustryBySlug } from "@/lib/website/industries";
import { CASE_STUDIES } from "@/lib/website/projects-data";

export default function IndustryDetailPage() {
  const params = useParams();
  const slug = typeof params.slug === "string" ? params.slug : params.slug?.[0] ?? "";
  const industry = getIndustryBySlug(slug);

  if (!industry) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#f7faf9] px-4">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-[#04342c]">Industry not found</h1>
          <Link href="/industries" className="mt-4 inline-block text-sm font-semibold text-[#0f6e56] hover:underline">
            ← Back to industries
          </Link>
        </div>
      </div>
    );
  }

  const relatedProjects = CASE_STUDIES.filter((cs) => industry.projects.includes(cs.id)).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-[#04342c]/10 bg-[#e1f5ee]/45 pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #ffffff 0%, transparent 50%), radial-gradient(circle at 70% 20%, rgba(93,202,165,0.2) 0, transparent 45%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/industries"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#04342c]/60 transition-colors hover:text-[#0f6e56]"
          >
            <ArrowLeft className="h-4 w-4" /> All industries
          </Link>

          <SectionLabel variant="onLight">{industry.name}</SectionLabel>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl lg:text-6xl"
          >
            {industry.tagline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-5 max-w-xl text-lg leading-relaxed text-[#04342c]/75"
          >
            {industry.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-[#04342c] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0f6e56]"
            >
              Request engineering consultation
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 border-b-2 border-[#04342c]/25 pb-0.5 text-sm font-semibold text-[#04342c] transition-colors hover:border-[#0f6e56] hover:text-[#0f6e56]"
            >
              Explore products
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="border-t border-[#04342c]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-2">
            <div>
              <SectionLabel variant="onLight">The challenge</SectionLabel>
              <motion.h2
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="mt-4 font-display text-3xl font-bold tracking-tight text-[#04342c]"
              >
                Why monitoring matters here
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-4 text-base leading-relaxed text-[#04342c]/75"
              >
                {industry.problem}
              </motion.p>
            </div>

            <div>
              <SectionLabel variant="onLight">Monitoring challenges</SectionLabel>
              <motion.h2
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="mt-4 font-display text-3xl font-bold tracking-tight text-[#04342c]"
              >
                What we solve
              </motion.h2>
              <ul className="mt-4 space-y-3">
                {industry.challenges.map((ch, i) => (
                  <motion.li
                    key={ch}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    className="flex items-start gap-3 text-sm text-[#04342c]/75"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    {ch}
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#04342c]/10 bg-[#f7faf9] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionLabel variant="onLight">Sectors</SectionLabel>
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-4 mb-10 font-display text-3xl font-bold tracking-tight text-[#04342c]"
          >
            Areas we cover
          </motion.h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {industry.subIndustries.map((sub, i) => (
              <motion.div
                key={sub.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="rounded-xl border border-[#04342c]/12 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <h3 className="font-semibold text-[#04342c]">{sub.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#04342c]/70">{sub.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#04342c]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand">Recommended sensors</p>
              <ul className="space-y-2">
                {industry.sensors.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm text-[#04342c]/75">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-brand" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand">Connectivity</p>
              <ul className="space-y-2">
                {industry.connectivity.map((c) => (
                  <li key={c} className="flex items-center gap-2 text-sm text-[#04342c]/75">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-brand" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand">Software applications</p>
              <ul className="space-y-2">
                {industry.software.map((sw) => (
                  <li key={sw} className="flex items-center gap-2 text-sm text-[#04342c]/75">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-brand" />
                    {sw}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0f6e56] underline-offset-4 hover:underline"
            >
              View all products <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="border-t border-[#04342c]/10 bg-[#f1efe8] pb-24 pt-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionLabel variant="onLight">Projects</SectionLabel>
            <h2 className="mt-4 mb-10 font-display text-3xl font-bold tracking-tight text-[#04342c]">
              Relevant case studies
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {relatedProjects.map((cs, i) => (
                <CaseStudyCard key={cs.id} project={cs} index={i} variant="light" />
              ))}
            </div>
          </div>
        </section>
      )}

      <CTASection
        heading={`Start your ${industry.shortName} monitoring program`}
        subheading="Our engineers will design a monitoring system tailored to your asset, risk profile, and regulatory requirements."
        primaryLabel="Request an Engineering Consultation"
        secondaryLabel="View All Industries"
        secondaryHref="/industries"
      />
    </>
  );
}
