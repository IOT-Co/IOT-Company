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
  organization: "Acme Infrastructure Partners",
  plan: {
    id: "professional",
    name: "Professional",
    status: "Active",
    renewal: "Renews March 14, 2027",
  },
  usage: {
    projects: { used: 3, limit: 5 },
    devices: { used: 24, limit: 50 },
    seats: { used: 8, limit: 12 },
  },
  subscription: {
    monthly: "$399",
    setupPaid: "$6,000 (one-time, paid)",
    nextInvoice: "Apr 1, 2026",
  },
  invoices: [
    { id: "INV-2026-0142", date: "Mar 1, 2026", amount: "$399", status: "Paid" },
    { id: "INV-2026-0103", date: "Feb 1, 2026", amount: "$399", status: "Paid" },
    { id: "INV-2026-0061", date: "Jan 1, 2026", amount: "$399", status: "Paid" },
  ],
  kpis: {
    uptimePct: "99.97",
    activeAlarms: 2,
    dataLagSeconds: 4,
    storageUsedPct: 38,
  } satisfies DemoKpis,
  projects: [
    {
      id: "prj-aurora",
      name: "North River Bridge",
      region: "Riverton, NA",
      status: "healthy",
      sensorCount: 11,
      lastReadingLabel: "2 min ago",
    },
    {
      id: "prj-redrock",
      name: "Skyline Tower Phase II",
      region: "Metro City",
      status: "warning",
      sensorCount: 8,
      lastReadingLabel: "6 min ago",
    },
    {
      id: "prj-harbor",
      name: "Metro Tunnel Section 4",
      region: "Metro City",
      status: "healthy",
      sensorCount: 5,
      lastReadingLabel: "1 min ago",
    },
  ] satisfies DemoProject[],
  alerts: [
    {
      id: "al-901",
      severity: "warning",
      title: "Inclinometer chain B7 drift rate exceeded 24h baseline",
      projectId: "prj-redrock",
      createdAtLabel: "18 min ago",
      acknowledged: false,
    },
    {
      id: "al-900",
      severity: "critical",
      title: "Gateway secondary link offline — cellular failover active",
      projectId: "prj-redrock",
      createdAtLabel: "42 min ago",
      acknowledged: false,
    },
    {
      id: "al-899",
      severity: "info",
      title: "Scheduled calibration window completed for piezometer cluster P2",
      projectId: "prj-aurora",
      createdAtLabel: "3 hr ago",
      acknowledged: true,
    },
    {
      id: "al-898",
      severity: "info",
      title: "Report pack exported for Q1 compliance review",
      projectId: "prj-harbor",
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
      message: "M. Chen invited as viewer on North River Bridge",
      timeLabel: "Yesterday",
    },
    {
      id: "act-3",
      kind: "threshold",
      message: "Settlement rate alarm threshold updated (+12%)",
      timeLabel: "2 days ago",
    },
    {
      id: "act-4",
      kind: "device",
      message: "3 tilt meters added to Metro Tunnel Section 4",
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
