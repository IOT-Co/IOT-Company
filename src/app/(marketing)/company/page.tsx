"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Target, Shield, FlaskConical, Users } from "lucide-react";
import { CTASection } from "@/components/website/CTASection";
import { SectionLabel } from "@/components/website/SectionLabel";
import { StatsRow } from "@/components/website/StatsRow";

const COMPANY_STATS = [
  { value: "2008", label: "Year founded" },
  { value: "40+", label: "Countries served" },
  { value: "180+", label: "Team members" },
  { value: "ISO 9001", label: "Quality certified" },
];

const VALUES = [
  {
    title: "Engineering Integrity",
    desc: "We never compromise on measurement accuracy. Every system is designed to recognised international standards with full calibration traceability.",
    Icon: Target,
  },
  {
    title: "Safety First",
    desc: "Our monitoring systems protect lives. We treat every project as if our own families live downstream of that dam or drive across that bridge.",
    Icon: Shield,
  },
  {
    title: "Technical Excellence",
    desc: "Our team includes certified geotechnical engineers, structural engineers, NDT technicians, and data scientists committed to best-in-class delivery.",
    Icon: FlaskConical,
  },
  {
    title: "Client Partnership",
    desc: "We are not a supplier — we are a long-term technical partner who understands your asset, your risk profile, and your regulatory environment.",
    Icon: Users,
  },
];

const CERTIFICATIONS = [
  { code: "ISO 9001:2015", name: "Quality Management System" },
  { code: "ISO 17025", name: "Calibration Laboratory Accreditation" },
  { code: "CEEN", name: "Professional Engineering Certification" },
  { code: "PCN / ASNT", name: "NDT Personnel Certification" },
  { code: "IECEx", name: "Hazardous Area Equipment" },
  { code: "ATEX", name: "Explosive Atmosphere Compliance" },
  { code: "CSA", name: "Canadian Standards Association" },
  { code: "ASTM", name: "American Standards Compliant" },
];

const LEADERSHIP = [
  { name: "Ahmad Rezaei", title: "Chief Executive Officer", background: "MSc Geotechnical Engineering, 20 years infrastructure monitoring" },
  { name: "Dr. Sophie Mercier", title: "Chief Technology Officer", background: "PhD Structural Engineering, IoT systems architecture" },
  { name: "James Okafor", title: "VP Engineering Services", background: "MSc Civil Engineering, NDT Level III, 15 years field operations" },
  { name: "Priya Nair", title: "VP Data & Software", background: "MSc Computer Science, industrial IoT platforms and digital twins" },
];

const PARTNERS = [
  "Siemens", "Endress+Hauser", "Campbell Scientific", "Geokon", "RST Instruments",
  "Trimble", "Leica Geosystems", "Emerson", "Yokogawa", "ABB",
];

export default function CompanyPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#04342c]/10 bg-[#e1f5ee]/40 pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #ffffff 0%, transparent 55%), radial-gradient(circle at 72% 18%, rgba(93,202,165,0.18) 0, transparent 46%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionLabel variant="onLight">Company</SectionLabel>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl lg:text-6xl"
          >
            We protect what matters most
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-5 max-w-xl text-lg leading-relaxed text-[#04342c]/75"
          >
            TestoGauge is a global industrial IoT, monitoring, sensing, and engineering solutions company. Since 2008 we have protected infrastructure, industrial assets, and the environment in over 40 countries.
          </motion.p>
        </div>
      </section>

      {/* Stats */}
      <StatsRow stats={COMPANY_STATS} />

      {/* Mission */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
            <div>
              <SectionLabel variant="onLight">Our Mission</SectionLabel>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-5 font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl"
              >
                To make the invisible visible, in real time.
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 text-lg leading-relaxed text-[#04342c]/70"
              >
                Infrastructure fails silently. Slope movements begin imperceptibly. Pressure builds before it erupts. Our mission is to deploy measurement systems that catch these signals early — giving engineers and operators the time and data they need to act before failure occurs.
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-4 text-base leading-relaxed text-[#04342c]/65"
              >
                We measure. We monitor. We prevent.
              </motion.p>
            </div>

            {/* Values */}
            <div className="grid gap-3 sm:grid-cols-2">
              {VALUES.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="rounded-xl border border-[#04342c]/12 bg-[#f7faf9] p-5 transition-shadow hover:shadow-md"
                >
                  <v.Icon className="h-5 w-5 text-brand" />
                  <h3 className="mt-3 font-semibold text-[#04342c]">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#04342c]/65">{v.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section id="certifications" className="border-t border-[#04342c]/10 bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <SectionLabel variant="onLight">Standards & Certifications</SectionLabel>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-4 font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl"
            >
              Qualified. Certified. Accountable.
            </motion.h2>
          </div>

          <div className="grid gap-px overflow-hidden rounded-xl border border-[#04342c]/12 sm:grid-cols-2 lg:grid-cols-4">
            {CERTIFICATIONS.map((cert, i) => (
              <motion.div
                key={cert.code}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="bg-[#f7faf9] p-6 transition-colors hover:bg-[#eef8f3]"
              >
                <p className="font-display text-xl font-bold text-brand">{cert.code}</p>
                <p className="mt-2 text-sm text-[#04342c]/70">{cert.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="border-t border-[#04342c]/10 bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <SectionLabel variant="onLight">Leadership</SectionLabel>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-4 font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl"
            >
              Engineers leading engineers
            </motion.h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LEADERSHIP.map((person, i) => (
              <motion.div
                key={person.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-xl border border-[#04342c]/12 bg-[#f7faf9] p-6 transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#e1f5ee]">
                  <span className="font-display text-lg font-bold text-brand">
                    {person.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <h3 className="font-semibold text-[#04342c]">{person.name}</h3>
                <p className="mt-1 text-sm font-medium text-brand">{person.title}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#04342c]/65">{person.background}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety + R&D */}
      <section className="border-t border-[#04342c]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionLabel variant="onLight">Safety</SectionLabel>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#04342c]">
                Safety is non-negotiable
              </h2>
              <p className="mt-4 text-[#04342c]/70">
                All TestoGauge field personnel operate under a formal Health, Safety & Environment management system. Site-specific safety plans, HAZOP reviews, and PTW compliance are standard for every project.
              </p>
              <ul className="mt-6 space-y-2">
                {["Zero harm target", "OHSAS 18001 aligned HSE system", "Mandatory site induction for all personnel", "Incident reporting and learning system"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#04342c]/70">
                    <span className="h-1 w-1 rounded-full bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionLabel variant="onLight">R&amp;D</SectionLabel>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#04342c]">
                Continuous innovation
              </h2>
              <p className="mt-4 text-[#04342c]/70">
                Our R&D team works at the intersection of sensor physics, wireless communications, and data science — developing the next generation of monitoring systems for extreme environments and emerging regulatory requirements.
              </p>
              <ul className="mt-6 space-y-2">
                {["AI-assisted anomaly detection", "Ultra-low-power MEMS sensor platforms", "Satellite IoT integration", "Digital twin development"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#04342c]/70">
                    <span className="h-1 w-1 rounded-full bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Partners */}
      <section id="partners" className="border-t border-[#04342c]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <SectionLabel variant="onLight">Partners</SectionLabel>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mt-4 font-display text-3xl font-bold tracking-tight text-[#04342c]"
            >
              Trusted technology partners
            </motion.h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {PARTNERS.map((partner, i) => (
              <motion.div
                key={partner}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="rounded-lg border border-[#04342c]/12 bg-[#f7faf9] px-5 py-2.5"
              >
                <span className="text-sm font-semibold text-[#04342c]/60">{partner}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Careers */}
      <section id="careers" className="border-t border-[#04342c]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
            <div>
              <SectionLabel variant="onLight">Careers</SectionLabel>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-4 font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl"
              >
                Build the future of monitoring
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 max-w-xl text-lg text-[#04342c]/70"
              >
                We hire engineers, data scientists, and technical specialists who want to work on problems that matter — protecting critical infrastructure around the world.
              </motion.p>
            </div>
            <div className="flex flex-wrap gap-4 lg:justify-end">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-none bg-brand px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-black transition-all hover:bg-brand-dim"
              >
                View open positions
              </Link>
              <Link
                href="mailto:careers@testogauge.com"
                className="inline-flex items-center gap-2 rounded-lg border border-[#04342c]/20 bg-white px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#04342c] transition-all hover:border-[#0f6e56]/40 hover:text-[#0f6e56]"
              >
                Send your CV
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        heading="Work with TestoGauge"
        subheading="Whether you're an asset owner, engineer, or contractor — we're ready to discuss your monitoring requirements."
        primaryLabel="Contact Us"
        secondaryLabel="Explore Services"
        secondaryHref="/services"
      />
    </>
  );
}
