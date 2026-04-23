/** Client-side dashboard layout (mirrors `apps.tg.services.dashboard_layout`). */

export const DASHBOARD_LAYOUT_VERSION = 1;

export const DASHBOARD_WIDGET_IDS = [
  "project_switcher",
  "ai_insights",
  "kpi_strip",
  "sensor_charts",
  "fleet_metrics",
  "alerts_activity",
] as const;

export type DashboardWidgetId = (typeof DASHBOARD_WIDGET_IDS)[number];

export type DashboardLayout = {
  version: number;
  order: DashboardWidgetId[];
  hidden: DashboardWidgetId[];
};

export const DASHBOARD_WIDGET_LABELS: Record<DashboardWidgetId, string> = {
  project_switcher: "Project focus",
  ai_insights: "AI & anomalies",
  kpi_strip: "KPI summary",
  sensor_charts: "Live sensor charts",
  fleet_metrics: "Battery, signal & map",
  alerts_activity: "Alerts & activity",
};

const KNOWN = new Set<string>(DASHBOARD_WIDGET_IDS);

export const DEFAULT_DASHBOARD_LAYOUT: DashboardLayout = {
  version: DASHBOARD_LAYOUT_VERSION,
  order: [...DASHBOARD_WIDGET_IDS],
  hidden: [],
};

export const LOCAL_STORAGE_DASHBOARD_LAYOUT_KEY = "tg-dashboard-layout-v1";

export function normalizeDashboardLayout(raw: unknown): DashboardLayout {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_DASHBOARD_LAYOUT,
      order: [...DEFAULT_DASHBOARD_LAYOUT.order],
      hidden: [...DEFAULT_DASHBOARD_LAYOUT.hidden],
    };
  }

  const o = raw as Record<string, unknown>;
  const orderIn = o.order;
  const hiddenIn = o.hidden;

  const order: DashboardWidgetId[] = [];
  if (Array.isArray(orderIn)) {
    for (const x of orderIn) {
      if (typeof x === "string" && KNOWN.has(x) && !order.includes(x as DashboardWidgetId)) {
        order.push(x as DashboardWidgetId);
      }
    }
  }
  for (const id of DASHBOARD_WIDGET_IDS) {
    if (!order.includes(id)) order.push(id);
  }

  const hidden: DashboardWidgetId[] = [];
  if (Array.isArray(hiddenIn)) {
    for (const x of hiddenIn) {
      if (typeof x === "string" && KNOWN.has(x) && !hidden.includes(x as DashboardWidgetId)) {
        hidden.push(x as DashboardWidgetId);
      }
    }
  }

  return {
    version: DASHBOARD_LAYOUT_VERSION,
    order,
    hidden,
  };
}

export function readLocalDashboardLayout(): DashboardLayout {
  if (typeof window === "undefined") return normalizeDashboardLayout(null);
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_DASHBOARD_LAYOUT_KEY);
    if (!raw) return normalizeDashboardLayout(null);
    return normalizeDashboardLayout(JSON.parse(raw) as unknown);
  } catch {
    return normalizeDashboardLayout(null);
  }
}

export function writeLocalDashboardLayout(layout: DashboardLayout) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LOCAL_STORAGE_DASHBOARD_LAYOUT_KEY,
      JSON.stringify(layout),
    );
  } catch {
    /* ignore quota */
  }
}

export type MeResponse = {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  company_name?: string | null;
  dashboard_layout?: unknown;
};

export async function fetchMeDashboardLayout(
  base: string,
  token: string,
): Promise<DashboardLayout | null> {
  const res = await fetch(`${base}/api/auth/me/`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as MeResponse;
  return normalizeDashboardLayout(data.dashboard_layout);
}

export async function patchMeDashboardLayout(
  base: string,
  token: string,
  layout: DashboardLayout,
): Promise<DashboardLayout | null> {
  const res = await fetch(`${base}/api/auth/me/`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ dashboard_layout: layout }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as MeResponse;
  return normalizeDashboardLayout(data.dashboard_layout);
}
