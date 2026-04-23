type TrendBarsProps = {
  values: readonly number[];
  label?: string;
  className?: string;
};

/** CSS-only mini bar chart (0–100 per value). */
export function TrendBars({ values, label, className = "" }: TrendBarsProps) {
  const max = Math.max(1, ...values);
  return (
    <div
      className={`tg-card p-5 ${className}`}
    >
      {label ? (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {label}
        </p>
      ) : null}
      <p className={`font-display text-sm font-semibold text-foreground ${label ? "mt-3" : ""}`}>
        Data ingestion volume
      </p>
      <p className="mt-1 text-xs text-muted-foreground">Last 14 days (demo)</p>
      <div
        className="mt-4 flex h-24 items-end gap-0.5 sm:gap-1"
        role="img"
        aria-label="Ingestion trend, last fourteen days"
      >
        {values.map((v, i) => (
          <div
            key={i}
            className="min-w-0 flex-1 rounded-t-sm bg-accent/80 transition-colors hover:bg-accent"
            style={{ height: `${(v / max) * 100}%`, minHeight: "4px" }}
            title={`Day ${i + 1}: ${v}%`}
          />
        ))}
      </div>
    </div>
  );
}
