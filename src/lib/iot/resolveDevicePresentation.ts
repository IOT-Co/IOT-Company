import { DEVICE_TYPE_CONFIG } from "@/lib/iot/deviceTypeConfig";
import type { ChartKind } from "@/lib/iot/deviceTypeConfig";
import type { DeviceCategoryId } from "@/lib/iot/types";
import type {
  ApiDeviceWithPresentation,
  EffectiveMeasurementSchema,
  VisualizationSeries,
} from "@/lib/types/devicePresentation";

const SCHEMA_SERIES_COLORS = [
  "96 165 250",
  "74 222 128",
  "167 139 250",
  "251 191 36",
  "248 150 150",
  "125 211 252",
] as const;

/** Build chart series from API effective_measurement_schema when visualization.series is empty. */
export function seriesFromEffectiveMeasurementSchema(
  schema: EffectiveMeasurementSchema | null | undefined,
): VisualizationSeries[] {
  const rows = schema?.measurements;
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const out: VisualizationSeries[] = [];
  let i = 0;
  for (const m of rows) {
    if (!m || typeof m.key !== "string" || !m.key.trim()) continue;
    const label =
      typeof m.label === "string" && m.label.trim()
        ? m.label.trim()
        : m.key.replace(/_/g, " ");
    const unit = typeof m.unit === "string" ? m.unit : "";
    out.push({
      chart: "area",
      measurement_key: m.key,
      title: label,
      y_axis_label: unit,
      color_rgb: SCHEMA_SERIES_COLORS[i % SCHEMA_SERIES_COLORS.length]!,
    });
    i += 1;
  }
  return out;
}

function slugToCategory(slug: string): DeviceCategoryId | null {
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
    weather_station: "weather_station",
    // legacy geotechnical slugs retained for backward-compatibility
    piezometer: "piezometer",
    inclinometer: "inclinometer",
    tiltmeter: "tiltmeter",
    strain_gauge: "strain_gauge",
    crack_meter: "crack_meter",
    accelerometer: "accelerometer",
  };
  return m[slug] ?? null;
}

/** Map legacy chart kind to a minimal API-like series descriptor for mock / fallback. */
const CHART_TO_FALLBACK: Partial<
  Record<
    ChartKind,
    Pick<VisualizationSeries, "measurement_key" | "title" | "y_axis_label" | "color_rgb">
  >
> = {
  pressure: {
    measurement_key: "pressure",
    title: "Pressure / head",
    y_axis_label: "kPa",
    color_rgb: "96 165 250",
  },
  tilt: {
    measurement_key: "tilt_x",
    title: "Tilt trend",
    y_axis_label: "mrad",
    color_rgb: "167 139 250",
  },
  strain: {
    measurement_key: "strain",
    title: "Strain",
    y_axis_label: "µε",
    color_rgb: "251 191 36",
  },
  crack: {
    measurement_key: "crack_width",
    title: "Crack movement",
    y_axis_label: "mm",
    color_rgb: "248 150 150",
  },
  displacement: {
    measurement_key: "displacement",
    title: "Displacement",
    y_axis_label: "mm",
    color_rgb: "74 222 128",
  },
  multi_channel: {
    measurement_key: "channel_a",
    title: "Channel activity",
    y_axis_label: "mV",
    color_rgb: "125 211 252",
  },
  vibration: {
    measurement_key: "acceleration_x",
    title: "Acceleration X",
    y_axis_label: "m/s²",
    color_rgb: "248 150 150",
  },
  environmental: {
    measurement_key: "wind_speed",
    title: "Wind Speed",
    y_axis_label: "m/s",
    color_rgb: "74 222 128",
  },
};

/**
 * Primary series list for a device: API effective_visualization_config first,
 * else DEVICE_TYPE_CONFIG dashboard chart kinds for the slug.
 */
export function resolveSeriesForDevice(
  device: ApiDeviceWithPresentation | null | undefined,
): VisualizationSeries[] {
  const series = device?.effective_visualization_config?.series;
  if (series?.length) {
    return series.map((s) => ({
      chart: s.chart ?? "area",
      measurement_key: s.measurement_key,
      title: s.title || s.measurement_key,
      y_axis_label: s.y_axis_label || "",
      color_rgb: s.color_rgb,
    }));
  }
  const fromSchema = seriesFromEffectiveMeasurementSchema(
    device?.effective_measurement_schema,
  );
  if (fromSchema.length) return fromSchema;

  const slug = device?.device_type_slug ?? "";
  const cat = slugToCategory(slug);
  if (!cat) return [];
  const kinds = DEVICE_TYPE_CONFIG[cat].dashboardCharts;
  const out: VisualizationSeries[] = [];
  for (const k of kinds) {
    const fb = CHART_TO_FALLBACK[k];
    if (fb) {
      out.push({
        chart: "area",
        measurement_key: fb.measurement_key,
        title: fb.title,
        y_axis_label: fb.y_axis_label,
        color_rgb: fb.color_rgb,
      });
    }
  }
  return out;
}

/** First series for primary chart + table column (data explorer). */
export function primarySeriesForDevice(
  device: ApiDeviceWithPresentation | null | undefined,
  fallbackKind: ChartKind,
): VisualizationSeries {
  const list = resolveSeriesForDevice(device);
  if (list.length) return list[0]!;
  const fb = CHART_TO_FALLBACK[fallbackKind] ?? CHART_TO_FALLBACK.multi_channel!;
  return {
    chart: "area",
    measurement_key: fb.measurement_key,
    title: fb.title,
    y_axis_label: fb.y_axis_label,
    color_rgb: fb.color_rgb,
  };
}

export type ChartSlotSpec = {
  deviceId: number;
  deviceSerial: string;
  series: VisualizationSeries;
};

export function inferChartKindFromMeasurementKey(key: string): ChartKind {
  if (key.includes("pressure") && !key.includes("barometric")) return "pressure";
  if (key.includes("tilt")) return "tilt";
  if (key.includes("strain")) return "strain";
  if (key.includes("crack")) return "crack";
  if (key.includes("displacement") || key.includes("angle")) return "displacement";
  if (key.includes("acceleration")) return "vibration";
  if (key.includes("wind") || key.includes("barometric") || key.includes("humidity")) return "environmental";
  return "multi_channel";
}

/** Up to `max` chart slots from a device list (overview widgets). */
export function collectChartSlotSpecs(
  devices: ApiDeviceWithPresentation[],
  max = 8,
): ChartSlotSpec[] {
  const out: ChartSlotSpec[] = [];
  for (const d of devices) {
    const serial = d.serial_number?.trim() || `Device ${d.id}`;
    for (const s of resolveSeriesForDevice(d)) {
      if (out.length >= max) return out;
      out.push({ deviceId: d.id, deviceSerial: serial, series: s });
    }
  }
  return out;
}
