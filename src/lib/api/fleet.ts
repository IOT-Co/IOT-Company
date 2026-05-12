import type { IoTAsset, IoTDevice, ProjectHealth } from "@/lib/iot/types";
import type { DeviceCategoryId } from "@/lib/iot/types";
import type {
  EffectiveAiSummary,
  EffectiveMeasurementSchema,
  EffectiveVisualizationConfig,
} from "@/lib/types/devicePresentation";

export type ApiAssetRow = {
  id: number;
  project: number;
  name: string;
  asset_type: string;
  status: string;
};

export type ApiDeviceRow = {
  id: number;
  serial_number: string;
  display_name?: string;
  model_name: string;
  vendor?: string;
  connection_mode?: string;
  polling_config?: Record<string, unknown>;
  onboarding_state?: string;
  company_id?: number;
  company_name?: string;
  project_name?: string;
  device_type_slug: string;
  project: number;
  asset: number | null;
  battery: number | null;
  signal_strength: number | null;
  status: string;
  last_seen: string | null;
  custom_config?: Record<string, unknown>;
  effective_visualization_config?: EffectiveVisualizationConfig | null;
  effective_measurement_schema?: EffectiveMeasurementSchema | null;
  effective_ai_summary?: EffectiveAiSummary | null;
  health?: {
    state: string;
    reasons?: string[];
    last_seen?: string | null;
    battery?: number | null;
    signal_strength?: number | null;
    stale_minutes?: number | null;
    poll?: {
      last_error?: string | null;
      consecutive_failures?: number;
      last_poll_attempt_at?: string | null;
      last_success_at?: string | null;
    };
  };
};

export function slugToDeviceCategory(slug: string): DeviceCategoryId | null {
  const m: Record<string, DeviceCategoryId> = {
    env_monitor: "env_monitor",
    envirosense: "env_monitor",
    temp_probe: "temp_probe",
    tempprobe: "temp_probe",
    gateway: "gateway",
    connecthub: "gateway",
    humidity_sensor: "humidity_sensor",
    pressure_sensor: "pressure_sensor",
    data_logger: "data_logger",
    temp_humidity_sensor: "env_monitor",
    multi_sensor_node: "gateway",
    weather_station: "weather_station",
    // legacy geotechnical slugs retained for backward-compatibility
    piezometer: "piezometer",
    inclinometer: "inclinometer",
    tiltmeter: "tiltmeter",
    strain_gauge: "strain_gauge",
    crack_meter: "crack_meter",
  };
  return m[slug] ?? null;
}

export function mapAssetStatusToHealth(status: string): ProjectHealth {
  if (status === "warning") return "warning";
  if (status === "degraded" || status === "inactive") return "degraded";
  if (status === "active" || status === "healthy") return "healthy";
  return "healthy";
}

function normalizeDeviceStatus(
  s: string,
): IoTDevice["status"] {
  if (s === "online") return "online";
  if (s === "offline") return "offline";
  if (s === "warning") return "warning";
  if (s === "critical") return "critical";
  return "offline";
}

function formatLastSeen(iso: string | null): string {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "—";
  const diff = Date.now() - t;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function apiDeviceToIoT(
  d: ApiDeviceRow,
  projectNames: Map<number, string>,
  assetNames: Map<number, string>,
): IoTDevice {
  const cat = slugToDeviceCategory(d.device_type_slug) ?? "data_logger";
  const signalPct =
    d.signal_strength != null
      ? Math.min(100, Math.max(0, 100 + d.signal_strength))
      : 72;
  const healthState = d.health?.state;
  const projectDisplayName =
    (d.project_name && d.project_name.trim()) ||
    projectNames.get(d.project) ||
    undefined;
  return {
    id: String(d.id),
    displayName: (d.display_name && d.display_name.trim()) || d.serial_number,
    model: d.model_name || "—",
    serial: d.serial_number,
    category: cat,
    projectId: String(d.project),
    projectDisplayName,
    assetId: d.asset != null ? String(d.asset) : "",
    assetLabel:
      d.asset != null ? (assetNames.get(d.asset) ?? "—") : "—",
    batteryPct: d.battery ?? null,
    signalPct,
    status: normalizeDeviceStatus(d.status),
    healthState: healthState ?? undefined,
    onboardingState: d.onboarding_state,
    lastSeenLabel: formatLastSeen(d.last_seen),
    latestReading: { value: 0, unit: "", label: "Live" },
  };
}

export function apiAssetToIoT(
  a: ApiAssetRow,
  projectNames: Map<number, string>,
): IoTAsset {
  return {
    id: String(a.id),
    name: a.name,
    projectId: String(a.project),
    projectDisplayName: projectNames.get(a.project),
    health: mapAssetStatusToHealth(a.status),
    latestReadingSummary: a.asset_type
      ? `${a.asset_type} · ${a.status}`
      : a.status,
    deviceIds: [],
  };
}
