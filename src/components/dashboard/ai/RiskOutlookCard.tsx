"use client";

import { RISK_LEVEL_LABELS } from "@/lib/iot/deviceTypeAIConfig";
import type { PredictiveInsightDto } from "@/lib/types/aiMonitoring";

function riskAccent(level: string) {
  if (level === "at_risk")
    return "border-danger/25 bg-danger/[0.07] shadow-[0_0_0_1px_rgba(239,68,68,0.08)]";
  if (level === "watch")
    return "border-accent/25 bg-accent/[0.06] shadow-[0_0_0_1px_rgba(59,130,246,0.08)]";
  return "border-border bg-surface";
}

export function RiskOutlookCard({ insight }: { insight: PredictiveInsightDto }) {
  return (
    <div
      className={`rounded-2xl border p-4 transition-[border-color,background-color,box-shadow] duration-200 ${riskAccent(insight.risk_level)}`}
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Risk outlook
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {insight.device_serial} · {insight.measurement_key} · {insight.forecast_horizon}
      </p>
      <p className="mt-2 text-sm font-medium text-foreground">
        {RISK_LEVEL_LABELS[insight.risk_level] ?? insight.risk_level}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-muted">{insight.explanation}</p>
    </div>
  );
}
