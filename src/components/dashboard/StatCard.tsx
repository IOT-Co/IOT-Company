import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  sublabel?: string;
  trend?: { text: string; positive?: boolean };
  className?: string;
  accent?: "default" | "warning" | "danger" | "success" | "info";
  icon?: LucideIcon;
};

const ACCENT_MAP: Record<string, {
  borderTop: string;
  iconBg: string;
  iconColor: string;
  trendBg: string;
  trendText: string;
  trendRing: string;
}> = {
  default: {
    borderTop: "bg-gradient-to-r from-[#2563eb] to-[#60a5fa]",
    iconBg: "bg-[#dbeafe]",
    iconColor: "text-[#2563eb]",
    trendBg: "bg-[#dbeafe]",
    trendText: "text-[#2563eb]",
    trendRing: "ring-[#60a5fa]/40",
  },
  success: {
    borderTop: "bg-gradient-to-r from-emerald-500 to-emerald-400",
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    trendBg: "bg-emerald-50",
    trendText: "text-emerald-700",
    trendRing: "ring-emerald-200",
  },
  warning: {
    borderTop: "bg-gradient-to-r from-amber-500 to-amber-400",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    trendBg: "bg-amber-50",
    trendText: "text-amber-700",
    trendRing: "ring-amber-200",
  },
  danger: {
    borderTop: "bg-gradient-to-r from-red-500 to-rose-400",
    iconBg: "bg-red-50",
    iconColor: "text-red-600",
    trendBg: "bg-red-50",
    trendText: "text-red-700",
    trendRing: "ring-red-200",
  },
  info: {
    borderTop: "bg-gradient-to-r from-[#2563eb] to-[#60a5fa]",
    iconBg: "bg-[#dbeafe]",
    iconColor: "text-[#2563eb]",
    trendBg: "bg-[#dbeafe]",
    trendText: "text-[#2563eb]",
    trendRing: "ring-[#60a5fa]/40",
  },
};

export function StatCard({
  label,
  value,
  sublabel,
  trend,
  className = "",
  accent = "default",
  icon: Icon,
}: StatCardProps) {
  const am = ACCENT_MAP[accent] ?? ACCENT_MAP.default;

  const trendCls = trend
    ? `inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${am.trendBg} ${am.trendText} ${am.trendRing}`
    : "";

  return (
    <div className={`tg-card relative overflow-hidden p-5 ${className}`}>
      {/* Accent top bar */}
      <div className={`absolute inset-x-0 top-0 h-[3px] ${am.borderTop}`} />

      <div className="flex items-start justify-between gap-3 pt-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        {Icon ? (
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${am.iconBg}`}>
            <Icon className={`h-[18px] w-[18px] ${am.iconColor}`} aria-hidden />
          </span>
        ) : null}
      </div>

      <p className="mt-3 font-display text-[2rem] font-bold leading-none tracking-tight text-foreground">
        {value}
      </p>

      {sublabel ? (
        <p className="mt-1.5 text-xs leading-relaxed text-muted">{sublabel}</p>
      ) : null}

      {trend ? (
        <p className={`mt-3.5 ${trendCls}`}>
          {trend.positive === true
            ? "↑"
            : trend.positive === false
              ? "↓"
              : "·"}{" "}
          {trend.text}
        </p>
      ) : null}
    </div>
  );
}
