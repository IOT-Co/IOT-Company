"use client";

import type { MouseEventHandler } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

const MotionLink = motion.create(Link);

const variants = {
  primary:
    "bg-brand text-white hover:bg-brand-dim border border-transparent shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_4px_18px_rgba(15,23,42,0.25)] hover:shadow-[0_4px_22px_rgba(15,23,42,0.32)] duration-200",
  outline:
    "border border-border bg-transparent text-foreground transition-[background-color,border-color] duration-200 hover:bg-surface-active hover:border-border-strong",
  ghost:
    "bg-transparent text-foreground transition-[background-color] duration-200 hover:bg-surface-active",
} as const;

type ButtonProps = {
  href?: string;
  /** Next.js Link prefetch; omit to prefetch only dashboard + auth (quieter dev preloads on marketing). */
  prefetch?: boolean;
  variant?: keyof typeof variants;
  children: React.ReactNode;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  form?: string;
  id?: string;
  name?: string;
  value?: string;
  "aria-label"?: string;
};

function defaultLinkPrefetch(href: string) {
  return (
    href.startsWith("/dashboard") ||
    href.startsWith("/sign-in") ||
    href.startsWith("/sign-up")
  );
}

export function Button({
  href,
  prefetch,
  variant = "primary",
  children,
  className = "",
  type = "button",
  disabled,
  onClick,
  form,
  id,
  name,
  value,
  "aria-label": ariaLabel,
}: ButtonProps) {
  const reduce = useReducedMotion();
  const base =
    "inline-flex min-h-11 min-w-[10rem] items-center justify-center rounded-xl px-6 py-2.5 text-sm font-medium tracking-wide transition-[background-color,border-color,box-shadow,color] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  const styles = `${base} ${variants[variant]} ${className} disabled:pointer-events-none disabled:opacity-45`;

  const motionProps = reduce
    ? {}
    : { whileHover: { scale: 1.01 }, whileTap: { scale: 0.99 } };

  if (href) {
    return (
      <MotionLink
        href={href}
        prefetch={prefetch ?? defaultLinkPrefetch(href)}
        className={styles}
        {...motionProps}
      >
        {children}
      </MotionLink>
    );
  }

  const isDisabled = Boolean(disabled);

  return (
    <motion.button
      type={type}
      className={styles}
      disabled={isDisabled}
      onClick={onClick}
      form={form}
      id={id}
      name={name}
      value={value}
      aria-label={ariaLabel}
      {...motionProps}
    >
      {children}
    </motion.button>
  );
}
