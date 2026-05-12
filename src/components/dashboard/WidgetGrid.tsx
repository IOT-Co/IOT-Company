import type { ReactNode } from "react";

type WidgetGridProps = {
  children: ReactNode;
  className?: string;
};

export function WidgetGrid({ children, className = "" }: WidgetGridProps) {
  return (
    <div className={`grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${className}`}>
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
  /** Optional CSS color for the left accent stripe. Defaults to brand blue. */
  accentColor?: string;
}) {
  const spanCls = span === 2 ? "md:col-span-2 xl:col-span-2 2xl:col-span-2" : "";
  const topColor = accentColor ?? "#2563eb";

  return (
    <div className={`flex min-h-[230px] flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.05),0_3px_12px_rgba(15,23,42,0.04)] ${spanCls} ${className}`}>
      {/* Left-edge accent stripe */}
      <div className="flex flex-1 flex-col">
        <div className="border-b border-border/60 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="h-4 w-0.5 rounded-full shrink-0" style={{ background: topColor }} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0f172a]/50">
                {title}
              </p>
              {subtitle ? (
                <p className="mt-0.5 text-[11px] text-muted">{subtitle}</p>
              ) : null}
            </div>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="min-h-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
