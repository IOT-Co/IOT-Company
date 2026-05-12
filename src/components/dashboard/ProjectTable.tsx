import Link from "next/link";
import type { DemoProject } from "@/lib/dashboard-demo";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

type ProjectTableProps = {
  projects: readonly DemoProject[];
  showConsoleLink?: boolean;
};

export function ProjectTable({
  projects,
  showConsoleLink = true,
}: ProjectTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-muted">
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Project
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Region
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Status
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Sensors
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Last reading
            </th>
            {showConsoleLink ? (
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Actions
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id} className="border-b border-border transition-colors last:border-0 hover:bg-surface-muted/40">
              <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
              <td className="px-4 py-3 text-muted">{p.region}</td>
              <td className="px-4 py-3">
                <ProjectStatusBadge status={p.status} />
              </td>
              <td className="px-4 py-3 text-foreground">{p.sensorCount}</td>
              <td className="px-4 py-3 text-muted">{p.lastReadingLabel}</td>
              {showConsoleLink ? (
                <td className="px-4 py-3">
                  <Link
                    href="/contact"
                    className="text-xs font-medium text-accent hover:text-foreground"
                  >
                    Request console
                  </Link>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
