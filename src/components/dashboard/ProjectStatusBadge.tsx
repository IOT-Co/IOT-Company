import type { ProjectHealth as ProjectStatus } from "@/lib/iot/types";

const config: Record<ProjectStatus, { badge: string; dot: string; label: string }> = {
  healthy: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    label: "Healthy",
  },
  warning: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-400",
    label: "Warning",
  },
  degraded: {
    badge: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
    label: "Degraded",
  },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const cfg = config[status] ?? config.healthy;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider ${cfg.badge}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
