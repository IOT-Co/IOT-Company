type StatCardProps = {
  label: string;
  value: string;
  sublabel?: string;
  trend?: { text: string; positive?: boolean };
  className?: string;
};

export function StatCard({
  label,
  value,
  sublabel,
  trend,
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`tg-card p-5 ${className}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1 text-sm text-muted">{sublabel}</p>
      ) : null}
      {trend ? (
        <p
          className={`mt-2 text-xs font-medium ${
            trend.positive === false
              ? "text-amber-400/90"
              : trend.positive === true
                ? "text-emerald-400/90"
                : "text-muted-foreground"
          }`}
        >
          {trend.text}
        </p>
      ) : null}
    </div>
  );
}
