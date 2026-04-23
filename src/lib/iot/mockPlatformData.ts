import type {
  ActivityItem,
  IoTAsset,
  IoTDevice,
  IoTProject,
  PlatformAlert,
} from "./types";

/** Spec-named projects */
export const MOCK_PROJECTS: IoTProject[] = [
  {
    id: "proj-north-river",
    name: "North River Bridge",
    location: "Northeast corridor",
    health: "healthy",
    assetCount: 2,
    deviceCount: 6,
    lastUpdatedLabel: "2 min ago",
    categoriesPresent: ["tiltmeter", "strain_gauge", "data_logger"],
    notes: "Main span instrumentation; dual-path loggers.",
  },
  {
    id: "proj-skyline",
    name: "Skyline Tower Phase II",
    location: "Urban core",
    health: "warning",
    assetCount: 3,
    deviceCount: 9,
    lastUpdatedLabel: "5 min ago",
    categoriesPresent: ["inclinometer", "tiltmeter", "crack_meter"],
  },
  {
    id: "proj-east-wall",
    name: "East Retaining Wall",
    location: "Industrial district",
    health: "healthy",
    assetCount: 1,
    deviceCount: 4,
    lastUpdatedLabel: "8 min ago",
    categoriesPresent: ["piezometer", "inclinometer"],
  },
  {
    id: "proj-metro-tunnel",
    name: "Metro Tunnel Section 4",
    location: "Transit authority",
    health: "healthy",
    assetCount: 2,
    deviceCount: 7,
    lastUpdatedLabel: "1 min ago",
    categoriesPresent: ["inclinometer", "strain_gauge", "data_logger"],
  },
  {
    id: "proj-dam-zone",
    name: "Dam Monitoring Zone A",
    location: "Highland reservoir",
    health: "degraded",
    assetCount: 2,
    deviceCount: 5,
    lastUpdatedLabel: "14 min ago",
    categoriesPresent: ["piezometer", "data_logger"],
  },
];

/** Spec-named assets */
export const MOCK_ASSETS: IoTAsset[] = [
  {
    id: "ast-main-span",
    name: "Main Span",
    projectId: "proj-north-river",
    health: "healthy",
    latestReadingSummary: "Tilt stable · strain within band",
    deviceIds: ["dev-tg-tilt-332", "dev-tg-strain-087"],
  },
  {
    id: "ast-tower-core",
    name: "Tower Core",
    projectId: "proj-skyline",
    health: "warning",
    latestReadingSummary: "Crack meter trend elevated",
    deviceIds: ["dev-tg-crack-021", "dev-tg-incl-204"],
  },
  {
    id: "ast-excavation-b",
    name: "Excavation Face B",
    projectId: "proj-east-wall",
    health: "healthy",
    latestReadingSummary: "Pore pressure declining as designed",
    deviceIds: ["dev-tg-piezo-118"],
  },
  {
    id: "ast-tunnel-12",
    name: "Tunnel Segment 12",
    projectId: "proj-metro-tunnel",
    health: "healthy",
    latestReadingSummary: "Convergence within tolerance",
    deviceIds: ["dev-tg-incl-204", "dev-tg-logger-044"],
  },
  {
    id: "ast-spillway",
    name: "Spillway Wall",
    projectId: "proj-dam-zone",
    health: "degraded",
    latestReadingSummary: "Piezo chain reviewing threshold",
    deviceIds: ["dev-tg-piezo-118", "dev-tg-logger-044"],
  },
];

/** Spec-named devices */
export const MOCK_DEVICES: IoTDevice[] = [
  {
    id: "dev-tg-piezo-118",
    displayName: "TG-PIEZO-118",
    model: "TG-PZ-400",
    serial: "TG-PIEZO-118",
    category: "piezometer",
    projectId: "proj-east-wall",
    assetId: "ast-excavation-b",
    batteryPct: 88,
    signalPct: 92,
    status: "online",
    lastSeenLabel: "1 min ago",
    latestReading: { value: 48.2, unit: "kPa", label: "Pore pressure" },
  },
  {
    id: "dev-tg-incl-204",
    displayName: "TG-INCL-204",
    model: "TG-INC-90",
    serial: "TG-INCL-204",
    category: "inclinometer",
    projectId: "proj-metro-tunnel",
    assetId: "ast-tunnel-12",
    batteryPct: null,
    signalPct: 78,
    status: "warning",
    lastSeenLabel: "6 min ago",
    latestReading: { value: 2.4, unit: "mm", label: "Cumulative deflection" },
  },
  {
    id: "dev-tg-tilt-332",
    displayName: "TG-TILT-332",
    model: "TG-TLT-D",
    serial: "TG-TILT-332",
    category: "tiltmeter",
    projectId: "proj-north-river",
    assetId: "ast-main-span",
    batteryPct: 72,
    signalPct: 95,
    status: "online",
    lastSeenLabel: "2 min ago",
    latestReading: { value: 0.31, unit: "mrad", label: "Biaxial tilt" },
  },
  {
    id: "dev-tg-strain-087",
    displayName: "TG-STRAIN-087",
    model: "TG-ST-120",
    serial: "TG-STRAIN-087",
    category: "strain_gauge",
    projectId: "proj-north-river",
    assetId: "ast-main-span",
    batteryPct: 91,
    signalPct: 88,
    status: "online",
    lastSeenLabel: "2 min ago",
    latestReading: { value: 118, unit: "µε", label: "Live strain" },
  },
  {
    id: "dev-tg-crack-021",
    displayName: "TG-CRACK-021",
    model: "TG-CK-10",
    serial: "TG-CRACK-021",
    category: "crack_meter",
    projectId: "proj-skyline",
    assetId: "ast-tower-core",
    batteryPct: 64,
    signalPct: 71,
    status: "warning",
    lastSeenLabel: "4 min ago",
    latestReading: { value: 0.42, unit: "mm", label: "Joint opening" },
  },
  {
    id: "dev-tg-logger-044",
    displayName: "TG-LOGGER-044",
    model: "TG-LG-X4",
    serial: "TG-LOGGER-044",
    category: "data_logger",
    projectId: "proj-metro-tunnel",
    assetId: "ast-tunnel-12",
    batteryPct: 54,
    signalPct: 82,
    status: "online",
    lastSeenLabel: "1 min ago",
    latestReading: { value: 12, unit: "ch", label: "Active channels" },
  },
];

export const MOCK_PLATFORM_ALERTS: PlatformAlert[] = [
  {
    id: "pa-1",
    severity: "critical",
    title: "Pore pressure exceeded threshold — review spillway chain",
    projectId: "proj-dam-zone",
    assetId: "ast-spillway",
    deviceId: "dev-tg-piezo-118",
    category: "piezometer",
    createdAtLabel: "12 min ago",
    workflowStatus: "new",
  },
  {
    id: "pa-2",
    severity: "warning",
    title: "Angular movement above baseline — inclinometer profile B",
    projectId: "proj-metro-tunnel",
    deviceId: "dev-tg-incl-204",
    category: "inclinometer",
    createdAtLabel: "26 min ago",
    workflowStatus: "acknowledged",
  },
  {
    id: "pa-3",
    severity: "warning",
    title: "Crack displacement beyond safe range — joint monitoring",
    projectId: "proj-skyline",
    assetId: "ast-tower-core",
    deviceId: "dev-tg-crack-021",
    category: "crack_meter",
    createdAtLabel: "1 hr ago",
    workflowStatus: "new",
  },
  {
    id: "pa-4",
    severity: "info",
    title: "Device battery low — schedule field swap",
    projectId: "proj-skyline",
    deviceId: "dev-tg-crack-021",
    category: "crack_meter",
    createdAtLabel: "3 hr ago",
    workflowStatus: "acknowledged",
  },
  {
    id: "pa-5",
    severity: "info",
    title: "Signal strength degraded — cellular secondary path active",
    projectId: "proj-metro-tunnel",
    deviceId: "dev-tg-logger-044",
    category: "data_logger",
    createdAtLabel: "Yesterday",
    workflowStatus: "resolved",
  },
];

export const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: "ac-1",
    message: "Threshold bundle exported for North River Bridge",
    timeLabel: "2 hr ago",
  },
  {
    id: "ac-2",
    message: "New device TG-TILT-332 assigned to Main Span",
    timeLabel: "Yesterday",
  },
  {
    id: "ac-3",
    message: "Alert rule revision approved — crack meters",
    timeLabel: "2 days ago",
  },
];

export function getProject(id: string): IoTProject | undefined {
  return MOCK_PROJECTS.find((p) => p.id === id);
}

export function assetsForProject(projectId: string): IoTAsset[] {
  return MOCK_ASSETS.filter((a) => a.projectId === projectId);
}

export function devicesForProject(projectId: string): IoTDevice[] {
  return MOCK_DEVICES.filter((d) => d.projectId === projectId);
}

export function devicesForAsset(assetId: string): IoTDevice[] {
  return MOCK_DEVICES.filter((d) => d.assetId === assetId);
}

export function deviceById(id: string): IoTDevice | undefined {
  return MOCK_DEVICES.find((d) => d.id === id);
}

export function assetById(id: string): IoTAsset | undefined {
  return MOCK_ASSETS.find((a) => a.id === id);
}

/** KPI rollup for overview */
export function platformKpis() {
  const projects = MOCK_PROJECTS.length;
  const online = MOCK_DEVICES.filter((d) => d.status === "online").length;
  const critical = MOCK_PLATFORM_ALERTS.filter(
    (a) => a.severity === "critical" && a.workflowStatus !== "resolved",
  ).length;
  const points = MOCK_DEVICES.length * 1840 + 128400;
  return {
    activeProjects: projects,
    onlineDevices: online,
    totalDevices: MOCK_DEVICES.length,
    criticalAlerts: critical,
    dataPointsCaptured: points.toLocaleString(),
  };
}
