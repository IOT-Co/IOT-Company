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
  heading = "Talk to our engineers",
  subheading = "Discuss your asset type, risk drivers, and monitoring goals with a TestoGauge specialist.",
  primaryLabel = "Request a Quote",
  primaryHref = "/contact",
  secondaryLabel = "Explore Products",
  secondaryHref = "/products",
  className = "",
}: CTASectionProps) {
  return (
    <section className={`border-y border-[#04342c]/10 bg-[#f1efe8] ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 py-16 text-[#04342c] md:grid-cols-2 md:items-center md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#04342c]/72 sm:text-lg">{subheading}</p>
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
              className="group inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#04342c] px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors duration-200 hover:bg-[#0f6e56]"
            >
              {primaryLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            {secondaryLabel && (
              <Link
                href={secondaryHref ?? "/"}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#04342c]/22 bg-white/90 px-6 py-3 text-sm font-bold uppercase tracking-wider text-[#04342c] transition-colors duration-200 hover:border-[#0f6e56]/40 hover:bg-white"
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
