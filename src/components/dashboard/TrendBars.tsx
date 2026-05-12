type TrendBarsProps = {
  values: readonly number[];
  label?: string;
  className?: string;
};

export function TrendBars({ values, label, className = "" }: TrendBarsProps) {
  const max = Math.max(1, ...values);
  const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  const trend = values.length >= 2
    ? values[values.length - 1] > values[values.length - 2]
      ? "up"
      : values[values.length - 1] < values[values.length - 2]
        ? "down"
        : "flat"
    : "flat";

  return (
    <div className={`tg-card relative overflow-hidden p-5 ${className}`}>
      {/* Top accent gradient */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#2563eb] to-[#60a5fa]" />

      {label ? (
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </p>
      ) : null}

      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={`font-display text-sm font-semibold text-foreground ${label ? "mt-2" : ""}`}>
            Data ingestion volume
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Last 14 days</p>
        </div>
        <span
          className={`mt-1 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            trend === "up"
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : trend === "down"
                ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                : "bg-surface-muted text-muted-foreground"
          }`}
        >
          {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"} {Math.round(avg)}%
        </span>
      </div>

      <div
        className="mt-4 flex h-24 items-end gap-0.5 sm:gap-[3px]"
        role="img"
        aria-label="Ingestion trend, last fourteen days"
      >
        {values.map((v, i) => (
          <div
            key={i}
            className="group relative min-w-0 flex-1 cursor-default rounded-t-sm transition-all hover:opacity-90"
            style={{
              height: `${(v / max) * 100}%`,
              minHeight: "4px",
              background: `linear-gradient(to top, #2563eb, #60a5fa)`,
              opacity: 0.55 + (v / max) * 0.45,
            }}
            title={`Day ${i + 1}: ${v}%`}
          />
        ))}
      </div>
    </div>
  );
}
