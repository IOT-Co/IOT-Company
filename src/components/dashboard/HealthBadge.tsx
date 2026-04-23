"use client";

const styles: Record<string, string> = {
  healthy:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-200/95",
  warning:
    "border-amber-500/35 bg-amber-500/10 text-amber-200/95",
  critical: "border-red-500/40 bg-red-500/10 text-red-200/95",
  offline: "border-zinc-500/40 bg-zinc-500/10 text-zinc-300/90",
};

export function HealthBadge({ state }: { state: string }) {
  const s = (state || "healthy").toLowerCase();
  const cls = styles[s] ?? styles.healthy;
  const label =
    s === "healthy"
      ? "Healthy"
      : s === "warning"
        ? "Warning"
        : s === "critical"
          ? "Critical"
          : s === "offline"
            ? "Offline"
            : state;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${cls}`}
    >
      {label}
    </span>
  );
}
