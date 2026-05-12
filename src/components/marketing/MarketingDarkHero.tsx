"use client";

import Image from "next/image";
import type { ReactNode } from "react";

type MarketingDarkHeroProps = {
  imageSrc: string;
  imageAlt: string;
  children: ReactNode;
  className?: string;
};

/**
 * Photo-backed marketing hero with a light scrim so content uses dark type
 * (contact, products, industries listings).
 */
export function MarketingDarkHero({
  imageSrc,
  imageAlt,
  children,
  className = "",
}: MarketingDarkHeroProps) {
  return (
    <section className={`relative overflow-hidden border-b border-[#0f172a]/10 pb-16 pt-28 sm:pb-20 sm:pt-32 ${className}`}>
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/93 to-white/55" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/40 to-[#f8fafc]/95" aria-hidden />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}
