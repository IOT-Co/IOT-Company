/** Demo data for the client dashboard UI (no backend). */

export type ProjectStatus = "healthy" | "warning" | "degraded";

export type AlertSeverity = "info" | "warning" | "critical";

export type DemoProject = {
  id: string;
  name: string;
  region: string;
  status: ProjectStatus;
  sensorCount: number;
  lastReadingLabel: string;
};

export type DemoAlert = {
  id: string;
  severity: AlertSeverity;
  title: string;
  projectId: string;
  createdAtLabel: string;
  acknowledged: boolean;
};

export type DemoActivity = {
  id: string;
  kind: "billing" | "team" | "threshold" | "device";
  message: string;
  timeLabel: string;
};

export type DemoKpis = {
  uptimePct: string;
  activeAlarms: number;
  dataLagSeconds: number;
  storageUsedPct: number;
};

/** Last 14 days relative volume for CSS/sparkline demo (0–100). */
export const DEMO_INGESTION_TREND: readonly number[] = [
  62, 58, 71, 69, 74, 80, 77, 82, 79, 85, 88, 84, 86, 91,
];

export const DASHBOARD_DEMO = {
  organization: "Metro Commercial Properties",
  plan: {
    id: "professional",
    name: "Professional",
    status: "Active",
    renewal: "Renews March 14, 2027",
  },
  usage: {
    projects: { used: 5, limit: 10 },
    devices: { used: 18, limit: 50 },
    seats: { used: 4, limit: 10 },
  },
  subscription: {
    monthly: "$149",
    setupPaid: "$0 (included)",
    nextInvoice: "Apr 1, 2026",
  },
  invoices: [
    { id: "INV-2026-0142", date: "Mar 1, 2026", amount: "$149", status: "Paid" },
    { id: "INV-2026-0103", date: "Feb 1, 2026", amount: "$149", status: "Paid" },
    { id: "INV-2026-0061", date: "Jan 1, 2026", amount: "$149", status: "Paid" },
  ],
  kpis: {
    uptimePct: "99.94",
    activeAlarms: 2,
    dataLagSeconds: 6,
    storageUsedPct: 22,
  } satisfies DemoKpis,
  projects: [
    {
      id: "loc-downtown-resto",
      name: "Downtown Restaurant",
      region: "King St W, Toronto",
      status: "healthy",
      sensorCount: 4,
      lastReadingLabel: "1 min ago",
    },
    {
      id: "loc-pharmacy-coldroom",
      name: "City Pharmacy — Cold Room",
      region: "Yonge & Bloor, Toronto",
      status: "warning",
      sensorCount: 3,
      lastReadingLabel: "3 min ago",
    },
    {
      id: "loc-warehouse-a",
      name: "Metro Warehouse A",
      region: "Etobicoke Industrial",
      status: "healthy",
      sensorCount: 6,
      lastReadingLabel: "2 min ago",
    },
    {
      id: "loc-server-room-1",
      name: "Server Room 1",
      region: "Head Office, Downtown",
      status: "healthy",
      sensorCount: 3,
      lastReadingLabel: "1 min ago",
    },
    {
      id: "loc-greenhouse-2",
      name: "Greenhouse Zone 2",
      region: "North York",
      status: "degraded",
      sensorCount: 2,
      lastReadingLabel: "18 min ago",
    },
  ] satisfies DemoProject[],
  alerts: [
    {
      id: "al-901",
      severity: "warning",
      title: "Medication fridge temperature above safe range — City Pharmacy",
      projectId: "loc-pharmacy-coldroom",
      createdAtLabel: "14 min ago",
      acknowledged: false,
    },
    {
      id: "al-900",
      severity: "critical",
      title: "Device offline — Greenhouse Zone 2 sensor not reporting",
      projectId: "loc-greenhouse-2",
      createdAtLabel: "35 min ago",
      acknowledged: false,
    },
    {
      id: "al-899",
      severity: "info",
      title: "Weekly environmental report generated — Metro Warehouse A",
      projectId: "loc-warehouse-a",
      createdAtLabel: "2 hr ago",
      acknowledged: true,
    },
    {
      id: "al-898",
      severity: "info",
      title: "Temperature returned to normal — Downtown Restaurant walk-in fridge",
      projectId: "loc-downtown-resto",
      createdAtLabel: "Yesterday",
      acknowledged: true,
    },
  ] satisfies DemoAlert[],
  activity: [
    {
      id: "act-1",
      kind: "billing",
      message: "Invoice INV-2026-0142 marked paid",
      timeLabel: "4 hr ago",
    },
    {
      id: "act-2",
      kind: "team",
      message: "J. Santos added as viewer for Downtown Restaurant",
      timeLabel: "Yesterday",
    },
    {
      id: "act-3",
      kind: "threshold",
      message: "Temperature alert threshold updated — Pharmacy Cold Room",
      timeLabel: "2 days ago",
    },
    {
      id: "act-4",
      kind: "device",
      message: "2 EnviroSense devices added to Metro Warehouse A",
      timeLabel: "4 days ago",
    },
  ] satisfies DemoActivity[],
} as const;

export function getProjectById(id: string): DemoProject | undefined {
  return DASHBOARD_DEMO.projects.find((p) => p.id === id);
}

export function openAlerts(): DemoAlert[] {
  return DASHBOARD_DEMO.alerts.filter((a) => !a.acknowledged);
}
