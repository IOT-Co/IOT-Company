import { djangoApiBase } from "@/lib/api/django";

export type DashboardInsights = {
  open_anomalies: number;
  predictions_at_risk: number;
  latest_summary_text: string | null;
  latest_summary_id: number | null;
  devices_needing_attention: number;
};

export async function fetchDashboardInsights(
  base: string,
  token: string,
  projectId?: string | null,
): Promise<DashboardInsights | null> {
  try {
    const q =
      projectId != null && projectId !== ""
        ? `?project_id=${encodeURIComponent(projectId)}`
        : "";
    const res = await fetch(`${base}/api/dashboard/insights/${q}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as DashboardInsights;
  } catch {
    return null;
  }
}

export { djangoApiBase };
