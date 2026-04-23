type AlertSeverity = "info" | "warning" | "critical";

type AlertItem = {
  id: string;
  severity: AlertSeverity;
  title: string;
  projectName?: string;
  createdAtLabel: string;
  acknowledged: boolean;
};

const severityStyles: Record<AlertSeverity, { bar: string; label: string }> = {
  info: {
    bar: "bg-sky-500/70",
    label: "text-sky-300/90",
  },
  warning: {
    bar: "bg-amber-500/80",
    label: "text-amber-200/90",
  },
  critical: {
    bar: "bg-red-500/85",
    label: "text-red-300/90",
  },
};

type AlertListProps = {
  alerts: readonly AlertItem[];
  compact?: boolean;
};

export function AlertList({ alerts, compact = false }: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <div className="tg-card px-4 py-8 text-center text-sm text-muted">
        No alerts match the current filter.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {alerts.map((a) => {
        const sev = severityStyles[a.severity];
        return (
          <li key={a.id} className="flex gap-3 tg-card p-4">
            <div
              className={`mt-0.5 h-full w-1 shrink-0 rounded-full ${sev.bar}`}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-semibold uppercase tracking-wide ${sev.label}`}
                >
                  {a.severity}
                </span>
                {a.acknowledged ? (
                  <span className="text-xs text-muted-foreground">Acknowledged</span>
                ) : (
                  <span className="text-xs font-medium text-foreground">Open</span>
                )}
              </div>
              <p className="mt-1 text-sm text-foreground">{a.title}</p>
              {!compact ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {a.projectName ?? "—"} · {a.createdAtLabel}
                </p>
              ) : (
                <p className="mt-1 text-xs text-muted-foreground">
                  {a.createdAtLabel}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
