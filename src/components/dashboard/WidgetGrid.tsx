import type { ReactNode } from "react";

type WidgetGridProps = {
  children: ReactNode;
  className?: string;
};

/** Modular dashboard layout — reorder by changing children order in parent */
export function WidgetGrid({ children, className = "" }: WidgetGridProps) {
  return (
    <div
      className={`grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${className}`}
    >
      {children}
    </div>
  );
}

export function WidgetShell({
  title,
  subtitle,
  children,
  className = "",
  span = 1,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  /** 1 = one cell, 2 = span 2 cols on xl */
  span?: 1 | 2;
}) {
  const spanCls =
    span === 2 ? "md:col-span-2 xl:col-span-2 2xl:col-span-2" : "";
  return (
    <div
      className={`flex min-h-[220px] flex-col tg-card p-5 ${spanCls} ${className}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </p>
      {subtitle ? (
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      ) : null}
      <div className="mt-3 min-h-0 flex-1">{children}</div>
    </div>
  );
}
