"use client";

import { Button } from "@/components/ui/Button";
import { useReducedMotionAfterMount } from "@/components/ui/Motion";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const line1 = "Real-Time Environmental";
const line2 = "Monitoring for Business";
const subheading =
  "Smart sensors and instant alerts for commercial spaces — restaurants, pharmacies, cold storage, warehouses, server rooms, and more.";

const lineEase = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotionAfterMount();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 72]);
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.75],
    [1, reduce ? 1 : 0.4],
  );

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100dvh] flex-col justify-center overflow-hidden pt-20 pb-20 sm:pt-24"
      aria-label="EnviroWatch hero"
    >
      <motion.div
        style={{ y, opacity }}
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden
      >
        {!reduce ? (
          <motion.div
            className="absolute left-1/2 top-[18%] h-[min(88vw,640px)] w-[min(88vw,640px)] -translate-x-1/2 rounded-full bg-accent/25 blur-[100px]"
            animate={{
              scale: [1, 1.08, 1],
              opacity: [0.35, 0.52, 0.35],
            }}
            transition={{
              duration: 14,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ) : (
          <div className="absolute left-1/2 top-[18%] h-[min(88vw,640px)] w-[min(88vw,640px)] -translate-x-1/2 rounded-full bg-accent/22 blur-[100px]" />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(37,99,235,0.12),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_80%_60%,rgba(37,99,235,0.05),transparent)]" />
        <div className="tg-noise absolute inset-0" />
        <div
          className="absolute inset-0 opacity-60 [background-size:56px_56px]"
          style={{
            backgroundImage: `linear-gradient(90deg, var(--marketing-grid-line) 1px, transparent 1px), linear-gradient(0deg, var(--marketing-grid-line) 1px, transparent 1px)`,
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 25%, transparent 65%)",
            maskImage:
              "radial-gradient(ellipse at center, black 25%, transparent 65%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent" />
      </motion.div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: lineEase }}
          className="max-w-4xl"
        >
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            ENVIROWATCH
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-7xl">
            <span className="sr-only">
              Real-Time Environmental Monitoring for Business
            </span>
            <span className="block overflow-hidden" aria-hidden>
              <motion.span
                className="block"
                initial={reduce ? false : { y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.75, ease: lineEase, delay: 0.06 }}
              >
                {line1}
              </motion.span>
            </span>
            <span className="mt-1 block overflow-hidden sm:mt-0" aria-hidden>
              <motion.span
                className="block text-muted"
                initial={reduce ? false : { y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.75, ease: lineEase, delay: 0.14 }}
              >
                {line2}
              </motion.span>
            </span>
          </h1>
          <motion.p
            className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg lg:text-xl"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: lineEase, delay: 0.32 }}
          >
            {subheading}
          </motion.p>
          <motion.div
            className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: lineEase, delay: 0.42 }}
          >
            <Button href="/products" variant="primary">
              Explore Products
            </Button>
            <Button href="/contact" variant="outline">
              Request Consultation
            </Button>
            <Button href="/dashboard" variant="ghost">
              View dashboard
            </Button>
            <Button href="/sign-in?demo=1" variant="outline">
              Try demo
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
