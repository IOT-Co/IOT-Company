"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface CTASectionProps {
  heading?: string;
  subheading?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
}

export function CTASection({
  heading = "Talk to our team",
  subheading = "Discuss your business type, locations, and monitoring goals with an EnviroWatch specialist.",
  primaryLabel = "Request a Quote",
  primaryHref = "/contact",
  secondaryLabel = "Explore Products",
  secondaryHref = "/products",
  className = "",
}: CTASectionProps) {
  return (
    <section className={`border-y border-[#0f172a]/10 bg-[#f1f5f9] ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 py-16 text-[#0f172a] md:grid-cols-2 md:items-center md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#0f172a]/72 sm:text-lg">{subheading}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="flex flex-col gap-3 sm:flex-row md:justify-end"
          >
            <Link
              href={primaryHref}
              className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0f172a] px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors duration-200 hover:bg-[#2563eb]"
            >
              {primaryLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            {secondaryLabel && (
              <Link
                href={secondaryHref ?? "/"}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#0f172a]/22 bg-white/90 px-6 py-3 text-sm font-bold uppercase tracking-wider text-[#0f172a] transition-colors duration-200 hover:border-[#2563eb]/40 hover:bg-white"
              >
                {secondaryLabel}
              </Link>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
