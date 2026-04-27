"use client";

import { postAiAnalyzeStructured } from "@/lib/api/aiMonitoring";
import type {
  StructuredAnalysisAlert,
  StructuredAnalysisAnomaly,
  StructuredAnalysisResult,
  StructuredAnalysisTrend,
} from "@/lib/iot/types";
import { useState } from "react";

type Props = {
  deviceId: number;
  base: string;
  token: string;
  compact?: boolean;
};

const LIMIT_OPTIONS = [40, 80, 120, 200] as const;

const DQ_STYLES: Record<string, string> = {
  good: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  limited: "bg-amber-500/15 text-amber-900 border-amber-500/30",
  poor: "bg-red-500/15 text-red-300 border-red-500/30",
};

const TREND_ICONS: Record<string, string> = {
  increasing: "↑",
  decreasing: "↓",
  unstable: "~",
  stable: "—",
};

const TREND_COLOURS: Record<string, string> = {
  increasing: "text-amber-900",
  decreasing: "text-blue-300",
  unstable: "text-red-300",
  stable: "text-emerald-300",
};

function AlertBadge({ a }: { a: StructuredAnalysisAlert }) {
  const cls =
    a.level === "critical"
      ? "border-red-500/40 bg-red-500/10 text-red-300"
      : "border-amber-500/40 bg-amber-500/10 text-amber-900";
  const metrics = Array.isArray(a.metrics) ? a.metrics : [];
  return (
    <div className={`rounded-lg border px-4 py-3 ${cls}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-current px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
          {a.level}
        </span>
        {metrics.map((m) => (
          <span key={m} className="font-mono text-xs">{m}</span>
        ))}
        <span className="text-xs opacity-70">{a.timestamp}</span>
      </div>
      <p className="mt-1 text-sm">{a.message}</p>
      {a.explanation ? (
        <p className="mt-0.5 text-xs opacity-70">{a.explanation}</p>
      ) : null}
    </div>
  );
}

function AnomalyCard({ a }: { a: StructuredAnalysisAnomaly }) {
  return (
    <div className="rounded-lg border border-border/60 bg-surface/40 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-foreground">{a.metric}</span>
        <span className="text-xs text-muted-foreground">{a.timestamp}</span>
      </div>
      <p className="mt-1 text-sm text-foreground">
        Value: <span className="font-semibold">{a.value}</span>
        <span className="ml-2 text-muted-foreground">
          (expected: {a.expected_range})
        </span>
      </p>
      <p className="mt-1 text-xs text-muted">{a.reason}</p>
    </div>
  );
}

function TrendChip({ t }: { t: StructuredAnalysisTrend }) {
  return (
    <div className="rounded-lg border border-border/60 bg-surface/40 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className={`text-base font-bold ${TREND_COLOURS[t.type] ?? ""}`}>
          {TREND_ICONS[t.type] ?? "·"}
        </span>
        <span className="font-mono text-xs text-foreground">{t.metric}</span>
        <span className="text-xs capitalize text-muted-foreground">{t.type}</span>
      </div>
      <p className="mt-1 text-xs text-muted">{t.description}</p>
    </div>
  );
}

function CompactSummary({ result }: { result: StructuredAnalysisResult }) {
  const criticalCount = result.alerts.filter((a) => a.level === "critical").length;
  const warnCount = result.alerts.filter((a) => a.level === "warning").length;
  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {result.data_quality && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${DQ_STYLES[result.data_quality.status] ?? ""}`}
          >
            Data: {result.data_quality.status}
          </span>
        )}
        {criticalCount > 0 && (
          <span className="rounded-full border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-red-300">
            {criticalCount} critical
          </span>
        )}
        {warnCount > 0 && (
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-900">
            {warnCount} warning
          </span>
        )}
        {result.anomalies.length > 0 && (
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {result.anomalies.length} anomal{result.anomalies.length === 1 ? "y" : "ies"}
          </span>
        )}
      </div>
      {result.summary ? (
        <p className="text-sm text-muted">{result.summary}</p>
      ) : null}
      {result.recommendations.length > 0 && (
        <ul className="space-y-1">
          {result.recommendations.map((r, i) => (
            <li key={i} className="flex gap-2 text-xs text-muted">
              <span className="mt-0.5 text-accent">·</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FullReport({ result }: { result: StructuredAnalysisResult }) {
  return (
    <div className="mt-6 space-y-6">
      {/* Data quality */}
      {result.data_quality && (
        <div className="flex flex-wrap items-start gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${DQ_STYLES[result.data_quality.status] ?? ""}`}
          >
            Data quality: {result.data_quality.status}
          </span>
          {result.data_quality.notes ? (
            <p className="text-sm text-muted">{result.data_quality.notes}</p>
          ) : null}
        </div>
      )}

      {/* Summary */}
      {result.summary ? (
        <p className="text-sm leading-relaxed text-muted">{result.summary}</p>
      ) : null}

      {/* Alerts */}
      {result.alerts.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Alerts ({result.alerts.length})
          </p>
          <div className="mt-3 space-y-2">
            {result.alerts.map((a, i) => (
              <AlertBadge key={i} a={a} />
            ))}
          </div>
        </div>
      )}

      {/* Anomalies */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Anomalies ({result.anomalies.length})
        </p>
        {result.anomalies.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No anomalies detected.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {result.anomalies.map((a, i) => (
              <AnomalyCard key={i} a={a} />
            ))}
          </div>
        )}
      </div>

      {/* Statistics */}
      {result.statistics.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Statistics
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Metric</th>
                  <th className="pb-2 pr-4 font-medium">Mean</th>
                  <th className="pb-2 pr-4 font-medium">Std Dev</th>
                  <th className="pb-2 font-medium">Normal range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.statistics.map((s, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-4 font-mono text-xs text-foreground">
                      {s.metric}
                    </td>
                    <td className="py-2 pr-4 text-muted">{s.mean}</td>
                    <td className="py-2 pr-4 text-muted">{s.std_dev}</td>
                    <td className="py-2 text-muted">{s.normal_range}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Trends */}
      {result.trends.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Trends
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {result.trends.map((t, i) => (
              <TrendChip key={i} t={t} />
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Recommendations
          </p>
          <ol className="mt-3 space-y-2">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex gap-3 text-sm text-muted">
                <span className="w-5 shrink-0 font-mono text-accent">{i + 1}.</span>
                <span>{r}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export function DeviceReadingsAiPanel({ deviceId, base, token, compact }: Props) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<StructuredAnalysisResult | null>(null);
  const [limit, setLimit] = useState<number>(80);

  async function run() {
    setBusy(true);
    setErr(null);
    setResult(null);
    const res = await postAiAnalyzeStructured(base, token, { device_id: deviceId, limit });
    setBusy(false);
    if (res.error) {
      setErr(res.error);
      return;
    }
    setResult(res);
  }

  const wrap = compact
    ? "rounded-xl border border-border/80 bg-surface/30 p-4"
    : "tg-card p-6";

  return (
    <section className={wrap}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            className={
              compact
                ? "font-display text-base font-semibold text-foreground"
                : "font-display text-lg font-semibold text-foreground"
            }
          >
            AI reading analysis
          </h2>
          <p className="mt-1 text-sm text-muted">
            Structured analysis — statistics, anomalies, alerts, trends, and
            recommendations. Not a substitute for engineering review.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Sample size
            </label>
            <select
              aria-label="Sample size"
              className="mt-1 block rounded-sm border border-border bg-background px-2 py-1.5 text-sm text-foreground"
              value={limit}
              disabled={busy}
              onChange={(e) => setLimit(Number(e.target.value))}
            >
              {LIMIT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  Last {n} readings
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={busy}
            className="rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-[border-color,background-color] duration-200 hover:border-accent/40 disabled:opacity-50"
            onClick={() => void run()}
          >
            {busy ? "Analyzing…" : "Run analysis"}
          </button>
        </div>
      </div>

      {err ? <p className="mt-4 text-sm text-amber-900/90">{err}</p> : null}

      {result ? (
        <>
          <p className="mt-3 text-[10px] text-muted-foreground">
            {result.model ? `Model: ${result.model}` : ""}
            {result.readings_used ? ` · Readings used: ${result.readings_used}` : ""}
          </p>
          {compact ? (
            <CompactSummary result={result} />
          ) : (
            <FullReport result={result} />
          )}
        </>
      ) : null}
    </section>
  );
}
