import Image from "next/image";
import type { ReactNode } from "react";

type MarketingHeroSplitProps = {
  children: ReactNode;
  imageSrc: string;
  imageAlt: string;
  className?: string;
  showScrollIndicator?: boolean;
};

/**
 * Full-viewport-style hero: copy on the left, IoT photography on the right (lg+).
 * Mobile stacks copy first; image below with fixed aspect.
 */
export function MarketingHeroSplit({
  children,
  imageSrc,
  imageAlt,
  className = "",
  showScrollIndicator = true,
}: MarketingHeroSplitProps) {
  return (
    <section
      className={`relative flex min-h-screen flex-col overflow-hidden lg:grid lg:min-h-[min(100dvh,920px)] lg:grid-cols-2 ${className}`}
      style={{
        background: "linear-gradient(135deg,#0f172a 0%,#0a4f3c 40%,#2563eb 70%,#03261f 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 lg:col-span-2"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 lg:col-span-2"
        style={{
          background:
            "radial-gradient(ellipse at 70% 50%,rgba(96,165,250,0.18) 0%,transparent 60%),radial-gradient(ellipse at 20% 80%,rgba(37,99,235,0.35) 0%,transparent 50%)",
        }}
      />

      <div className="relative z-10 flex flex-col justify-center px-6 py-24 lg:px-10 lg:py-32 xl:px-14">
        {children}
      </div>

      <div className="relative z-10 min-h-72 w-full lg:min-h-0">
        <div className="relative h-full min-h-72 lg:absolute lg:inset-0 lg:min-h-0 lg:rounded-tl-3xl lg:shadow-[0_-40px_80px_rgba(0,0,0,0.35)]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/90 via-[#0f172a]/25 to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-[#2563eb]/35 lg:to-[#0f172a]/80"
            aria-hidden
          />
        </div>
      </div>

      {showScrollIndicator ? (
        <div className="pointer-events-none absolute bottom-10 left-10 z-20 hidden flex-col items-center gap-3 lg:flex">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">Scroll</span>
          <div className="h-12 w-px animate-pulse bg-gradient-to-b from-white/35 to-transparent" />
        </div>
      ) : null}
    </section>
  );
}

/** Preset for default hero construction photo. */
export function defaultHeroImageProps() {
  return {
    imageSrc: "/images/marketing/iot/hero-construction.jpg",
    imageAlt: "Construction site with cranes and steel framework at dusk",
  };
}
