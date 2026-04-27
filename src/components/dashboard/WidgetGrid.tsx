import type { ReactNode } from "react";

type WidgetGridProps = {
  children: ReactNode;
  className?: string;
};

export function WidgetGrid({ children, className = "" }: WidgetGridProps) {
  return (
    <div className={`grid gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${className}`}>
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
  accentColor,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  span?: 1 | 2;
  /** Optional CSS color for the top accent bar. Defaults to brand teal. */
  accentColor?: string;
}) {
  const spanCls = span === 2 ? "md:col-span-2 xl:col-span-2 2xl:col-span-2" : "";
  const topColor = accentColor ?? "#0f6e56";

  return (
    <div className={`flex min-h-[265px] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_2px_12px_rgba(4,52,44,0.07)] ${spanCls} ${className}`}>
      {/* Colored top accent stripe */}
      <div className="h-1 w-full shrink-0" style={{ background: topColor }} />

      <div className="flex flex-1 flex-col p-5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#04342c]/55">
              {title}
            </p>
            {subtitle ? (
              <p className="mt-0.5 text-[11px] text-muted">{subtitle}</p>
            ) : null}
          </div>
        </div>
        <div className="mt-3 min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
