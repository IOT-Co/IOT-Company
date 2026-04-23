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
  height = 160,
}: DynamicSensorChartProps) {
  const pres = CHART_PRESENTATION[kind];
  const data = demoSeriesForChart(kind);
  const stroke = `rgb(${pres.colorVar})`;

  return (
    <div style={{ width: "100%", height }} className="min-h-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`grad-${kind}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.35} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
          <XAxis
            dataKey="t"
            tick={{ fill: "var(--chart-tick)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--chart-tick)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={36}
            label={{
              value: pres.yAxisLabel,
              angle: -90,
              position: "insideLeft",
              fill: "var(--chart-tick-muted)",
              fontSize: 10,
            }}
          />
          <Tooltip
            contentStyle={{
              background: "var(--chart-tooltip-bg)",
              border: "1px solid var(--chart-tooltip-border)",
              borderRadius: 12,
              fontSize: 12,
              boxShadow: "var(--shadow-card-value)",
            }}
            labelStyle={{ color: "var(--chart-tooltip-label)" }}
          />
          <Area
            type="monotone"
            dataKey="v"
            name={pres.title}
            stroke={stroke}
            fill={`url(#grad-${kind})`}
            strokeWidth={1.75}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
