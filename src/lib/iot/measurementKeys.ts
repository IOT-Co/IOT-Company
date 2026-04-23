import type { ChartKind } from "./deviceTypeConfig";

/** Preferred measurement keys in `TelemetryReading.measurements` for each chart kind. */
const CHART_KIND_KEYS: Record<ChartKind, string[]> = {
  pressure: ["pressure"],
  tilt: ["tilt_x", "tilt_y"],
  strain: ["strain"],
  crack: ["crack_width"],
  displacement: ["displacement", "angle"],
  multi_channel: ["channel_a", "value"],
  vibration: ["acceleration_x", "acceleration_y", "acceleration_z"],
  environmental: ["wind_speed", "barometric_pressure", "temperature", "humidity"],
};

export function measurementKeysForChartKind(kind: ChartKind): string[] {
  return CHART_KIND_KEYS[kind] ?? ["value"];
}

export function pickMeasurementValue(
  measurements: Record<string, unknown>,
  kind: ChartKind | string,
): number | null {
  const keys =
    kind in CHART_KIND_KEYS
      ? measurementKeysForChartKind(kind as ChartKind)
      : measurementKeysForChartKind("multi_channel");
  for (const k of keys) {
    const v = measurements[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
      const n = Number(v);
      if (Number.isFinite(n)) return n;
    }
  }
  const first = Object.values(measurements).find(
    (x) => typeof x === "number" && Number.isFinite(x),
  );
  return typeof first === "number" ? first : null;
}

export function pickMeasurementValueForKey(
  measurements: Record<string, unknown>,
  key: string,
): number | null {
  const v = measurements[key];
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}
