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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-muted/50 px-8 py-16 text-center">
      {Icon ? (
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#dbeafe] to-[#bfdbfe] shadow-sm ring-1 ring-[#60a5fa]/30">
          <Icon className="h-7 w-7 text-[#2563eb]" aria-hidden />
        </div>
      ) : null}
      <h2 className="mt-5 font-display text-[1.125rem] font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mx-auto mt-2.5 max-w-sm text-[13.5px] leading-relaxed text-muted">
        {description}
      </p>
      {(primaryHref || onPrimary || secondaryHref) && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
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
      )}
    </div>
  );
}
