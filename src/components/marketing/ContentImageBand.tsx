import Image from "next/image";
import type { ReactNode } from "react";

type ContentImageBandProps = {
  imageSrc: string;
  imageAlt: string;
  title: string;
  description?: string;
  /** When false, image appears on the left (desktop). */
  imageRight?: boolean;
  children?: ReactNode;
  className?: string;
};

/**
 * Full-width section: photography + copy for marketing interior pages.
 */
export function ContentImageBand({
  imageSrc,
  imageAlt,
  title,
  description,
  imageRight = true,
  children,
  className = "",
}: ContentImageBandProps) {
  const imageBlock = (
    <div className="relative min-h-[240px] overflow-hidden rounded-2xl border border-border-strong/60 bg-surface shadow-[var(--shadow-card-value)] sm:min-h-[280px] lg:min-h-[320px]">
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-tr from-background/50 via-transparent to-transparent"
        aria-hidden
      />
    </div>
  );

  const textBlock = (
    <div className="flex flex-col justify-center">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{description}</p>
      ) : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );

  const imageOrder = imageRight ? "order-1 lg:order-2" : "order-1 lg:order-1";
  const textOrder = imageRight ? "order-2 lg:order-1" : "order-2 lg:order-2";

  return (
    <section
      className={`border-y border-border bg-gradient-to-b from-surface-muted/40 to-transparent py-14 sm:py-16 ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className={imageOrder}>{imageBlock}</div>
          <div className={textOrder}>{textBlock}</div>
        </div>
      </div>
    </section>
  );
}
