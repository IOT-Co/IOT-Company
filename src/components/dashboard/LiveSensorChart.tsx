"use client";

import {
  getChartPresentation,
  type ChartKind,
} from "@/lib/iot/chartConfig";
import { formatChartAxisTick } from "@/lib/iot/chartTimeAxis";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import {
  pickMeasurementValue,
  pickMeasurementValueForKey,
} from "@/lib/iot/measurementKeys";
import {
  readingsPageSizeForPreset,
  readingsRangeToIso,
  type ReadingsRangePreset,
} from "@/lib/iot/readingsTimeRange";
import type { VisualizationSeries } from "@/lib/types/devicePresentation";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ApiReading = {
  id: number;
  timestamp: string;
  measurements: Record<string, unknown>;
  battery?: number | null;
  signal_strength?: number | null;
  ingest_source?: string | null;
};

export type LiveSensorSeriesDescriptor = Pick<
  VisualizationSeries,
  "measurement_key" | "title" | "y_axis_label" | "color_rgb"
>;

type LatestReading = {
  ts: string;
  measurements: Record<string, number>;
  battery?: number | null;
  signal?: number | null;
};

type LiveSensorChartProps = {
  /** Fallback styling / demo series; use `inferChartKindFromMeasurementKey` when unknown. */
  kind: ChartKind | string;
  deviceId: number;
  height?: number;
  seriesDescriptor?: LiveSensorSeriesDescriptor | null;
  anomalyTimestamps?: string[];
  rangePreset?: ReadingsRangePreset;
  showRangeSelector?: boolean;
  /**
   * When provided, skip the internal fetch and render these pre-computed points instead.
   * Used by the aggregation mode in DataExplorer.
   */
  externalPoints?: { ts: number; v: number }[];
  /** Live telemetry from WebSocket/poll — appended to the chart in real time. */
  latestReading?: LatestReading;
};

export type LiveChartPoint = {
  ts: number;
  v: number;
  rawTs: string;
  anomaly: boolean;
  battery?: number | null;
  signal?: number | null;
  ingest_source?: string | null;
};

function formatFullTs(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

export function formatStatValue(v: number): string {
  if (!Number.isFinite(v)) return "—";
  const a = Math.abs(v);
  if (a >= 1000) return v.toFixed(0);
  if (a >= 100) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  return v.toFixed(4);
}

function nearAnomaly(rawTs: string, anomalies: string[] | undefined): boolean {
  if (!anomalies?.length) return false;
  const t = new Date(rawTs).getTime();
  if (Number.isNaN(t)) return false;
  return anomalies.some((iso) => {
    const a = new Date(iso).getTime();
    return !Number.isNaN(a) && Math.abs(a - t) <= 3 * 60 * 1000;
  });
}

function medianSorted(sorted: number[]): number {
  if (!sorted.length) return NaN;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

function formatHumanInterval(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "—";
  const s = Math.round(ms / 1000);
  if (s < 120) return `~${s}s`;
  const m = Math.round(ms / 60000);
  if (m < 120) return `~${m} min`;
  const h = Math.round(ms / 3600000);
  if (h < 48) return `~${h}h`;
  const d = Math.round(ms / 86400000);
  return `~${d}d`;
}

function LiveChartTooltipBody({
  point,
  valueLabel,
}: {
  point: LiveChartPoint;
  valueLabel: string;
}) {
  return (
    <div
      className="rounded-xl border px-3 py-2.5 text-xs shadow-lg"
      style={{
        background: "var(--chart-tooltip-bg)",
        borderColor: "var(--chart-tooltip-border)",
        boxShadow: "var(--shadow-card-value)",
      }}
    >
      <p
        className="font-medium"
        style={{ color: "var(--chart-tooltip-label)" }}
      >
        {point.rawTs ? formatFullTs(point.rawTs) : "—"}
      </p>
      <p className="mt-1 text-foreground">
        <span className="text-muted-foreground">{valueLabel}: </span>
        {formatStatValue(point.v)}
      </p>
      {point.anomaly ? (
        <p className="mt-1 text-[11px] font-medium text-danger">
          Near anomaly window
        </p>
      ) : null}
      {point.battery != null ? (
        <p className="mt-1 text-muted-foreground">
          Battery:{" "}
          <span className="text-foreground">{point.battery}%</span>
        </p>
      ) : null}
      {point.signal != null ? (
        <p className="text-muted-foreground">
          Signal:{" "}
          <span className="text-foreground">{point.signal} dBm</span>
        </p>
      ) : null}
      {point.ingest_source ? (
        <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
          Source: {point.ingest_source}
        </p>
      ) : null}
    </div>
  );
}

export function LiveSensorChart({
  kind,
  deviceId,
  height = 160,
  seriesDescriptor,
  anomalyTimestamps,
  rangePreset: rangePresetProp = "24h",
  showRangeSelector = false,
  externalPoints,
  latestReading,
}: LiveSensorChartProps) {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const base = djangoApiBase();
  const [pickerRange, setPickerRange] =
    useState<ReadingsRangePreset>(rangePresetProp);

  useEffect(() => {
    if (showRangeSelector) setPickerRange(rangePresetProp);
  }, [rangePresetProp, showRangeSelector]);

  const activeRange = showRangeSelector ? pickerRange : rangePresetProp;

  const [points, setPoints] = useState<LiveChartPoint[]>([]);
  const [source, setSource] = useState<"live" | "empty" | "error" | "loading">("loading");
  const [totalMatchingCount, setTotalMatchingCount] = useState<number | null>(
    null,
  );

  const presBase = getChartPresentation(kind);
  const stroke = seriesDescriptor?.color_rgb
    ? `rgb(${seriesDescriptor.color_rgb})`
    : `rgb(${presBase.colorVar})`;
  const yAxisLabel = seriesDescriptor?.y_axis_label ?? presBase.yAxisLabel;
  const gradId = `live-grad-${deviceId}-${seriesDescriptor?.measurement_key ?? kind}`;

  useEffect(() => {
    if (!deviceId || status !== "authenticated" || !token || !base) {
      setSource("empty");
      setTotalMatchingCount(null);
      return;
    }

    let cancelled = false;
    (async () => {
      setSource("loading");
      setTotalMatchingCount(null);
      const { dateFrom, dateTo } = readingsRangeToIso(activeRange);
      const pageSize = readingsPageSizeForPreset(activeRange);
      const q = new URLSearchParams({
        device: String(deviceId),
        page_size: String(pageSize),
        date_from: dateFrom,
        date_to: dateTo,
      });
      const url = `${base}/api/readings/?${q}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (cancelled) return;
      if (!res.ok) {
        setSource("error");
        setPoints([]);
        setTotalMatchingCount(null);
        return;
      }
      const data = (await res.json()) as Paginated<ApiReading>;
      const count =
        typeof data.count === "number" ? data.count : null;
      if (!cancelled) setTotalMatchingCount(count);

      const rows = [...(data.results ?? [])].reverse();
      const mapped: LiveChartPoint[] = [];
      for (const r of rows) {
        const m = (r.measurements ?? {}) as Record<string, unknown>;
        const v = seriesDescriptor
          ? pickMeasurementValueForKey(m, seriesDescriptor.measurement_key)
          : pickMeasurementValue(m, kind);
        if (v == null) continue;
        const t = new Date(r.timestamp).getTime();
        if (Number.isNaN(t)) continue;
        const pt: LiveChartPoint = {
          ts: t,
          v,
          rawTs: r.timestamp,
          anomaly: nearAnomaly(r.timestamp, anomalyTimestamps),
        };
        if (r.battery != null) pt.battery = r.battery;
        if (r.signal_strength != null) pt.signal = r.signal_strength;
        if (r.ingest_source) pt.ingest_source = r.ingest_source;
        mapped.push(pt);
      }

      if (mapped.length < 2) {
        setSource("empty");
        setPoints([]);
        return;
      }
      setSource("live");
      setPoints(mapped);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    deviceId,
    kind,
    status,
    token,
    base,
    anomalyTimestamps,
    seriesDescriptor,
    activeRange,
  ]);

  // Append live readings from WebSocket/poll without re-fetching
  useEffect(() => {
    if (!latestReading) return;
    const measurementKey = seriesDescriptor?.measurement_key ?? kind;
    const rawVal = latestReading.measurements[measurementKey];
    const v = typeof rawVal === "number" ? rawVal : undefined;
    if (v == null) return;
    const t = new Date(latestReading.ts).getTime();
    if (Number.isNaN(t)) return;
    const newPt: LiveChartPoint = {
      ts: t,
      v,
      rawTs: latestReading.ts,
      anomaly: false,
      battery: latestReading.battery ?? null,
      signal: latestReading.signal ?? null,
    };
    setPoints((prev) => {
      if (prev.some((p) => p.ts === t)) return prev;
      const next = [...prev, newPt];
      return next.length > 500 ? next.slice(next.length - 500) : next;
    });
    setSource("live");
  }, [latestReading, kind, seriesDescriptor]);

  // When externalPoints are provided (aggregated mode), map them to LiveChartPoint shape
  const externalChartData: LiveChartPoint[] | null = externalPoints?.length
    ? externalPoints.map((p) => ({
        ts: p.ts,
        v: p.v,
        rawTs: new Date(p.ts).toISOString(),
        anomaly: false,
      }))
    : null;

  const chartData = externalChartData
    ?? (source === "live" && points.length >= 2 ? points : []);

  const stats = useMemo(() => {
    if (source !== "live" || points.length < 2) return null;
    const vals = points.map((p) => p.v);
    const last = vals[vals.length - 1]!;
    const first = vals[0]!;
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const sortedVals = [...vals].sort((a, b) => a - b);
    const median = medianSorted(sortedVals);
    const firstTs = points[0]!.rawTs;
    const lastTs = points[points.length - 1]!.rawTs;
    const span =
      firstTs && lastTs
        ? `${formatFullTs(firstTs)} → ${formatFullTs(lastTs)}`
        : "—";
    const diffs: number[] = [];
    for (let i = 1; i < points.length; i++) {
      const a = new Date(points[i - 1]!.rawTs).getTime();
      const b = new Date(points[i]!.rawTs).getTime();
      if (Number.isFinite(a) && Number.isFinite(b) && b > a) diffs.push(b - a);
    }
    const sortedDiffs = [...diffs].sort((a, b) => a - b);
    const medianGap =
      sortedDiffs.length > 0 ? medianSorted(sortedDiffs) : NaN;
    return {
      last,
      first,
      delta: last - first,
      min,
      max,
      mean,
      median,
      count: points.length,
      span,
      sampleIntervalLabel: formatHumanInterval(medianGap),
    };
  }, [source, points]);

  const rangeLabel =
    activeRange === "24h"
      ? "24h"
      : activeRange === "7d"
        ? "7d"
        : "30d";

  const subtitle =
    source === "live"
      ? `Live readings · ${rangeLabel}`
      : source === "loading"
        ? "Loading…"
        : source === "error"
          ? "Could not load readings"
          : "No readings yet";

  const measurementKey = seriesDescriptor?.measurement_key;
  const valueLabel = measurementKey ?? "value";

  const showMeanLine =
    source === "live" &&
    stats != null &&
    Number.isFinite(stats.mean) &&
    height >= 120;

  const truncationNote =
    source === "live" &&
    totalMatchingCount != null &&
    totalMatchingCount > points.length
      ? `Showing ${points.length} of ${totalMatchingCount} readings in range (page cap).`
      : null;

  // No readings or fetch error — show empty/error state instead of fake demo series
  if ((source === "empty" || source === "error") && !externalPoints?.length) {
    return (
      <div className="flex min-h-[120px] flex-col items-center justify-center rounded-lg border border-dashed border-border/60 bg-surface/40 py-8 text-center">
        <p className="text-[12px] font-medium text-muted-foreground">
          {source === "error" ? "Could not load readings" : "No data yet"}
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground/60">
          {source === "error"
            ? "Check the API connection and try refreshing."
            : "Push a reading to this device to see the chart."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {subtitle}
        </p>
        {showRangeSelector ? (
          <select
            aria-label="Reading time range"
            value={pickerRange}
            onChange={(e) =>
              setPickerRange(e.target.value as ReadingsRangePreset)
            }
            className="rounded-sm border border-border bg-background px-2 py-1 text-[10px] text-foreground"
          >
            <option value="24h">24 hours</option>
            <option value="7d">7 days</option>
            <option value="30d">30 days</option>
          </select>
        ) : null}
      </div>
      {truncationNote ? (
        <p className="text-[9px] leading-snug text-warning">
          {truncationNote}
        </p>
      ) : null}
      <div style={{ width: "100%", height }} className="min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={stroke} stopOpacity={0.45} />
                <stop offset="60%" stopColor={stroke} stopOpacity={0.12} />
                <stop offset="100%" stopColor={stroke} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="var(--chart-grid)"
              strokeOpacity={0.8}
            />
            <XAxis
              dataKey="ts"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(ms) =>
                formatChartAxisTick(ms as number, activeRange)
              }
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border)", strokeWidth: 1 }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={32}
            />
            <YAxis
              tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={42}
              label={{
                value: yAxisLabel,
                angle: -90,
                position: "insideLeft",
                fill: "var(--chart-tick-muted)",
                fontSize: 11,
              }}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0]?.payload as LiveChartPoint | undefined;
                if (!p) return null;
                return (
                  <LiveChartTooltipBody point={p} valueLabel={valueLabel} />
                );
              }}
            />
            {showMeanLine ? (
              <ReferenceLine
                y={stats!.mean}
                stroke={stroke}
                strokeDasharray="4 4"
                strokeOpacity={0.45}
                ifOverflow="extendDomain"
              />
            ) : null}
            <Area
              type="monotone"
              dataKey="v"
              stroke={stroke}
              fill={`url(#${gradId})`}
              strokeWidth={2.5}
              isAnimationActive={false}
            />
            {chartData.map((pt, i) =>
              pt.anomaly ? (
                <ReferenceDot
                  key={`a-${i}-${pt.ts}`}
                  x={pt.ts}
                  y={pt.v}
                  r={6}
                  fill="rgba(239, 68, 68, 0.38)"
                  stroke="rgba(239, 68, 68, 0.55)"
                  strokeWidth={1}
                  style={{
                    filter: "drop-shadow(0 0 8px rgba(239, 68, 68, 0.35))",
                  }}
                />
              ) : null,
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {stats ? (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-border/60 pt-2.5 text-xs text-muted-foreground sm:grid-cols-3">
          <div>
            <dt className="uppercase tracking-wide text-muted-foreground/80">
              Last
            </dt>
            <dd className="font-medium text-foreground">
              {formatStatValue(stats.last)}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide text-muted-foreground/80">
              Min / max
            </dt>
            <dd className="font-medium text-foreground">
              {formatStatValue(stats.min)} / {formatStatValue(stats.max)}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide text-muted-foreground/80">
              Mean / median
            </dt>
            <dd className="font-medium text-foreground">
              {formatStatValue(stats.mean)} / {formatStatValue(stats.median)}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide text-muted-foreground/80">
              Δ first→last
            </dt>
            <dd className="font-medium text-foreground">
              {formatStatValue(stats.delta)}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide text-muted-foreground/80">
              Sample gap
            </dt>
            <dd className="font-medium text-foreground">
              {stats.sampleIntervalLabel}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide text-muted-foreground/80">
              Points
            </dt>
            <dd className="font-medium text-foreground">{stats.count}</dd>
          </div>
          <div className="col-span-2 sm:col-span-3">
            <dt className="uppercase tracking-wide text-muted-foreground/80">
              Span
            </dt>
            <dd className="text-[9px] leading-snug text-foreground/90">
              {stats.span}
            </dd>
          </div>
        </dl>
      ) : null}
    </div>
  );
}
