import type { DeviceCategoryId } from "./types";

export type ChartKind =
  | "pressure"
  | "displacement"
  | "tilt"
  | "strain"
  | "crack"
  | "multi_channel"
  | "vibration"
  | "environmental";

export interface DeviceTypeConfig {
  id: DeviceCategoryId;
  label: string;
  shortLabel: string;
  measurementSummary: string;
  typicalApplications: string[];
  dashboardCharts: ChartKind[];
  exampleMetrics: string[];
  measurementUnits: string[];
  typicalAlerts: string[];
  /** Standards this device type is designed to comply with. */
  standards: string[];
  /** Headline accuracy or resolution specification. */
  accuracy: string;
}

export const DEVICE_TYPE_CONFIG: Record<DeviceCategoryId, DeviceTypeConfig> = {
  env_monitor: {
    id: "env_monitor",
    label: "EnviroSense Monitor",
    shortLabel: "EnviroSense",
    measurementSummary: "Temperature, humidity, and atmospheric pressure",
    typicalApplications: [
      "Walk-in fridges and freezers",
      "Pharmacy cold storage",
      "Server rooms",
      "Warehouses",
      "Greenhouses",
    ],
    dashboardCharts: ["environmental"],
    exampleMetrics: ["°C temperature", "%RH humidity", "hPa pressure"],
    measurementUnits: ["°C", "%RH", "hPa"],
    typicalAlerts: [
      "Temperature above safe threshold",
      "Temperature below safe threshold",
      "Humidity above safe range",
      "Device offline",
    ],
    standards: ["WiFi 2.4GHz", "MQTT"],
    accuracy: "±0.3°C temperature, ±2% RH humidity",
  },
  temp_probe: {
    id: "temp_probe",
    label: "TempProbe WP",
    shortLabel: "TempProbe",
    measurementSummary: "Waterproof contact or immersion temperature",
    typicalApplications: [
      "Freezer coil monitoring",
      "Liquid temperature",
      "Food surface contact",
      "Soil temperature",
    ],
    dashboardCharts: ["environmental"],
    exampleMetrics: ["°C temperature"],
    measurementUnits: ["°C"],
    typicalAlerts: [
      "Probe temperature above threshold",
      "Probe temperature below threshold",
    ],
    standards: ["IP68", "DS18B20-compatible"],
    accuracy: "±0.5°C",
  },
  gateway: {
    id: "gateway",
    label: "ConnectHub Gateway",
    shortLabel: "ConnectHub",
    measurementSummary: "Multi-probe WiFi gateway and aggregator",
    typicalApplications: [
      "Multi-zone warehouses",
      "Large cold rooms",
      "Server rooms with multiple racks",
    ],
    dashboardCharts: ["environmental", "multi_channel"],
    exampleMetrics: ["°C per probe", "%RH per probe", "channel count"],
    measurementUnits: ["°C", "%RH", "channels"],
    typicalAlerts: [
      "Gateway offline",
      "Probe temperature above threshold",
      "Probe disconnected",
    ],
    standards: ["WiFi 2.4GHz", "MQTT", "1-Wire"],
    accuracy: "±0.5°C (via TempProbe WP)",
  },
  humidity_sensor: {
    id: "humidity_sensor",
    label: "Humidity Sensor",
    shortLabel: "Humidity",
    measurementSummary: "Relative humidity monitoring",
    typicalApplications: [
      "Cold storage rooms",
      "Server rooms",
      "Greenhouses",
      "Warehouses",
    ],
    dashboardCharts: ["environmental"],
    exampleMetrics: ["%RH humidity"],
    measurementUnits: ["%RH"],
    typicalAlerts: [
      "Humidity above safe range",
      "Humidity below safe range",
    ],
    standards: [],
    accuracy: "±2% RH",
  },
  pressure_sensor: {
    id: "pressure_sensor",
    label: "Pressure Sensor",
    shortLabel: "Pressure",
    measurementSummary: "Atmospheric pressure monitoring",
    typicalApplications: [
      "Environmental monitoring",
      "Climate-controlled spaces",
    ],
    dashboardCharts: ["environmental"],
    exampleMetrics: ["hPa pressure"],
    measurementUnits: ["hPa"],
    typicalAlerts: [
      "Pressure anomaly detected",
    ],
    standards: [],
    accuracy: "±1 hPa",
  },
  piezometer: {
    id: "piezometer",
    label: "Piezometer",
    shortLabel: "Piezo",
    measurementSummary: "Pore pressure and groundwater response",
    typicalApplications: [
      "Embankments",
      "Dams",
      "Excavations",
      "Retaining structures",
    ],
    dashboardCharts: ["pressure"],
    exampleMetrics: ["kPa", "m H₂O equivalent"],
    measurementUnits: ["kPa", "bar"],
    typicalAlerts: [
      "Pore pressure exceeded threshold",
      "Rate of change above baseline",
    ],
    standards: ["CSA-S832", "ISO 18674-4"],
    accuracy: "±0.05% to ±0.1% FS",
  },
  inclinometer: {
    id: "inclinometer",
    label: "Inclinometer",
    shortLabel: "Inclino",
    measurementSummary: "Lateral displacement and deflection profile",
    typicalApplications: [
      "Deep excavations",
      "Retaining walls",
      "Tunnels",
      "Slope stability",
    ],
    dashboardCharts: ["displacement"],
    exampleMetrics: ["mm displacement", "angular deviation"],
    measurementUnits: ["mm", "°"],
    typicalAlerts: [
      "Angular movement above baseline",
      "Cumulative displacement trend",
    ],
    standards: ["CSA-S832", "ISO 18674-3"],
    accuracy: "±0.05 mm/m to ±0.1 mm/m",
  },
  tiltmeter: {
    id: "tiltmeter",
    label: "Tiltmeter",
    shortLabel: "Tilt",
    measurementSummary: "Rotational tilt and long-base movement",
    typicalApplications: [
      "Bridges",
      "Buildings",
      "Tower structures",
      "Heritage facades",
    ],
    dashboardCharts: ["tilt"],
    exampleMetrics: ["mrad", "arc seconds"],
    measurementUnits: ["mrad", "°"],
    typicalAlerts: [
      "Tilt rate exceeded threshold",
      "Diurnal drift anomaly",
    ],
    standards: ["CSA S6"],
    accuracy: "±0.005° to ±0.02° resolution",
  },
  strain_gauge: {
    id: "strain_gauge",
    label: "Strain gauge",
    shortLabel: "Strain",
    measurementSummary: "Strain and inferred structural response",
    typicalApplications: [
      "Bridge girders",
      "Structural steel",
      "Prestress monitoring",
    ],
    dashboardCharts: ["strain"],
    exampleMetrics: ["µε", "load index"],
    measurementUnits: ["µε"],
    typicalAlerts: [
      "Strain exceeds design band",
      "Fatigue-relevant cycle count",
    ],
    standards: ["CSA S6", "ISO 376"],
    accuracy: "±0.05% to ±0.1% FS",
  },
  crack_meter: {
    id: "crack_meter",
    label: "Crack meter",
    shortLabel: "Crack",
    measurementSummary: "Crack width and movement across joints",
    typicalApplications: [
      "Concrete joints",
      "Masonry",
      "Tunnels",
      "Historic structures",
    ],
    dashboardCharts: ["crack"],
    exampleMetrics: ["mm opening", "cumulative movement"],
    measurementUnits: ["mm"],
    typicalAlerts: [
      "Crack displacement beyond safe range",
      "Opening rate spike",
    ],
    standards: ["CSA S6"],
    accuracy: "Micrometer-level resolution",
  },
  data_logger: {
    id: "data_logger",
    label: "Data logger",
    shortLabel: "Logger",
    measurementSummary: "Edge acquisition, buffering, and channel routing",
    typicalApplications: [
      "Multi-sensor hubs",
      "Remote sites",
      "Gateway consolidation",
    ],
    dashboardCharts: ["multi_channel"],
    exampleMetrics: ["channel count", "log integrity", "uptime"],
    measurementUnits: ["—"],
    typicalAlerts: [
      "Logger connectivity degraded",
      "Buffer near capacity",
      "Power / battery low",
    ],
    standards: ["ISO 9001"],
    accuracy: "GPS / NTP time-synchronized acquisition",
  },
  accelerometer: {
    id: "accelerometer",
    label: "Accelerometer",
    shortLabel: "Accel",
    measurementSummary: "Tri-axial vibration and dynamic structural response",
    typicalApplications: [
      "Piers and coastal infrastructure",
      "Bridges",
      "Offshore platforms",
      "Seismic monitoring",
    ],
    dashboardCharts: ["vibration"],
    exampleMetrics: ["m/s²", "peak acceleration", "dominant frequency"],
    measurementUnits: ["m/s²", "g"],
    typicalAlerts: [
      "Vibration amplitude exceeded threshold",
      "Unusual oscillation pattern detected",
      "Seismic event triggered",
    ],
    standards: ["ISO 4866", "CSA S6"],
    accuracy: "±0.001 g resolution, up to 200 Hz bandwidth",
  },
  weather_station: {
    id: "weather_station",
    label: "Weather station",
    shortLabel: "Weather",
    measurementSummary: "Environmental conditions — wind, pressure, temperature, humidity",
    typicalApplications: [
      "Coastal and port structures",
      "Bridges",
      "Open-air construction sites",
      "Structural health correlation",
    ],
    dashboardCharts: ["environmental"],
    exampleMetrics: ["m/s wind speed", "hPa pressure", "°C temperature", "%RH humidity"],
    measurementUnits: ["m/s", "hPa", "°C", "%RH"],
    typicalAlerts: [
      "Wind speed exceeded operational limit",
      "Storm pressure drop detected",
      "Extreme temperature event",
    ],
    standards: ["WMO-No.8", "ISO 17713"],
    accuracy: "Wind ±0.3 m/s, Pressure ±0.5 hPa, Temp ±0.3°C",
  },
};

export function listDeviceTypeConfigs(): DeviceTypeConfig[] {
  return Object.values(DEVICE_TYPE_CONFIG);
}

export function getDeviceTypeConfig(
  id: DeviceCategoryId,
): DeviceTypeConfig {
  return DEVICE_TYPE_CONFIG[id];
}
