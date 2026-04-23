/**
 * Display labels for backend anomaly_type / AI UI copy.
 * Authoritative detection logic lives in Django (`device_ai_profile.py`); keep slugs aligned.
 */
import type { DeviceCategoryId } from "./types";

export const ANOMALY_TYPE_LABELS: Record<string, string> = {
  unusual_pressure_pattern: "Unusual pressure pattern",
  tilt_trend_deviation: "Tilt trend deviation",
  rapid_crack_change: "Rapid crack change",
  signal_stability_concern: "Signal stability concern",
  strain_trend_deviation: "Strain trend deviation",
  displacement_trend_deviation: "Displacement trend deviation",
  measurement_pattern_deviation: "Measurement pattern deviation",
  vibration_anomaly: "Vibration anomaly",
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
export const DEFAULT_MEASUREMENT_KEYS_BY_CATEGORY: Record<DeviceCategoryId, string[]> = {
  piezometer: ["pressure"],
  inclinometer: ["displacement", "angle"],
  tiltmeter: ["tilt_x", "tilt_y"],
  strain_gauge: ["strain"],
  crack_meter: ["crack_width"],
  data_logger: ["channel_a"],
  accelerometer: ["acceleration_x", "acceleration_y", "acceleration_z"],
  weather_station: ["wind_speed", "barometric_pressure"],
};
