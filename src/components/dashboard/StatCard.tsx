import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string;
  sublabel?: string;
  trend?: { text: string; positive?: boolean };
  className?: string;
  accent?: "default" | "warning" | "danger" | "success";
  icon?: LucideIcon;
};

const ACCENT_MAP: Record<string, { border: string; iconBg: string; iconColor: string }> = {
  default:  { border: "border-t-4 border-t-[#0f6e56]/40", iconBg: "bg-[#0f6e56]/10", iconColor: "text-[#0f6e56]" },
  success:  { border: "border-t-4 border-t-emerald-500", iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
  warning:  { border: "border-t-4 border-t-amber-400", iconBg: "bg-amber-50", iconColor: "text-amber-600" },
  danger:   { border: "border-t-4 border-t-red-500", iconBg: "bg-red-50", iconColor: "text-red-600" },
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
  const trendPositive = trend?.positive;
  const trendCls =
    trendPositive === false
      ? "inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
      : trendPositive === true
        ? "inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200"
        : "inline-flex items-center gap-1 rounded-full bg-[#04342c]/5 px-2.5 py-0.5 text-[11px] font-medium text-[#04342c]/55";

  return (
    <div className={`tg-card overflow-hidden p-5 ${am.border} ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </p>
        {Icon ? (
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${am.iconBg}`}>
            <Icon className={`h-4 w-4 ${am.iconColor}`} aria-hidden />
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-display text-[2rem] font-extrabold tracking-tight text-foreground leading-none">
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1.5 text-xs text-muted">{sublabel}</p>
      ) : null}
      {trend ? (
        <p className={`mt-3 ${trendCls}`}>
          {trendPositive === true ? "↑ " : trendPositive === false ? "↓ " : "· "}
          {trend.text}
        </p>
      ) : null}
    </div>
  );
}
