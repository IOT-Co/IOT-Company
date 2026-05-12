/** Core platform types — extend via config, not ad-hoc strings. */

export type DeviceCategoryId =
  | "env_monitor"
  | "temp_probe"
  | "gateway"
  | "humidity_sensor"
  | "pressure_sensor"
  | "piezometer"
  | "inclinometer"
  | "tiltmeter"
  | "strain_gauge"
  | "crack_meter"
  | "data_logger"
  | "accelerometer"
  | "weather_station";

export type ProjectHealth = "healthy" | "warning" | "degraded";

export type DeviceStatus = "online" | "offline" | "warning" | "critical";

export type AlertSeverity = "info" | "warning" | "critical";

export type AlertWorkflowStatus = "new" | "acknowledged" | "resolved";

export interface IoTProject {
  id: string;
  name: string;
  location: string;
  health: ProjectHealth;
  assetCount: number;
  deviceCount: number;
  lastUpdatedLabel: string;
  /** Which sensor families are installed — drives adaptive project UI */
  categoriesPresent: DeviceCategoryId[];
  notes?: string;
}

export interface IoTAsset {
  id: string;
  name: string;
  projectId: string;
  /** Human project title when `projectId` is a numeric Django id. */
  projectDisplayName?: string;
  health: ProjectHealth;
  latestReadingSummary: string;
  deviceIds: string[];
}

export interface IoTDevice {
  id: string;
  displayName: string;
  model: string;
  serial: string;
  category: DeviceCategoryId;
  projectId: string;
  /** Human project title when mapped from Django (avoids mock-only name lookup). */
  projectDisplayName?: string;
  assetId: string;
  /** When set (e.g. Django fleet), used instead of mock `assetById` in tables. */
  assetLabel?: string;
  batteryPct: number | null;
  signalPct: number;
  status: DeviceStatus;
  /** From API `health.state` when present (healthy | warning | critical | offline). */
  healthState?: string;
  /** Django provisioning: credentials_issued | awaiting_first_data | active | ... */
  onboardingState?: string;
  lastSeenLabel: string;
  latestReading: {
    value: number;
    unit: string;
    label: string;
  };
}

export interface PlatformAlert {
  id: string;
  severity: AlertSeverity;
  /** API display tier: low | medium | high | critical */
  severityTier?: string;
  title: string;
  message?: string;
  projectId: string;
  assetId?: string;
  deviceId?: string;
  category?: DeviceCategoryId;
  createdAtLabel: string;
  workflowStatus: AlertWorkflowStatus;
  /** Smart alert pipeline (threshold / anomaly / predictive / device_health). */
  alertSource?: string;
  smartReasoning?: string;
  dedupeKey?: string;
  escalationLevel?: number;
}

export interface AlertComment {
  id: number;
  alert: number;
  author: number | null;
  author_email: string | null;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationChannel {
  id: number;
  company: number;
  name: string;
  channel_type: "slack" | "msteams" | "email" | "sms";
  webhook_url: string;
  filters: {
    min_severity?: "info" | "warning" | "critical";
    source_types?: string[];
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DeviceCommand {
  id: number;
  device: number;
  device_serial: string;
  issued_by: number | null;
  issued_by_email: string | null;
  method: string;
  params: Record<string, unknown>;
  status: "pending" | "sent" | "acknowledged" | "completed" | "failed" | "timed_out";
  result: Record<string, unknown>;
  error_message: string;
  sent_at: string | null;
  completed_at: string | null;
  expires_at: string;
  created_at: string;
}

export interface DataRetentionPolicy {
  id: number;
  company: number;
  device_type: number | null;
  device_type_name: string | null;
  retention_days: number;
  is_active: boolean;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface AggregatedPoint {
  bucket_start: string;
  value: number | null;
}

export interface StructuredAnalysisStatistic {
  metric: string;
  mean: number;
  std_dev: number;
  min?: number;
  max?: number;
  normal_range: string;
}

export interface StructuredAnalysisAnomaly {
  timestamp: string;
  metric: string;
  value: number;
  expected_range: string;
  confidence: "low" | "medium" | "high";
  correlation: "isolated" | "multi-metric";
  reason: string;
}

export interface StructuredAnalysisAlert {
  timestamp: string;
  metrics: string[];
  level: "warning" | "critical";
  type: "single-metric" | "multi-metric";
  message: string;
  explanation: string;
}

export interface StructuredAnalysisTrend {
  metric: string;
  type: "increasing" | "decreasing" | "unstable" | "stable";
  description: string;
}

export interface StructuredAnalysisResult {
  summary: string;
  data_quality: { status: "good" | "limited" | "poor"; notes: string };
  risk_level?: "low" | "medium" | "high" | "critical";
  risk_score?: number;
  detected_sensors?: string[];
  key_findings?: string[];
  engineering_interpretation?: string;
  missing_information?: string[];
  follow_up_questions?: string[];
  statistics: StructuredAnalysisStatistic[];
  anomalies: StructuredAnalysisAnomaly[];
  alerts: StructuredAnalysisAlert[];
  trends: StructuredAnalysisTrend[];
  recommendations: string[];
  limitations?: string[];
  model: string;
  readings_used: number;
  error: string | null;
}

export interface ReadingPoint {
  t: string;
  v: number;
}

export interface UploadedTelemetryFile {
  id: number;
  original_filename: string;
  file_url: string | null;
  device: number | null;
  asset: number | null;
  project: number | null;
  row_count: number | null;
  column_names: string[];
  parse_status: "pending" | "ok" | "error";
  parse_notes: string;
  analysis_status: "pending" | "running" | "ready" | "failed";
  analysis: StructuredAnalysisResult | { error: string } | null;
  analysis_model: string;
  uploaded_by_email: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityItem {
  id: string;
  message: string;
  timeLabel: string;
}
