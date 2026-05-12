import type { ReactNode } from "react";
import { B2BContainer } from "./B2BContainer";

export type B2BSectionVariant = "white" | "warm" | "surface" | "dark";

type B2BSectionProps = {
  variant?: B2BSectionVariant;
  pad?: "none" | "sm" | "md" | "lg";
  children: ReactNode;
  className?: string;
  /** When false, children are not wrapped (e.g. full-bleed hero with manual B2BContainer). */
  contain?: boolean;
};

const variantClass: Record<B2BSectionVariant, string> = {
  white: "bg-white text-[#0f172a]",
  warm: "bg-[#f1f5f9] text-[#0f172a]",
  surface: "bg-[#eff6ff]/60 text-[#0f172a]",
  dark: "bg-[#0f172a] text-white",
};

const padClass = {
  none: "",
  sm: "py-10 sm:py-12",
  md: "py-14 sm:py-16 lg:py-20",
  lg: "py-16 sm:py-20 lg:py-24",
};

export function B2BSection({
  variant = "white",
  pad = "md",
  children,
  className = "",
  contain = true,
}: B2BSectionProps) {
  const py = padClass[pad];
  return (
    <section className={`${variantClass[variant]} ${py} ${className}`.trim()}>
      {contain ? <B2BContainer>{children}</B2BContainer> : children}
    </section>
  );
}
