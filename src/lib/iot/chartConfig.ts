import type { ChartKind } from "./deviceTypeConfig";

export type { ChartKind };

export interface ChartPresentation {
  kind: ChartKind;
  title: string;
  yAxisLabel: string;
  colorVar: string; // CSS variable name fragment for stroke/fill
}

/** Muted, distinguishable strokes — readable on layered dark UI */
export function getChartPresentation(kind: string): ChartPresentation {
  if (Object.prototype.hasOwnProperty.call(CHART_PRESENTATION, kind)) {
    return CHART_PRESENTATION[kind as ChartKind];
  }
  return CHART_PRESENTATION.multi_channel;
}

export const CHART_PRESENTATION: Record<ChartKind, ChartPresentation> = {
  pressure: {
    kind: "pressure",
    title: "Pressure / head",
    yAxisLabel: "kPa",
    colorVar: "96 165 250",
  },
  displacement: {
    kind: "displacement",
    title: "Displacement",
    yAxisLabel: "mm",
    colorVar: "74 222 128",
  },
  tilt: {
    kind: "tilt",
    title: "Tilt trend",
    yAxisLabel: "mrad",
    colorVar: "167 139 250",
  },
  strain: {
    kind: "strain",
    title: "Strain",
    yAxisLabel: "µε",
    colorVar: "251 191 36",
  },
  crack: {
    kind: "crack",
    title: "Crack movement",
    yAxisLabel: "mm",
    colorVar: "248 150 150",
  },
  multi_channel: {
    kind: "multi_channel",
    title: "Channel activity",
    yAxisLabel: "Index",
    colorVar: "125 211 252",
  },
  vibration: {
    kind: "vibration",
    title: "Acceleration",
    yAxisLabel: "m/s²",
    colorVar: "248 150 150",
  },
  environmental: {
    kind: "environmental",
    title: "Wind speed",
    yAxisLabel: "m/s",
    colorVar: "74 222 128",
  },
};

/** Deterministic demo series for Recharts */
export function demoSeriesForChart(
  kind: ChartKind,
  points = 24,
): { t: string; v: number }[] {
  const base =
    kind === "pressure"
      ? 42
      : kind === "displacement"
        ? 1.2
        : kind === "tilt"
          ? 0.35
          : kind === "strain"
            ? 120
            : kind === "crack"
              ? 0.18
              : kind === "vibration"
                ? 0.15
                : kind === "environmental"
                  ? 6.5
                  : 0.72;
  return Array.from({ length: points }, (_, i) => {
    const wobble = Math.sin(i / 3) * (base * 0.08) + (i % 7) * 0.01;
    return {
      t: `${String(i).padStart(2, "0")}:00`,
      v: Math.round((base + wobble + (i / points) * base * 0.15) * 1000) / 1000,
    };
  });
}
