"use client";

import { motion } from "framer-motion";

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
  variant?: "brand" | "muted" | "white" | "onLight";
  animate?: boolean;
}

export function SectionLabel({
  children,
  className = "",
  variant = "white",
  animate = true,
}: SectionLabelProps) {
  const colorClass =
    variant === "brand"
      ? "text-brand"
      : variant === "white"
        ? "text-white/40"
        : variant === "onLight"
          ? "text-[#0f6e56]"
          : "text-muted-foreground";

  const content = (
    <span
      className={`inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] ${colorClass} ${className}`}
    >
      <span className="h-px w-4 bg-current opacity-60" />
      {children}
    </span>
  );

  if (!animate) return content;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.5 }}
    >
      {content}
    </motion.div>
  );
}
