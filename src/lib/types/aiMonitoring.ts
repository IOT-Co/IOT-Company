/** DRF-aligned types for TESTOGAUGE AI monitoring endpoints. */

export type SmartAlertSourceType =
  | "threshold"
  | "anomaly"
  | "predictive"
  | "device_health";

export type SmartAlertMetadataDto = {
  source_type: SmartAlertSourceType;
  reasoning: string;
  dedupe_key: string;
  escalation_level: number;
};

export type AnomalyEventDto = {
  id: number;
  project: number;
  asset: number | null;
  device: number;
  device_serial: string;
  device_type_slug: string;
  measurement_key: string;
  anomaly_type: string;
  severity: string;
  confidence_score: number;
  actual_value: number | null;
  baseline_value: number | null;
  deviation_score: number | null;
  summary: string;
  detected_at: string;
  status: string;
  created_at: string;
};

export type PredictiveInsightDto = {
  id: number;
  project: number;
  asset: number | null;
  device: number;
  device_serial: string;
  measurement_key: string;
  forecast_horizon: string;
  current_value: number | null;
  projected_value: number | null;
  projected_threshold: number | null;
  risk_level: "stable" | "watch" | "at_risk";
  confidence_score: number;
  explanation: string;
  generated_at: string;
};

export type MonitoringSummaryDto = {
  id: number;
  project: number;
  asset: number | null;
  device: number | null;
  period_start: string;
  period_end: string;
  summary_type: string;
  generated_text: string;
  created_by_system: boolean;
  created_at: string;
};

export type AssistantCitation = { label: string; href_path: string };

export type AssistantQueryResponse = {
  answer: string;
  citations: AssistantCitation[];
  model?: string | null;
  context_scope?: string;
  note?: string;
  /** Set by the client when the HTTP request fails (not from Django success body). */
  error?: string | null;
};

export type AiSummaryGenerateResponse = {
  summary: string | null;
  model?: string | null;
  error?: string | null;
  persisted?: boolean;
};

export type AiAlertExplainResponse = {
  explanation: string | null;
  model?: string | null;
  error?: string | null;
  cached?: boolean;
};

export type AiReportDraftResponse = {
  executive_summary: string;
  notable_observations: string[];
  alerts_and_deviations: string;
  operational_concerns: string[];
  recommended_follow_up: string[];
  model?: string | null;
  error?: string | null;
};

/** POST /api/ai/analyze/ — OpenAI narrative over recent device readings (Django only). */
export type AiAnalyzeReadingsResponse = {
  analysis: string | null;
  model?: string | null;
  readings_used: number;
  error: string | null;
};
