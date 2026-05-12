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
    title: "Reliability First",
    desc: "An alert that arrives late is almost as bad as no alert at all. We engineer for consistent, timely data delivery — with offline buffering and redundant notification paths.",
    Icon: Target,
  },
  {
    title: "Simple by Design",
    desc: "Monitoring should not require an IT team or an engineering degree. We build hardware and software that any business owner or manager can deploy, understand, and act on.",
    Icon: Shield,
  },
  {
    title: "Technical Excellence",
    desc: "Our team includes product engineers, firmware developers, data scientists, and commercial specialists committed to building the most reliable monitoring platform for businesses.",
    Icon: FlaskConical,
  },
  {
    title: "Client Partnership",
    desc: "We are not a supplier — we are a long-term partner who understands your business type, your compliance requirements, and your operational context.",
    Icon: Users,
  },
];

const CERTIFICATIONS = [
  { code: "ISO 9001:2015", name: "Quality Management System" },
  { code: "ISO/IEC 27001", name: "Information Security Management" },
  { code: "SOC 2 Type II", name: "Cloud Security & Data Privacy" },
  { code: "HACCP Aligned", name: "Food Safety Monitoring Standards" },
  { code: "USP 1079", name: "Pharmaceutical Storage Compliance" },
  { code: "WHO PQS", name: "Cold Chain Equipment Standards" },
  { code: "CSA IoT", name: "Canadian IoT Device Standards" },
  { code: "FCC / IC", name: "Radio Equipment Certification" },
];

const LEADERSHIP = [
  { name: "Ali Mirzaasgari", title: "Co-founder & CEO", background: "Sets product direction and go-to-market strategy — focused on making real-time environmental monitoring accessible to every commercial business" },
  { name: "Omid Kheirizadeh", title: "Co-founder & Engineering Director", background: "Leads hardware engineering and firmware development, ensuring every device delivers accurate, reliable readings in commercial environments" },
  { name: "Matin Movahedi", title: "Co-founder & CTO", background: "Drives platform architecture and data pipelines, building the cloud software that turns sensor readings into actionable business intelligence" },
  { name: "Sarah Chen", title: "VP Customer Success", background: "Leads onboarding, support, and compliance program design — helping businesses get full value from their monitoring programs" },
];

const PARTNERS = [
  "Sensirion", "Texas Instruments", "Nordic Semiconductor", "Semtech",
  "AWS IoT", "Twilio", "Stripe", "Vercel", "Cloudflare", "Supabase",
];

export default function CompanyPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#0f172a]/10 bg-[#dbeafe]/40 pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #ffffff 0%, transparent 55%), radial-gradient(circle at 72% 18%, rgba(96,165,250,0.18) 0, transparent 46%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionLabel variant="onLight">Company</SectionLabel>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl lg:text-6xl"
          >
            We protect what matters most
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-5 max-w-xl text-lg leading-relaxed text-[#0f172a]/75"
          >
            EnviroWatch is a commercial environmental monitoring company. We help restaurants, pharmacies, cold storage facilities, warehouses, server rooms, and businesses protect their operations with real-time sensor data and smart alerting.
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
                className="mt-5 font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl"
              >
                To make the invisible visible, in real time.
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 text-lg leading-relaxed text-[#0f172a]/70"
              >
                Equipment fails silently. A fridge compressor degrades over hours. A server room heats up on a quiet weekend. A medication storage unit drifts out of range overnight. Our mission is to put real-time environmental intelligence into every commercial space — so business owners and managers can act before a silent failure becomes a costly one.
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-4 text-base leading-relaxed text-[#0f172a]/65"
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
                  className="rounded-xl border border-[#0f172a]/12 bg-[#f8fafc] p-5 transition-shadow hover:shadow-md"
                >
                  <v.Icon className="h-5 w-5 text-brand" />
                  <h3 className="mt-3 font-semibold text-[#0f172a]">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0f172a]/65">{v.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section id="certifications" className="border-t border-[#0f172a]/10 bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <SectionLabel variant="onLight">Standards & Certifications</SectionLabel>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-4 font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl"
            >
              Qualified. Certified. Accountable.
            </motion.h2>
          </div>

          <div className="grid gap-px overflow-hidden rounded-xl border border-[#0f172a]/12 sm:grid-cols-2 lg:grid-cols-4">
            {CERTIFICATIONS.map((cert, i) => (
              <motion.div
                key={cert.code}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="bg-[#f8fafc] p-6 transition-colors hover:bg-[#eff6ff]"
              >
                <p className="font-display text-xl font-bold text-brand">{cert.code}</p>
                <p className="mt-2 text-sm text-[#0f172a]/70">{cert.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="border-t border-[#0f172a]/10 bg-white py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <SectionLabel variant="onLight">Leadership</SectionLabel>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-4 font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl"
            >
              The team behind EnviroWatch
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
                className="rounded-xl border border-[#0f172a]/12 bg-[#f8fafc] p-6 transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#dbeafe]">
                  <span className="font-display text-lg font-bold text-brand">
                    {person.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <h3 className="font-semibold text-[#0f172a]">{person.name}</h3>
                <p className="mt-1 text-sm font-medium text-brand">{person.title}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#0f172a]/65">{person.background}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety + R&D */}
      <section className="border-t border-[#0f172a]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionLabel variant="onLight">Safety</SectionLabel>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0f172a]">
                Safety is non-negotiable
              </h2>
              <p className="mt-4 text-[#0f172a]/70">
                All EnviroWatch installations are carried out under documented quality and safety protocols. Device setup, configuration validation, and alert testing are standard for every deployment.
              </p>
              <ul className="mt-6 space-y-2">
                {["Documented device validation and alert testing for every deployment", "Quality management system — ISO 9001:2015 aligned", "Data security and privacy by design — SOC 2 Type II", "Incident reporting and continuous improvement process"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#0f172a]/70">
                    <span className="h-1 w-1 rounded-full bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionLabel variant="onLight">R&amp;D</SectionLabel>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0f172a]">
                Continuous innovation
              </h2>
              <p className="mt-4 text-[#0f172a]/70">
                Our R&D team works at the intersection of sensor hardware, wireless communications, and cloud data science — developing the next generation of monitoring systems for commercial environments and evolving compliance requirements.
              </p>
              <ul className="mt-6 space-y-2">
                {["AI-assisted anomaly detection", "Ultra-low-power MEMS sensor platforms", "Satellite IoT integration", "Digital twin development"].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#0f172a]/70">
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
      <section id="partners" className="border-t border-[#0f172a]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <SectionLabel variant="onLight">Partners</SectionLabel>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0f172a]"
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
                className="rounded-lg border border-[#0f172a]/12 bg-[#f8fafc] px-5 py-2.5"
              >
                <span className="text-sm font-semibold text-[#0f172a]/60">{partner}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Careers */}
      <section id="careers" className="border-t border-[#0f172a]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
            <div>
              <SectionLabel variant="onLight">Careers</SectionLabel>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mt-4 font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl"
              >
                Build the future of monitoring
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 max-w-xl text-lg text-[#0f172a]/70"
              >
                We hire engineers, data scientists, and technical specialists who want to work on problems that matter — protecting critical infrastructure around the world.
              </motion.p>
            </div>
            <div className="flex flex-wrap gap-4 lg:justify-end">
              <Link
                href="/careers"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f172a] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2563eb]"
              >
                View open positions
              </Link>
              <Link
                href="mailto:careers@envirowatch.com"
                className="inline-flex items-center gap-2 rounded-lg border border-[#0f172a]/20 bg-white px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#0f172a] transition-all hover:border-[#2563eb]/40 hover:text-[#2563eb]"
              >
                Send your CV
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTASection
        heading="Work with EnviroWatch"
        subheading="Whether you're a business owner, facility manager, or operations team — we're ready to discuss your monitoring requirements."
        primaryLabel="Contact Us"
        secondaryLabel="Explore Services"
        secondaryHref="/services"
      />
    </>
  );
}
