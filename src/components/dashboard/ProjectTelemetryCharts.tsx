"use client";

import {
  LiveSensorChart,
  type LiveSensorSeriesDescriptor,
} from "@/components/dashboard/LiveSensorChart";
import { WidgetGrid, WidgetShell } from "@/components/dashboard/WidgetGrid";
import type { ChartKind } from "@/lib/iot/deviceTypeConfig";

export type ChartSpec = {
  kind: ChartKind;
  deviceId: number;
  /** When set, live readings use this measurement key / labels from API config. */
  seriesDescriptor?: LiveSensorSeriesDescriptor | null;
  /** Widget title override */
  title?: string;
};

export function ProjectTelemetryCharts({ specs }: { specs: ChartSpec[] }) {
  if (!specs.length) {
    return (
      <WidgetGrid>
        <WidgetShell title="Sensors" span={2}>
          <p className="text-sm text-muted">
            No chart mapping for current device types, or no devices yet.
          </p>
        </WidgetShell>
      </WidgetGrid>
    );
  }

  return (
    <WidgetGrid>
      {specs.map(({ kind, deviceId, seriesDescriptor, title }, idx) => (
        <WidgetShell
          key={`${deviceId}-${seriesDescriptor?.measurement_key ?? kind}-${idx}`}
          title={title ?? kind.replace(/_/g, " ")}
        >
          <LiveSensorChart
            kind={kind}
            deviceId={deviceId}
            height={160}
            showRangeSelector
            seriesDescriptor={seriesDescriptor ?? undefined}
          />
        </WidgetShell>
      ))}
    </WidgetGrid>
  );
}
