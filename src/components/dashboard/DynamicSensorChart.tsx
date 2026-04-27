"use client";

import {
  CHART_PRESENTATION,
  demoSeriesForChart,
  type ChartKind,
} from "@/lib/iot/chartConfig";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DynamicSensorChartProps = {
  kind: ChartKind;
  height?: number;
};

export function DynamicSensorChart({
  kind,
  height = 185,
}: DynamicSensorChartProps) {
  const pres = CHART_PRESENTATION[kind];
  const data = demoSeriesForChart(kind);
  const stroke = `rgb(${pres.colorVar})`;

  return (
    <div style={{ width: "100%", height }} className="min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`grad-${kind}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.45} />
              <stop offset="60%" stopColor={stroke} stopOpacity={0.12} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="var(--chart-grid)" strokeOpacity={0.8} />
          <XAxis
            dataKey="t"
            tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
            axisLine={{ stroke: "var(--border)", strokeWidth: 1 }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--chart-tick)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={42}
            label={{
              value: pres.yAxisLabel,
              angle: -90,
              position: "insideLeft",
              fill: "var(--chart-tick-muted)",
              fontSize: 11,
            }}
          />
          <Tooltip
            contentStyle={{
              background: "var(--chart-tooltip-bg)",
              border: "1px solid var(--chart-tooltip-border)",
              borderRadius: 10,
              fontSize: 13,
              boxShadow: "var(--shadow-card-value)",
            }}
            labelStyle={{ color: "var(--chart-tooltip-label)", fontWeight: 600 }}
          />
          <Area
            type="monotone"
            dataKey="v"
            name={pres.title}
            stroke={stroke}
            fill={`url(#grad-${kind})`}
            strokeWidth={2.5}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
