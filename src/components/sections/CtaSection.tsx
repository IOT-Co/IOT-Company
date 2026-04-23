"use client";

import { Button } from "@/components/ui/Button";
import {
  FadeInView,
  ScrollRevealFloat,
  useReducedMotionAfterMount,
} from "@/components/ui/Motion";
import { motion } from "framer-motion";

type CtaSectionProps = {
  title: string;
  subtitle?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
};

export function CtaSection({
  title,
  subtitle,
  primary,
  secondary,
}: CtaSectionProps) {
  const reduce = useReducedMotionAfterMount();

  return (
    <section className="relative overflow-hidden border-y border-border bg-gradient-to-b from-wash-mid to-transparent py-24 sm:py-28">
      {!reduce ? (
        <motion.div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(59,130,246,0.12),transparent_55%)]"
          animate={{
            opacity: [0.85, 1, 0.85],
            scale: [1, 1.03, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(59,130,246,0.12),transparent_55%)]" />
      )}
      <ScrollRevealFloat className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              {subtitle}
            </p>
          ) : null}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-5">
            <Button href={primary.href} variant="primary">
              {primary.label}
            </Button>
            {secondary ? (
              <Button href={secondary.href} variant="outline">
                {secondary.label}
              </Button>
            ) : null}
          </div>
        </FadeInView>
      </ScrollRevealFloat>
    </section>
  );
}
