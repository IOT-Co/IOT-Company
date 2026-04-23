/**
 * Mirrors backend DeviceType.visualization_config v1 and Device API effective_* fields.
 */

export type VisualizationSeries = {
  measurement_key: string;
  chart?: string;
  title: string;
  y_axis_label: string;
  color_rgb?: string;
};

export type EffectiveVisualizationConfig = {
  schema_version?: number;
  series?: VisualizationSeries[];
};

export type EffectiveMeasurementEntry = {
  key: string;
  label?: string;
  unit?: string;
  type?: string;
  required_for_ingest?: boolean;
};

export type EffectiveMeasurementSchema = {
  schema_version?: number;
  measurements?: EffectiveMeasurementEntry[];
  ingest_validation_mode?: string;
};

export type EffectiveAiSummary = {
  measurement_keys: string[];
  forecast_horizons: string[];
  features: Record<string, boolean>;
  sensitivity?: number;
};

export type ApiDeviceWithPresentation = {
  id: number;
  serial_number: string;
  device_type_slug: string;
  effective_visualization_config?: EffectiveVisualizationConfig | null;
  effective_measurement_schema?: EffectiveMeasurementSchema | null;
  effective_ai_summary?: EffectiveAiSummary | null;
};
