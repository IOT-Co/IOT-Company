import type { ProjectHealth as ProjectStatus } from "@/lib/iot/types";

const styles: Record<ProjectStatus, string> = {
  healthy:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-300/95",
  warning:
    "border-amber-500/40 bg-amber-500/10 text-amber-200/95",
  degraded:
    "border-red-500/40 bg-red-500/10 text-red-300/95",
};

const labels: Record<ProjectStatus, string> = {
  healthy: "Healthy",
  warning: "Warning",
  degraded: "Degraded",
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex rounded-sm border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
