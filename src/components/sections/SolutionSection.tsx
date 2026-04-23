"use client";

import { FadeInView, useReducedMotionAfterMount } from "@/components/ui/Motion";
import { motion } from "framer-motion";

type SolutionSectionProps = {
  title: string;
  description: string;
  bullets: string[];
  reverse?: boolean;
};

export function SolutionSection({
  title,
  description,
  bullets,
  reverse = false,
}: SolutionSectionProps) {
  const reduce = useReducedMotionAfterMount();

  return (
    <FadeInView>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={reverse ? "lg:order-2" : undefined}>
          <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h3>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {description}
          </p>
          <ul className="mt-6 space-y-3 text-sm text-muted sm:text-base">
            {bullets.map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <motion.div
          className={`relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-gradient-to-br from-accent/10 via-wash-soft to-transparent ${reverse ? "lg:order-1" : ""}`}
          aria-hidden
          initial={reduce ? false : { opacity: 0.85, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="tg-noise absolute inset-0 opacity-80" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:48px_48px]" />
          <div className="absolute bottom-6 left-6 right-6 border-t border-border pt-4 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Monitoring visualization
          </div>
        </motion.div>
      </div>
    </FadeInView>
  );
}
