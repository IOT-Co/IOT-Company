/**
 * Dashboard wayfinding: map URL to top-bar title (and optional parent label).
 * More-specific paths must be matched before general prefixes.
 */

export type DashboardPageMeta = {
  title: string;
  /** Shown above or beside title, e.g. "Data" for CSV analysis. */
  parent?: string;
};

const EXACT: Record<string, DashboardPageMeta> = {
  "/dashboard": { title: "Overview" },
  "/dashboard/welcome": { title: "Welcome" },
  "/dashboard/projects": { title: "Projects" },
  "/dashboard/assets": { title: "Assets" },
  "/dashboard/devices": { title: "Devices" },
  "/dashboard/alerts": { title: "Alerts" },
  "/dashboard/advisor": { title: "AI Advisor" },
  "/dashboard/data": { title: "Data" },
  "/dashboard/data/csv-analysis": { title: "CSV analysis", parent: "Data" },
  "/dashboard/thresholds": { title: "Thresholds" },
  "/dashboard/activity": { title: "Activity" },
  "/dashboard/notes": { title: "Notes" },
  "/dashboard/reports": { title: "Reports & analysis" },
  "/dashboard/billing": { title: "Billing" },
  "/dashboard/team": { title: "Team" },
  "/dashboard/device-types": { title: "Device types" },
  "/dashboard/settings": { title: "Settings" },
  "/dashboard/support": { title: "Support" },
  "/dashboard/admin/devices": { title: "Devices", parent: "Admin" },
  "/dashboard/admin/devices/new": { title: "New device", parent: "Admin" },
  "/dashboard/admin/device-types": { title: "Device types", parent: "Admin" },
};

/** Longest-prefix wins; entries should be sorted longest-first. */
const PREFIX_RULES: { prefix: string; meta: DashboardPageMeta }[] = [
  { prefix: "/dashboard/projects/", meta: { title: "Project", parent: "Projects" } },
  { prefix: "/dashboard/assets/", meta: { title: "Asset", parent: "Assets" } },
  { prefix: "/dashboard/devices/", meta: { title: "Device", parent: "Devices" } },
];

function humanizeSegment(segment: string): string {
  const decoded = decodeURIComponent(segment);
  return decoded
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Resolve dashboard page metadata for the current pathname.
 * Unknown routes get a title derived from the last URL segment.
 */
export function getDashboardPageMeta(pathname: string): DashboardPageMeta {
  const normalized = pathname.replace(/\/$/, "") || "/dashboard";

  const exact = EXACT[normalized];
  if (exact) return exact;

  if (/\/dashboard\/admin\/devices\/[^/]+\/connect$/.test(normalized)) {
    return { title: "Connect device", parent: "Admin" };
  }

  for (const { prefix, meta } of PREFIX_RULES) {
    if (normalized.startsWith(prefix) && normalized.length > prefix.length) {
      // Avoid matching /dashboard/projects exactly (handled by EXACT)
      return meta;
    }
  }

  const parts = normalized.split("/").filter(Boolean);
  const last = parts[parts.length - 1];
  if (last && last !== "dashboard") {
    return { title: humanizeSegment(last) };
  }

  return { title: "Dashboard" };
}
