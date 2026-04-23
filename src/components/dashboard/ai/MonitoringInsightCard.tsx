"use client";

export function MonitoringInsightCard({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="tg-card p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {eyebrow}
      </p>
      <h3 className="mt-2 font-display text-base font-semibold text-foreground">{title}</h3>
      <div className="mt-3 text-sm text-muted">{children}</div>
    </div>
  );
}
