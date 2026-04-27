import Image from "next/image";
import type { ReactNode } from "react";

type DashboardPageIntroProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  /** Optional banner image (self-hosted path). */
  imageSrc?: string;
  imageAlt?: string;
  children?: ReactNode;
};

/**
 * Shared intro chrome for dashboard pages: title, copy, optional IoT banner.
 */
export function DashboardPageIntro({
  title,
  description,
  eyebrow,
  imageSrc,
  imageAlt = "",
  children,
}: DashboardPageIntroProps) {
  return (
    <div className="mb-8 space-y-6">
      {imageSrc ? (
        <div className="relative h-36 w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card-value)] sm:h-44">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 896px"
            className="object-cover opacity-90"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent"
            aria-hidden
          />
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-6">
            {eyebrow ? (
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {title}
            </h1>
            {description ? (
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted sm:text-base">{description}</p>
            ) : null}
          </div>
        </div>
      ) : (
        <header className="space-y-2">
          {eyebrow ? (
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
          ) : null}
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{description}</p>
          ) : null}
        </header>
      )}
      {children}
    </div>
  );
}
