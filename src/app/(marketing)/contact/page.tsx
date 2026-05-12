"use client";

import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { MarketingDarkHero } from "@/components/marketing/MarketingDarkHero";
import { SITE } from "@/lib/constants";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { SectionLabel } from "@/components/website/SectionLabel";
import { QuoteForm } from "@/components/website/QuoteForm";

const CONTACT_INFO = [
  {
    icon: Mail,
    label: "Email",
    value: SITE.email,
    href: `mailto:${SITE.email}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+1 (800) ENV-WATCH",
    href: "tel:+18003683224",
  },
  {
    icon: MapPin,
    label: "Headquarters",
    value: "Calgary, Alberta, Canada",
    href: undefined,
  },
  {
    icon: Clock,
    label: "Response time",
    value: "Within 1 business day",
    href: undefined,
  },
];

const OFFICES = [
  { city: "Calgary", country: "Canada", code: "CA", role: "Global HQ" },
  { city: "Dubai", country: "UAE", code: "UAE", role: "MENA Office" },
  { city: "Perth", country: "Australia", code: "AU", role: "APAC Office" },
  { city: "London", country: "United Kingdom", code: "UK", role: "Europe Office" },
];

export default function ContactPage() {
  return (
    <>
      <MarketingDarkHero
        imageSrc={IOT_IMAGES.heroConstruction}
        imageAlt="Major infrastructure construction site at dusk"
      >
        <SectionLabel variant="onLight">Contact</SectionLabel>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl lg:text-6xl"
        >
          Talk to our engineers
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="mt-5 max-w-xl text-lg leading-relaxed text-[#0f172a]/75"
        >
          Share your asset type, risk drivers, and monitoring goals. We&apos;ll align sensor strategy and data
          delivery to the decisions you must make.
        </motion.p>
      </MarketingDarkHero>

      <section className="border-t border-[#0f172a]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl font-bold text-[#0f172a]">Get in touch</h2>
              <p className="mt-3 text-base leading-relaxed text-[#0f172a]/70">
                EnviroWatch supports business owners, facility managers, and operations teams who need reliable environmental monitoring — not guesswork.
              </p>

              <div className="mt-8 space-y-5">
                {CONTACT_INFO.map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    className="flex items-start gap-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0f172a]/10 bg-[#f8fafc]">
                      <item.icon className="h-4 w-4 text-[#2563eb]" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#0f172a]/50">
                        {item.label}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="mt-0.5 block text-sm font-medium text-[#2563eb] transition-colors hover:text-[#0f172a]"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-sm text-[#0f172a]/80">{item.value}</p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-10 border-t border-[#0f172a]/10 pt-10">
                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0f172a]/50">
                  Global offices
                </p>
                <div className="space-y-2">
                  {OFFICES.map((office, i) => (
                    <motion.div
                      key={office.city}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.07 }}
                      className="flex items-center justify-between rounded-lg border border-[#0f172a]/10 bg-[#f8fafc] px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-[#0f172a]/45">{office.code}</span>
                        <div>
                          <p className="text-sm font-medium text-[#0f172a]">{office.city}</p>
                          <p className="text-xs text-[#0f172a]/55">{office.country}</p>
                        </div>
                      </div>
                      <span className="rounded bg-[#dbeafe] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#2563eb]">
                        {office.role}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <QuoteForm dark={false} />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#0f172a]/10 bg-[#f8fafc] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-xl border border-[#0f172a]/10 bg-white"
            style={{ height: 280 }}
          >
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <MapPin className="mx-auto h-8 w-8 text-[#2563eb]/60" />
                <p className="mt-3 text-sm font-medium text-[#0f172a]/70">Global office locations</p>
                <p className="mt-1 text-xs text-[#0f172a]/50">Calgary · Dubai · Perth · London</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
