"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { motion, useReducedMotion } from "framer-motion";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";

export function PricingHero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-border pt-28 pb-20 sm:pt-32 sm:pb-24">
      <Image
        src={IOT_IMAGES.globeData}
        alt="Global connectivity and data networks"
        fill
        priority
        className="object-cover opacity-[0.22]"
        sizes="100vw"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-20%,rgba(59,130,246,0.14),transparent)]"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/75 via-background/90 to-background" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Pricing
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Pricing for Precision Monitoring
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Flexible plans for structural and geotechnical monitoring—from
            pilot deployments to large-scale infrastructure programs.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <Button href="/contact?topic=quote" variant="primary">
              Request a Quote
            </Button>
            <Button href="/contact" variant="outline">
              Talk to Sales
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
