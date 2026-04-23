"use client";

import { Button } from "@/components/ui/Button";
import type { LucideIcon } from "lucide-react";

type Props = {
  icon?: LucideIcon;
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  primaryHref,
  primaryLabel,
  onPrimary,
  secondaryHref,
  secondaryLabel,
}: Props) {
  return (
    <div className="rounded-xl border border-border/80 bg-surface/30 px-8 py-14 text-center">
      {Icon ? (
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10">
          <Icon className="h-7 w-7 text-accent" aria-hidden />
        </div>
      ) : null}
      <h2 className="mt-6 font-display text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {primaryHref && primaryLabel ? (
          <Button href={primaryHref} variant="primary">
            {primaryLabel}
          </Button>
        ) : null}
        {onPrimary && primaryLabel ? (
          <Button type="button" variant="primary" onClick={onPrimary}>
            {primaryLabel}
          </Button>
        ) : null}
        {secondaryHref && secondaryLabel ? (
          <Button href={secondaryHref} variant="outline">
            {secondaryLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
