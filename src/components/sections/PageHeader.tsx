import Image from "next/image";

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Replaces the default “ENVIROWATCH” eyebrow when set */
  eyebrow?: string;
  variant?: "default" | "split";
  imageSrc?: string;
  imageAlt?: string;
  /** When variant is split, controls image column side on large screens. */
  imagePosition?: "left" | "right";
};

export function PageHeader({
  title,
  description,
  eyebrow,
  variant = "default",
  imageSrc,
  imageAlt = "",
  imagePosition = "right",
}: PageHeaderProps) {
  if (variant === "split" && imageSrc) {
    const imageOnLeft = imagePosition === "left";
    const textOrder =
      "order-2 " + (imageOnLeft ? "lg:order-2" : "lg:order-1");
    const imageOrder =
      "order-1 " + (imageOnLeft ? "lg:order-1" : "lg:order-2");

    const imageBlock = (
      <div
        className={`relative min-h-[220px] overflow-hidden rounded-2xl border border-border-strong/50 bg-surface shadow-[var(--shadow-card-value)] sm:min-h-[260px] lg:min-h-[280px] ${imageOrder}`}
      >
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 42vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-tr from-background/45 via-transparent to-transparent"
          aria-hidden
        />
      </div>
    );

    const textBlock = (
      <div className={textOrder}>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          {eyebrow ?? "ENVIROWATCH"}
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {description}
          </p>
        ) : null}
      </div>
    );

    return (
      <div className="border-b border-border bg-gradient-to-b from-wash-soft to-transparent pt-28 pb-14 sm:pt-32 sm:pb-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8">
          {textBlock}
          {imageBlock}
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-border bg-gradient-to-b from-wash-soft to-transparent pt-28 pb-16 sm:pt-32 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          {eyebrow ?? "ENVIROWATCH"}
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
