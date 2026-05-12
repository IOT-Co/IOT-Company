/**
 * Display labels for backend anomaly_type / AI UI copy.
 * Authoritative detection logic lives in Django (`device_ai_profile.py`); keep slugs aligned.
 */
import type { DeviceCategoryId } from "./types";

export const ANOMALY_TYPE_LABELS: Record<string, string> = {
  temperature_trend_deviation: "Temperature trend deviation",
  rapid_temperature_change: "Rapid temperature change",
  humidity_anomaly: "Humidity anomaly",
  signal_stability_concern: "Signal stability concern",
  threshold_breach: "Threshold breach",
  measurement_pattern_deviation: "Measurement pattern deviation",
  sensor_offline: "Sensor offline",
  environmental_event_detected: "Environmental event detected",
};

export function anomalyTypeLabel(type: string): string {
  return ANOMALY_TYPE_LABELS[type] ?? type.replace(/_/g, " ");
}

export const RISK_LEVEL_LABELS: Record<string, string> = {
  stable: "Stable",
  watch: "Watch",
  at_risk: "At risk",
};

export const ALERT_SOURCE_LABELS: Record<string, string> = {
  threshold: "Threshold",
  anomaly: "Anomaly",
  predictive: "Predictive",
  device_health: "Device health",
};

/** Primary chart measurement keys by category — for overlays (best-effort match to API keys). */
export const DEFAULT_MEASUREMENT_KEYS_BY_CATEGORY: Partial<Record<DeviceCategoryId, string[]>> = {
  env_monitor: ["temperature", "humidity"],
  temp_probe: ["temperature"],
  gateway: ["temperature", "humidity"],
  humidity_sensor: ["humidity", "temperature"],
  pressure_sensor: ["pressure"],
  data_logger: ["channel_a"],
  weather_station: ["temperature", "humidity", "barometric_pressure"],
};
