import type {
  ActivityItem,
  IoTAsset,
  IoTDevice,
  IoTProject,
  PlatformAlert,
} from "./types";

/** Commercial environmental monitoring locations */
export const MOCK_PROJECTS: IoTProject[] = [
  {
    id: "proj-downtown-resto",
    name: "Downtown Restaurant",
    location: "King St W, Toronto",
    health: "healthy",
    assetCount: 3,
    deviceCount: 4,
    lastUpdatedLabel: "1 min ago",
    categoriesPresent: ["env_monitor", "temp_probe", "gateway"],
    notes: "Walk-in fridge, walk-in freezer, prep fridge, dry storage.",
  },
  {
    id: "proj-pharmacy-cold",
    name: "City Pharmacy — Cold Room",
    location: "Yonge & Bloor, Toronto",
    health: "warning",
    assetCount: 2,
    deviceCount: 3,
    lastUpdatedLabel: "3 min ago",
    categoriesPresent: ["env_monitor", "temp_probe"],
  },
  {
    id: "proj-warehouse-a",
    name: "Metro Warehouse A",
    location: "Etobicoke Industrial",
    health: "healthy",
    assetCount: 3,
    deviceCount: 6,
    lastUpdatedLabel: "2 min ago",
    categoriesPresent: ["env_monitor", "gateway"],
  },
  {
    id: "proj-server-room-1",
    name: "Server Room 1",
    location: "Head Office, Downtown",
    health: "healthy",
    assetCount: 1,
    deviceCount: 3,
    lastUpdatedLabel: "1 min ago",
    categoriesPresent: ["env_monitor", "temp_probe"],
  },
  {
    id: "proj-greenhouse-2",
    name: "Greenhouse Zone 2",
    location: "North York",
    health: "degraded",
    assetCount: 2,
    deviceCount: 2,
    lastUpdatedLabel: "18 min ago",
    categoriesPresent: ["env_monitor", "temp_probe"],
  },
];

/** Areas / zones within each location */
export const MOCK_ASSETS: IoTAsset[] = [
  {
    id: "ast-walkin-fridge",
    name: "Walk-In Fridge",
    projectId: "proj-downtown-resto",
    health: "healthy",
    latestReadingSummary: "2.4°C · 78% RH — within range",
    deviceIds: ["dev-ew-temp-001", "dev-ew-probe-007"],
  },
  {
    id: "ast-walkin-freezer",
    name: "Walk-In Freezer",
    projectId: "proj-downtown-resto",
    health: "healthy",
    latestReadingSummary: "-18.2°C — within range",
    deviceIds: ["dev-ew-temp-002"],
  },
  {
    id: "ast-med-fridge",
    name: "Medication Fridge A",
    projectId: "proj-pharmacy-cold",
    health: "warning",
    latestReadingSummary: "8.1°C — above 2–8°C safe range",
    deviceIds: ["dev-ew-temp-003"],
  },
  {
    id: "ast-vaccine-fridge",
    name: "Vaccine Storage",
    projectId: "proj-pharmacy-cold",
    health: "healthy",
    latestReadingSummary: "4.2°C · 45% RH — within range",
    deviceIds: ["dev-ew-temp-004", "dev-ew-probe-008"],
  },
  {
    id: "ast-warehouse-zone1",
    name: "Zone 1 — Dry Goods",
    projectId: "proj-warehouse-a",
    health: "healthy",
    latestReadingSummary: "18.5°C · 52% RH — normal",
    deviceIds: ["dev-ew-hub-011"],
  },
  {
    id: "ast-server-rack-a",
    name: "Server Rack A",
    projectId: "proj-server-room-1",
    health: "healthy",
    latestReadingSummary: "21.3°C · 42% RH — within safe range",
    deviceIds: ["dev-ew-temp-005", "dev-ew-probe-009"],
  },
  {
    id: "ast-greenhouse-north",
    name: "North Growing Zone",
    projectId: "proj-greenhouse-2",
    health: "degraded",
    latestReadingSummary: "Device offline — no recent reading",
    deviceIds: ["dev-ew-temp-006"],
  },
];

/** Individual monitoring devices */
export const MOCK_DEVICES: IoTDevice[] = [
  {
    id: "dev-ew-temp-001",
    displayName: "TEMP-001",
    model: "EnviroSense Monitor",
    serial: "EW-TEMP-001",
    category: "env_monitor",
    projectId: "proj-downtown-resto",
    assetId: "ast-walkin-fridge",
    batteryPct: null,
    signalPct: 92,
    status: "online",
    lastSeenLabel: "1 min ago",
    latestReading: { value: 2.4, unit: "°C", label: "Temperature" },
  },
  {
    id: "dev-ew-temp-002",
    displayName: "TEMP-002",
    model: "EnviroSense Monitor",
    serial: "EW-TEMP-002",
    category: "env_monitor",
    projectId: "proj-downtown-resto",
    assetId: "ast-walkin-freezer",
    batteryPct: null,
    signalPct: 88,
    status: "online",
    lastSeenLabel: "1 min ago",
    latestReading: { value: -18.2, unit: "°C", label: "Temperature" },
  },
  {
    id: "dev-ew-temp-003",
    displayName: "COLD-ROOM-01",
    model: "EnviroSense Monitor",
    serial: "EW-TEMP-003",
    category: "env_monitor",
    projectId: "proj-pharmacy-cold",
    assetId: "ast-med-fridge",
    batteryPct: 81,
    signalPct: 76,
    status: "warning",
    lastSeenLabel: "3 min ago",
    latestReading: { value: 8.1, unit: "°C", label: "Temperature" },
  },
  {
    id: "dev-ew-temp-004",
    displayName: "HUM-001",
    model: "EnviroSense Monitor",
    serial: "EW-TEMP-004",
    category: "env_monitor",
    projectId: "proj-pharmacy-cold",
    assetId: "ast-vaccine-fridge",
    batteryPct: 94,
    signalPct: 84,
    status: "online",
    lastSeenLabel: "2 min ago",
    latestReading: { value: 4.2, unit: "°C", label: "Temperature" },
  },
  {
    id: "dev-ew-temp-005",
    displayName: "SERVER-TEMP-01",
    model: "EnviroSense Monitor",
    serial: "EW-TEMP-005",
    category: "env_monitor",
    projectId: "proj-server-room-1",
    assetId: "ast-server-rack-a",
    batteryPct: null,
    signalPct: 97,
    status: "online",
    lastSeenLabel: "1 min ago",
    latestReading: { value: 21.3, unit: "°C", label: "Temperature" },
  },
  {
    id: "dev-ew-temp-006",
    displayName: "GH-SENSOR-03",
    model: "EnviroSense Monitor",
    serial: "EW-TEMP-006",
    category: "env_monitor",
    projectId: "proj-greenhouse-2",
    assetId: "ast-greenhouse-north",
    batteryPct: 12,
    signalPct: 0,
    status: "offline",
    lastSeenLabel: "18 min ago",
    latestReading: { value: 0, unit: "°C", label: "Temperature" },
  },
  {
    id: "dev-ew-probe-007",
    displayName: "PROBE-007",
    model: "TempProbe WP",
    serial: "EW-PROBE-007",
    category: "temp_probe",
    projectId: "proj-downtown-resto",
    assetId: "ast-walkin-fridge",
    batteryPct: null,
    signalPct: 92,
    status: "online",
    lastSeenLabel: "1 min ago",
    latestReading: { value: 1.8, unit: "°C", label: "Probe temp" },
  },
  {
    id: "dev-ew-hub-011",
    displayName: "HUB-011",
    model: "ConnectHub Gateway",
    serial: "EW-HUB-011",
    category: "gateway",
    projectId: "proj-warehouse-a",
    assetId: "ast-warehouse-zone1",
    batteryPct: null,
    signalPct: 89,
    status: "online",
    lastSeenLabel: "2 min ago",
    latestReading: { value: 18.5, unit: "°C", label: "Zone temperature" },
  },
];

export const MOCK_PLATFORM_ALERTS: PlatformAlert[] = [
  {
    id: "pa-1",
    severity: "warning",
    title: "Medication fridge above safe temperature — check COLD-ROOM-01",
    projectId: "proj-pharmacy-cold",
    assetId: "ast-med-fridge",
    deviceId: "dev-ew-temp-003",
    category: "env_monitor",
    createdAtLabel: "14 min ago",
    workflowStatus: "new",
  },
  {
    id: "pa-2",
    severity: "critical",
    title: "Device offline — GH-SENSOR-03 not reporting (Greenhouse Zone 2)",
    projectId: "proj-greenhouse-2",
    assetId: "ast-greenhouse-north",
    deviceId: "dev-ew-temp-006",
    category: "env_monitor",
    createdAtLabel: "35 min ago",
    workflowStatus: "new",
  },
  {
    id: "pa-3",
    severity: "warning",
    title: "Low battery — GH-SENSOR-03 battery at 12%",
    projectId: "proj-greenhouse-2",
    deviceId: "dev-ew-temp-006",
    category: "env_monitor",
    createdAtLabel: "1 hr ago",
    workflowStatus: "acknowledged",
  },
  {
    id: "pa-4",
    severity: "info",
    title: "Weekly environmental report generated — Metro Warehouse A",
    projectId: "proj-warehouse-a",
    category: "env_monitor",
    createdAtLabel: "2 hr ago",
    workflowStatus: "resolved",
  },
  {
    id: "pa-5",
    severity: "info",
    title: "Temperature returned to normal range — Downtown Restaurant walk-in fridge",
    projectId: "proj-downtown-resto",
    assetId: "ast-walkin-fridge",
    deviceId: "dev-ew-temp-001",
    category: "env_monitor",
    createdAtLabel: "Yesterday",
    workflowStatus: "resolved",
  },
];

export const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: "ac-1",
    message: "Alert threshold updated — Medication Fridge A (2–8°C)",
    timeLabel: "2 hr ago",
  },
  {
    id: "ac-2",
    message: "New device TEMP-005 added to Server Room 1",
    timeLabel: "Yesterday",
  },
  {
    id: "ac-3",
    message: "Weekly report exported — City Pharmacy Cold Room",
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
  const points = MOCK_DEVICES.length * 1440 + 52800;
  return {
    activeProjects: projects,
    onlineDevices: online,
    totalDevices: MOCK_DEVICES.length,
    criticalAlerts: critical,
    dataPointsCaptured: points.toLocaleString(),
  };
}
