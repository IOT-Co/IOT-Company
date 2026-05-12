type AlertSeverity = "info" | "warning" | "critical";

type AlertItem = {
  id: string;
  severity: AlertSeverity;
  title: string;
  projectName?: string;
  createdAtLabel: string;
  acknowledged: boolean;
};

const severityConfig: Record<AlertSeverity, {
  dot: string;
  badge: string;
  badgeText: string;
  icon: string;
}> = {
  info: {
    dot: "bg-sky-400",
    badge: "bg-sky-50 ring-1 ring-sky-200/80",
    badgeText: "text-sky-700",
    icon: "ℹ",
  },
  warning: {
    dot: "bg-amber-400",
    badge: "bg-amber-50 ring-1 ring-amber-200/80",
    badgeText: "text-amber-700",
    icon: "⚠",
  },
  critical: {
    dot: "bg-red-500",
    badge: "bg-red-50 ring-1 ring-red-200/80",
    badgeText: "text-red-700",
    icon: "!",
  },
};

type AlertListProps = {
  alerts: readonly AlertItem[];
  compact?: boolean;
};

export function AlertList({ alerts, compact = false }: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <div className="tg-card flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
        <svg className="h-8 w-8 text-[#60a5fa]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="9" />
        </svg>
        <p className="text-sm font-medium text-foreground">All clear</p>
        <p className="text-xs text-muted">No alerts match the current filter.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {alerts.map((a) => {
        const cfg = severityConfig[a.severity];
        return (
          <li
            key={a.id}
            className={`tg-card flex gap-4 p-4 transition-colors hover:bg-surface-hover ${
              !a.acknowledged && a.severity === "critical" ? "ring-1 ring-red-200/60" : ""
            }`}
          >
            {/* Severity indicator */}
            <div className="flex shrink-0 flex-col items-center pt-0.5">
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${cfg.badge} ${cfg.badgeText}`}>
                {cfg.icon}
              </span>
              {!compact && <div className="mt-2 w-px flex-1 bg-border" />}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cfg.badge} ${cfg.badgeText}`}>
                  {a.severity}
                </span>
                {a.acknowledged ? (
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                      <path d="M2 6l2.5 2.5L10 3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Acknowledged
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-foreground">
                    <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                    Open
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[13.5px] font-medium leading-snug text-foreground">{a.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {!compact && a.projectName ? `${a.projectName} · ` : ""}
                {a.createdAtLabel}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
