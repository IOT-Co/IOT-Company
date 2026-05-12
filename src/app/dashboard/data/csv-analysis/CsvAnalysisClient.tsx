"use client";

import {
  getTelemetryUpload,
  listTelemetryUploads,
  reanalyzeTelemetryUpload,
  uploadTelemetryCsv,
} from "@/lib/api/csvAnalysis";
import { djangoApiBase } from "@/lib/api/django";
import type {
  StructuredAnalysisAlert,
  StructuredAnalysisAnomaly,
  StructuredAnalysisResult,
  StructuredAnalysisTrend,
  UploadedTelemetryFile,
} from "@/lib/iot/types";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Sub-components for analysis result rendering
// ---------------------------------------------------------------------------

const DQ_STYLES: Record<string, string> = {
  good: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
  limited: "bg-amber-500/15 text-amber-900 border-amber-500/30",
  poor: "bg-red-500/15 text-danger border-red-500/30",
};

const TREND_ICONS: Record<string, string> = {
  increasing: "↑",
  decreasing: "↓",
  unstable: "~",
  stable: "—",
};

const TREND_COLOURS: Record<string, string> = {
  increasing: "text-amber-900",
  decreasing: "text-[#2563eb]",
  unstable: "text-danger",
  stable: "text-emerald-700",
};

const CONFIDENCE_STYLES: Record<string, string> = {
  high: "bg-red-500/15 text-danger border-red-500/30",
  medium: "bg-amber-500/15 text-amber-900 border-amber-500/30",
  low: "bg-surface text-muted-foreground border-border",
};

function AlertBadge({ a }: { a: StructuredAnalysisAlert }) {
  const cls =
    a.level === "critical"
      ? "border-red-500/40 bg-red-500/10 text-danger"
      : "border-amber-500/40 bg-amber-500/10 text-amber-900";
  const metrics = Array.isArray(a.metrics) ? a.metrics : [];
  return (
    <div className={`rounded-lg border px-4 py-3 ${cls}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-current px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
          {a.level}
        </span>
        {a.type === "multi-metric" && (
          <span className="rounded-full border border-current/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider opacity-70">
            multi-metric
          </span>
        )}
        {metrics.map((m) => (
          <span key={m} className="font-mono text-xs opacity-90">{m}</span>
        ))}
        <span className="text-xs opacity-60">{a.timestamp}</span>
      </div>
      <p className="mt-1.5 text-sm font-medium">{a.message}</p>
      {a.explanation ? (
        <p className="mt-1 text-xs opacity-70">{a.explanation}</p>
      ) : null}
    </div>
  );
}

function AnomalyRow({ a }: { a: StructuredAnalysisAnomaly }) {
  const confCls = CONFIDENCE_STYLES[a.confidence] ?? CONFIDENCE_STYLES.low;
  return (
    <tr className="border-b border-border/50 text-sm">
      <td className="py-2 pr-4 font-mono text-xs text-muted-foreground">{a.timestamp}</td>
      <td className="py-2 pr-4 font-mono text-xs text-foreground">{a.metric}</td>
      <td className="py-2 pr-4 text-foreground">{a.value}</td>
      <td className="py-2 pr-4 text-muted-foreground">{a.expected_range}</td>
      <td className="py-2 pr-3">
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${confCls}`}>
          {a.confidence ?? "—"}
        </span>
      </td>
      <td className="py-2 pr-3">
        {a.correlation === "multi-metric" ? (
          <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-700">
            correlated
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">isolated</span>
        )}
      </td>
      <td className="py-2 text-xs text-muted">{a.reason}</td>
    </tr>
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

function AnalysisReport({ result }: { result: StructuredAnalysisResult }) {
  const critCount = result.alerts.filter((a) => a.level === "critical").length;
  const warnCount = result.alerts.filter((a) => a.level === "warning").length;

  return (
    <div className="mt-6 space-y-8">
      {/* Badges row */}
      <div className="flex flex-wrap gap-2">
        {result.data_quality && (
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${DQ_STYLES[result.data_quality.status] ?? ""}`}
          >
            Data quality: {result.data_quality.status}
          </span>
        )}
        {critCount > 0 && (
          <span className="rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-danger">
            {critCount} critical
          </span>
        )}
        {warnCount > 0 && (
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-900">
            {warnCount} warning
          </span>
        )}
        {result.anomalies.length > 0 && (
          <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {result.anomalies.length} anomal{result.anomalies.length === 1 ? "y" : "ies"}
          </span>
        )}
      </div>

      {/* Summary */}
      {result.summary ? (
        <div className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Executive summary
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">{result.summary}</p>
          {result.data_quality?.notes ? (
            <p className="mt-2 text-xs text-muted-foreground">{result.data_quality.notes}</p>
          ) : null}
        </div>
      ) : null}

      {/* Alerts */}
      {result.alerts.length > 0 && (
        <div className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Alerts ({result.alerts.length})
          </p>
          <div className="mt-4 space-y-2">
            {result.alerts.map((a, i) => (
              <AlertBadge key={i} a={a} />
            ))}
          </div>
        </div>
      )}

      {/* Anomalies */}
      <div className="tg-card p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Anomalies ({result.anomalies.length})
        </p>
        {result.anomalies.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No anomalies detected.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Timestamp</th>
                  <th className="pb-2 pr-4 font-medium">Metric</th>
                  <th className="pb-2 pr-4 font-medium">Value</th>
                  <th className="pb-2 pr-4 font-medium">Expected</th>
                  <th className="pb-2 pr-3 font-medium">Confidence</th>
                  <th className="pb-2 pr-3 font-medium">Type</th>
                  <th className="pb-2 font-medium">Reason</th>
                </tr>
              </thead>
              <tbody>
                {result.anomalies.map((a, i) => (
                  <AnomalyRow key={i} a={a} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Statistics */}
      {result.statistics.length > 0 && (
        <div className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Statistics
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Metric</th>
                  <th className="pb-2 pr-4 font-medium">Mean</th>
                  <th className="pb-2 pr-4 font-medium">Std Dev</th>
                  <th className="pb-2 pr-4 font-medium">Min</th>
                  <th className="pb-2 pr-4 font-medium">Max</th>
                  <th className="pb-2 font-medium">Normal range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.statistics.map((s, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-4 font-mono text-xs text-foreground">{s.metric}</td>
                    <td className="py-2 pr-4 text-muted">{s.mean}</td>
                    <td className="py-2 pr-4 text-muted">{s.std_dev}</td>
                    <td className="py-2 pr-4 text-muted">{s.min != null ? s.min : "—"}</td>
                    <td className="py-2 pr-4 text-muted">{s.max != null ? s.max : "—"}</td>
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
        <div className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Trends
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {result.trends.map((t, i) => (
              <TrendChip key={i} t={t} />
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Recommendations
          </p>
          <ol className="mt-4 space-y-2">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex gap-3 text-sm text-muted">
                <span className="w-5 shrink-0 font-mono text-accent">{i + 1}.</span>
                <span>{r}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Limitations */}
      {result.limitations && result.limitations.length > 0 && (
        <div className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Limitations
          </p>
          <ul className="mt-4 space-y-2">
            {result.limitations.map((l, i) => (
              <li key={i} className="flex gap-2 text-sm text-muted">
                <span className="mt-0.5 text-muted-foreground">·</span>
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Upload history row
// ---------------------------------------------------------------------------

const STATUS_STYLES: Record<string, string> = {
  ready: "bg-emerald-500/15 text-emerald-700",
  failed: "bg-red-500/15 text-danger",
  running: "bg-amber-500/15 text-amber-700",
  pending: "bg-surface text-muted-foreground",
};

function HistoryRow({
  u,
  onSelect,
  onReanalyze,
  busy,
}: {
  u: UploadedTelemetryFile;
  onSelect: () => void;
  onReanalyze: () => void;
  busy: boolean;
}) {
  return (
    <tr className="border-b border-border/50 text-sm">
      <td className="py-3 pr-4">
        <button
          type="button"
          className="text-left text-accent hover:text-foreground"
          onClick={onSelect}
        >
          {u.original_filename}
        </button>
      </td>
      <td className="py-3 pr-4 text-muted-foreground">
        {u.row_count != null ? `${u.row_count} rows` : "—"}
      </td>
      <td className="py-3 pr-4">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[u.analysis_status] ?? ""}`}
        >
          {u.analysis_status}
        </span>
      </td>
      <td className="py-3 pr-4 text-muted-foreground">
        {new Date(u.created_at).toLocaleString()}
      </td>
      <td className="py-3">
        {u.analysis_status !== "running" ? (
          <button
            type="button"
            disabled={busy}
            onClick={onReanalyze}
            className="rounded-sm border border-border px-2 py-1 text-xs text-muted-foreground hover:border-accent/40 hover:text-foreground disabled:opacity-40"
          >
            Re-analyse
          </button>
        ) : null}
      </td>
    </tr>
  );
}

// ---------------------------------------------------------------------------
// Main client
// ---------------------------------------------------------------------------

export function CsvAnalysisClient() {
  const { data: session, status: authStatus } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = authStatus === "authenticated" && !!base && !!token;

  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const [current, setCurrent] = useState<UploadedTelemetryFile | null>(null);
  const [history, setHistory] = useState<UploadedTelemetryFile[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [reanalyzingId, setReanalyzingId] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadHistory = useCallback(async () => {
    if (!base || !token) return;
    setHistoryLoading(true);
    const rows = await listTelemetryUploads(base, token);
    setHistory(rows);
    setHistoryLoading(false);
  }, [base, token]);

  useEffect(() => {
    if (live) void loadHistory();
  }, [live, loadHistory]);

  // Extract primitives so the polling effect has clean, lint-safe deps.
  const pollingId = current?.analysis_status === "running" ? current.id : null;

  // Poll the backend every 3 s while the current upload is still being analysed.
  // Stops automatically once analysis_status moves away from "running".
  useEffect(() => {
    if (!pollingId || !base || !token) return;
    const timer = setInterval(async () => {
      const updated = await getTelemetryUpload(base, token, pollingId);
      if (!updated) return;
      setCurrent(updated);
      if (updated.analysis_status !== "running") {
        clearInterval(timer);
        void loadHistory();
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [pollingId, base, token, loadHistory]);

  function handleFileDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }

  async function handleUpload() {
    if (!file || !base || !token) return;
    setUploading(true);
    setUploadErr(null);
    setCurrent(null);

    const { data, error } = await uploadTelemetryCsv(base, token, file);
    setUploading(false);

    if (error || !data) {
      setUploadErr(error ?? "Upload failed.");
      return;
    }
    setCurrent(data);
    setFile(null);
    void loadHistory();
  }

  async function handleReanalyze(id: number) {
    if (!base || !token) return;
    setReanalyzingId(id);
    const { data, error } = await reanalyzeTelemetryUpload(base, token, id);
    setReanalyzingId(null);
    if (data) {
      setCurrent(data);
      void loadHistory();
    } else if (error) {
      setUploadErr(error);
    }
  }

  if (!live) {
    return (
      <p className="mt-8 text-sm text-muted">
        Sign in to your monitoring account to use CSV analysis.
      </p>
    );
  }

  const analysisResult =
    current?.analysis_status === "ready" && current.analysis && !(current.analysis as { error?: string | null }).error
      ? (current.analysis as StructuredAnalysisResult)
      : null;

  const analysisError =
    current?.analysis_status === "failed"
      ? (current.analysis as { error: string } | null)?.error ?? "Analysis failed."
      : null;

  return (
    <div className="mt-8 space-y-10">
      {/* Upload card */}
      <section className="tg-card p-6">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Upload telemetry CSV
        </h2>
        <p className="mt-1 text-sm text-muted">
          Accepts any CSV with numeric columns — temperature, pressure, tilt, strain,
          displacement, humidity, and similar measurements. Max 10 MB, up to 500 rows
          sent to AI.
        </p>

        {/* Drop zone */}
        <div
          role="region"
          aria-label="CSV file drop zone"
          className={`mt-6 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 transition-colors ${
            dragOver
              ? "border-accent/60 bg-accent/5"
              : "border-border hover:border-border/80"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleFileDrop}
        >
          {file ? (
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">{file.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB
              </p>
              <button
                type="button"
                className="mt-2 text-xs text-muted underline hover:text-foreground"
                onClick={() => setFile(null)}
              >
                Remove
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted">
                Drag and drop a CSV file here, or{" "}
                <button
                  type="button"
                  className="text-accent hover:text-foreground"
                  onClick={() => fileInputRef.current?.click()}
                >
                  browse
                </button>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">CSV only · max 10 MB</p>
            </>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setFile(f);
          }}
        />

        {uploadErr ? (
          <p className="mt-4 text-sm text-danger">{uploadErr}</p>
        ) : null}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            disabled={!file || uploading}
            onClick={() => void handleUpload()}
            className="rounded-xl border border-accent/40 bg-accent/15 px-5 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-40"
          >
            {uploading ? "Uploading…" : "Upload & analyse"}
          </button>
          {uploading ? (
            <p className="self-center text-xs text-muted-foreground">
              Uploading your file…
            </p>
          ) : null}
        </div>
      </section>

      {/* Current result */}
      {current ? (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Analysis result
              </p>
              <p className="mt-1 font-display text-lg font-semibold text-foreground">
                {current.original_filename}
              </p>
              <p className="text-xs text-muted-foreground">
                {current.row_count != null ? `${current.row_count} rows` : ""}
                {current.analysis_model ? ` · ${current.analysis_model}` : ""}
                {` · ${new Date(current.created_at).toLocaleString()}`}
              </p>
              {current.parse_notes ? (
                <p className="mt-1 text-xs text-warning">{current.parse_notes}</p>
              ) : null}
            </div>
            <button
              type="button"
              disabled={!!reanalyzingId}
              onClick={() => void handleReanalyze(current.id)}
              className="rounded-sm border border-border px-3 py-1.5 text-sm text-muted-foreground hover:border-accent/40 hover:text-foreground disabled:opacity-40"
            >
              {reanalyzingId === current.id ? "Re-analysing…" : "Re-analyse"}
            </button>
          </div>

          {current.analysis_status === "running" ? (
            <p className="mt-4 text-sm text-muted">
              AI analysis in progress — checking automatically every few seconds…
            </p>
          ) : null}

          {analysisError ? (
            <p className="mt-4 text-sm text-danger">{analysisError}</p>
          ) : null}

          {analysisResult ? <AnalysisReport result={analysisResult} /> : null}
        </section>
      ) : null}

      {/* History */}
      <section className="tg-card p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Upload history
          </p>
          <button
            type="button"
            className="text-xs text-muted underline hover:text-foreground"
            onClick={() => void loadHistory()}
          >
            Refresh
          </button>
        </div>

        {historyLoading ? (
          <p className="mt-3 text-sm text-muted">Loading…</p>
        ) : history.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No uploads yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">File</th>
                  <th className="pb-2 pr-4 font-medium">Rows</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 pr-4 font-medium">Uploaded</th>
                  <th className="pb-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {history.map((u) => (
                  <HistoryRow
                    key={u.id}
                    u={u}
                    onSelect={() => setCurrent(u)}
                    onReanalyze={() => void handleReanalyze(u.id)}
                    busy={reanalyzingId === u.id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
