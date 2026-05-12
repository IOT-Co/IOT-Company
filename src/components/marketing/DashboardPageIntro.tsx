import Image from "next/image";
import type { ReactNode } from "react";

type DashboardPageIntroProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  imageSrc?: string;
  imageAlt?: string;
  children?: ReactNode;
};

export function DashboardPageIntro({
  title,
  description,
  eyebrow,
  imageSrc,
  imageAlt = "",
  children,
}: DashboardPageIntroProps) {
  return (
    <div className="mb-8 space-y-5">
      {imageSrc ? (
        <div className="relative h-40 w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card-value)] sm:h-48">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 896px"
            className="object-cover opacity-85"
          />
          {/* Gradient overlay */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0f172a]/80 via-[#0f172a]/50 to-transparent"
            aria-hidden
          />
          {/* Accent top line */}
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#60a5fa] via-[#2563eb] to-transparent" aria-hidden />

          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7">
            {eyebrow ? (
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#60a5fa]">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/72">
                {description}
              </p>
            ) : null}
          </div>
        </div>
      ) : (
        <header className="space-y-1.5">
          {eyebrow ? (
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2563eb]">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {description}
            </p>
          ) : null}
        </header>
      )}
      {children}
    </div>
  );
}
