"use client";

import {
  generateAiOpenAiSummary,
  generateMonitoringSummary,
  postReportDraftAi,
} from "@/lib/api/aiMonitoring";
import type { AiReportDraftResponse } from "@/lib/types/aiMonitoring";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import {
  mediaUrl,
  useReportsApi,
  type ApiExportJob,
  type ApiReport,
} from "./ReportsApiContext";

/** Active schedule whose next_run_at is in the past — worker/beat may be down. */
function scheduleLooksStale(
  isActive: boolean,
  nextRunAt: string | null,
  graceMs = 120_000,
): boolean {
  if (!isActive || !nextRunAt) return false;
  const t = new Date(nextRunAt).getTime();
  if (Number.isNaN(t)) return false;
  return t < Date.now() - graceMs;
}

function formatDrfError(data: unknown, fallback: string): string {
  if (data == null || typeof data !== "object") return fallback;
  const o = data as Record<string, unknown>;
  if (typeof o.detail === "string") return o.detail;
  if (Array.isArray(o.detail)) {
    return o.detail.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join("; ");
  }
  const parts: string[] = [];
  for (const [k, v] of Object.entries(o)) {
    if (k === "detail") continue;
    if (Array.isArray(v)) parts.push(`${k}: ${v.map(String).join(", ")}`);
    else if (typeof v === "string" || typeof v === "number")
      parts.push(`${k}: ${String(v)}`);
  }
  return parts.length ? parts.join(" ") : fallback;
}

export function ReportsHubClient() {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const {
    live,
    exportBlockedReason,
    base,
    token,
    projects,
    projectId,
    setProjectId,
    reports,
    jobs,
    refreshLists,
  } = useReportsApi();

  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const range = useMemo(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      start: start.toISOString().slice(0, 10),
      end: end.toISOString().slice(0, 10),
    };
  }, []);
  const [sumStart, setSumStart] = useState(range.start);
  const [sumEnd, setSumEnd] = useState(range.end);
  const [lastAiSummary, setLastAiSummary] = useState<string | null>(null);
  const [lastOpenAiSummary, setLastOpenAiSummary] = useState<string | null>(null);
  const [reportAiDraft, setReportAiDraft] = useState<
    Pick<
      AiReportDraftResponse,
      | "executive_summary"
      | "notable_observations"
      | "alerts_and_deviations"
      | "operational_concerns"
      | "recommended_follow_up"
    > | null
  >(null);
  const [draftModel, setDraftModel] = useState<string | null>(null);
  const [usePremiumDraft, setUsePremiumDraft] = useState(false);
  const [reportType, setReportType] = useState("monitoring_summary");
  const [repDateFrom, setRepDateFrom] = useState(range.start);
  const [repDateTo, setRepDateTo] = useState(range.end);
  const [assetId, setAssetId] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [includeAiInPdf, setIncludeAiInPdf] = useState(false);
  const [assets, setAssets] = useState<{ id: number; name: string }[]>([]);
  const [devices, setDevices] = useState<{ id: number; serial_number: string }[]>(
    [],
  );
  const [scheduled, setScheduled] = useState<
    {
      id: number;
      project: number;
      report_type: string;
      frequency: string;
      is_active: boolean;
      next_run_at: string | null;
    }[]
  >([]);
  const [schedFreq, setSchedFreq] = useState("weekly");
  const [schedEmails, setSchedEmails] = useState("");
  const [scheduleBusyId, setScheduleBusyId] = useState<number | null>(null);

  const reloadScheduled = async () => {
    if (!live || !base || !token || !projectId) return;
    try {
      const sr = await fetch(`${base}/api/scheduled-reports/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!sr.ok) return;
      const sj = (await sr.json()) as {
        results?: {
          id: number;
          project: number;
          report_type: string;
          frequency: string;
          is_active: boolean;
          next_run_at: string | null;
        }[];
      };
      setScheduled(
        (sj.results ?? []).filter((x) => x.project === Number(projectId)),
      );
    } catch {
      // Network error — leave existing schedule list intact.
    }
  };

  useEffect(() => {
    if (!live || !base || !token || !projectId) {
      setAssets([]);
      setDevices([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const [ar, dr, sr] = await Promise.all([
          fetch(`${base}/api/assets/?project=${encodeURIComponent(projectId)}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/devices/?project=${encodeURIComponent(projectId)}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/scheduled-reports/`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
        ]);
        if (cancelled) return;
        if (ar.ok) {
          const j = (await ar.json()) as { results?: { id: number; name: string }[] };
          setAssets(j.results ?? []);
        }
        if (dr.ok) {
          const j = (await dr.json()) as {
            results?: { id: number; serial_number: string }[];
          };
          setDevices(j.results ?? []);
        }
        if (sr.ok) {
          const sj = (await sr.json()) as {
            results?: {
              id: number;
              project: number;
              report_type: string;
              frequency: string;
              is_active: boolean;
              next_run_at: string | null;
            }[];
          };
          setScheduled(
            (sj.results ?? []).filter((x) => x.project === Number(projectId)),
          );
        }
      } catch {
        // Network error — dropdowns will remain empty; user can refresh page.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [live, base, token, projectId]);

  async function requestReport() {
    if (!live || !projectId || !base || !token) return;
    if (repDateFrom > repDateTo) {
      setMsg("Date from must be on or before Date to.");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const parameters: Record<string, unknown> = {
        date_from: `${repDateFrom}T00:00:00Z`,
        date_to: `${repDateTo}T23:59:59Z`,
        include_ai_summary: includeAiInPdf,
      };
      if (assetId) parameters.asset_id = Number(assetId);
      if (deviceId) parameters.device_id = Number(deviceId);
      if (reportAiDraft) {
        parameters.ai_draft = {
          executive_summary: reportAiDraft.executive_summary,
          notable_observations: reportAiDraft.notable_observations,
          alerts_and_deviations: reportAiDraft.alerts_and_deviations,
          operational_concerns: reportAiDraft.operational_concerns,
          recommended_follow_up: reportAiDraft.recommended_follow_up,
        };
      }
      const res = await fetch(`${base}/api/reports/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          project: Number(projectId),
          report_type: reportType,
          note_body: note,
          parameters,
        }),
      });
      if (res.status === 202 || res.ok) {
        setMsg(
          "Report queued for generation. Refresh the list below in a few moments; the PDF will appear when processing completes.",
        );
        setNote("");
        await refreshLists();
      } else {
        const data = await res.json().catch(() => ({}));
        setMsg(formatDrfError(data, "Unable to queue the report. Verify permissions and try again."));
      }
    } catch {
      setMsg("Network error. Could not reach the API — check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function requestExport(export_type: "csv" | "xlsx") {
    if (!live || !projectId || !base || !token) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`${base}/api/export-jobs/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          export_type,
          project: Number(projectId),
        }),
      });
      if (res.ok) {
        setMsg(
          `${export_type.toUpperCase()} export submitted. This list updates automatically while the job runs.`,
        );
        await refreshLists();
      } else {
        const body = (await res.json().catch(() => ({}))) as { detail?: unknown };
        const detail =
          typeof body.detail === "string"
            ? body.detail
            : "Could not start export job.";
        setMsg(detail);
      }
    } catch {
      setMsg("Network error. Could not reach the API — check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function runAiSummary() {
    if (!live || !projectId || !base || !token) return;
    if (sumStart > sumEnd) {
      setMsg("Summary 'From' date must be on or before the 'To' date.");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const row = await generateMonitoringSummary(base, token, {
        project: Number(projectId),
        period_start: new Date(`${sumStart}T00:00:00`).toISOString(),
        period_end: new Date(`${sumEnd}T23:59:59`).toISOString(),
        summary_type: "date_range",
      });
      if (row) {
        setLastAiSummary(row.generated_text);
        setMsg(
          "Data-driven summary generated and saved. It is available to dashboards and multi-sheet exports.",
        );
      } else {
        setMsg("Summary could not be generated. Check the date range and project data.");
      }
    } catch {
      setMsg("Network error. Could not reach the summary service — check your connection.");
    } finally {
      setBusy(false);
    }
  }

  async function runOpenAiSummaryFromReports() {
    if (!live || !projectId || !base || !token) return;
    if (sumStart > sumEnd) {
      setMsg("Summary 'From' date must be on or before the 'To' date.");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await generateAiOpenAiSummary(base, token, {
        scope: "date_range",
        project_id: Number(projectId),
        start_date: sumStart,
        end_date: sumEnd,
        persist: role !== "viewer",
      });
      if (res.error || !res.summary) {
        setMsg(
          res.error ??
            "AI summary is unavailable (configuration or upstream error).",
        );
        return;
      }
      setLastOpenAiSummary(res.summary);
      setMsg(
        res.persisted
          ? "AI narrative summary generated and saved to the project record."
          : "AI narrative summary generated (not persisted — viewer role or policy).",
      );
    } catch {
      setMsg("Network error. Could not reach the AI summary service — check your connection.");
    } finally {
      setBusy(false);
    }
  }

  async function runReportNarrativeDraft() {
    if (!live || !projectId || !base || !token) return;
    if (role === "viewer") {
      setMsg("Narrative draft generation requires an engineer or owner account.");
      return;
    }
    if (repDateFrom > repDateTo) {
      setMsg("Date from must be on or before Date to.");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await postReportDraftAi(base, token, {
        project_id: Number(projectId),
        date_from: `${repDateFrom}T00:00:00Z`,
        date_to: `${repDateTo}T23:59:59Z`,
        asset_id: assetId ? Number(assetId) : null,
        device_id: deviceId ? Number(deviceId) : null,
        use_premium_model: usePremiumDraft,
      });
      if (res.error) {
        setMsg(res.error);
        setReportAiDraft(null);
        setDraftModel(null);
        return;
      }
      setReportAiDraft({
        executive_summary: res.executive_summary,
        notable_observations: res.notable_observations,
        alerts_and_deviations: res.alerts_and_deviations,
        operational_concerns: res.operational_concerns,
        recommended_follow_up: res.recommended_follow_up,
      });
      setDraftModel(res.model ?? null);
      setMsg(
        "Narrative draft is ready and will be embedded in the next PDF report you generate for this scope.",
      );
    } catch {
      setMsg("Network error. Could not reach the narrative draft service — check your connection.");
    } finally {
      setBusy(false);
    }
  }

  async function downloadReadingsCsv() {
    if (!live || !projectId || !base || !token) return;
    try {
      const res = await fetch(
        `${base}/api/readings/export/?project=${encodeURIComponent(projectId)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) {
        setMsg("Could not download readings CSV. Check permissions and try again.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `readings_${projectId}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setMsg("Network error. Could not download readings CSV — check your connection.");
    }
  }

  if (!live) {
    return (
      <div id="export-hub" className="scroll-mt-28">
        <div className="mt-6 tg-card px-4 py-3 text-sm text-foreground">
          {exportBlockedReason ? (
            <p>{exportBlockedReason}</p>
          ) : (
            <p className="text-muted">
              Reporting requires an authenticated session with engineer or owner
              privileges.{" "}
              <Link
                href="/sign-in"
                className="font-medium text-accent underline-offset-4 hover:text-foreground hover:underline"
              >
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div id="export-hub" className="scroll-mt-28">
      <div className="mt-10 space-y-10">
        {msg ? (
          <p className="tg-card px-4 py-3 text-sm text-muted">
            {msg}
          </p>
        ) : null}

        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Scope
          </h2>
          <p className="mt-1 text-sm text-muted">
            All reports, exports, and analyses below apply to the selected project.
          </p>
          <label className="mt-4 block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Project
          </label>
          <select
            className="mt-2 w-full max-w-md rounded-sm border border-border bg-background px-3 py-2.5 text-sm text-foreground"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </select>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={busy || !projectId}
              onClick={() => void downloadReadingsCsv()}
            >
              Download readings (CSV)
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy || !projectId}
              onClick={() => void requestExport("csv")}
            >
              Queue CSV export
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy || !projectId}
              onClick={() => void requestExport("xlsx")}
            >
              Queue Excel export
            </Button>
          </div>
        </section>

        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Formal report (PDF)
          </h2>
          <p className="mt-1 text-sm text-muted">
            Produces a structured PDF for the selected type and date range. Optional
            asset and device filters limit readings and alert sections. Generation runs
            asynchronously; the file appears in Recent reports when ready.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Report type
              </label>
              <select
                className="mt-2 w-full max-w-xl rounded-sm border border-border bg-background px-3 py-2.5 text-sm text-foreground"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                <option value="monitoring_summary">Monitoring summary</option>
                <option value="alert_history">Alert history</option>
                <option value="device_health_report">Device health report</option>
                <option value="data_export_summary">Data coverage summary</option>
                <option value="weekly_monitoring_summary">Weekly monitoring summary</option>
                <option value="monthly_monitoring_summary">Monthly monitoring summary</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Date from
              </label>
              <input
                type="date"
                className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={repDateFrom}
                onChange={(e) => setRepDateFrom(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Date to
              </label>
              <input
                type="date"
                className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={repDateTo}
                onChange={(e) => setRepDateTo(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Asset (optional)
              </label>
              <select
                className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
              >
                <option value="">All assets</option>
                {assets.map((a) => (
                  <option key={a.id} value={String(a.id)}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Device (optional)
              </label>
              <select
                className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
              >
                <option value="">All devices</option>
                {devices.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.serial_number}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={includeAiInPdf}
              onChange={(e) => setIncludeAiInPdf(e.target.checked)}
              className="rounded border-border"
            />
            Append the latest stored monitoring narrative to the PDF
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={busy || !projectId || role === "viewer"}
              onClick={() => void runReportNarrativeDraft()}
            >
              Generate narrative draft (AI)
            </Button>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={usePremiumDraft}
                onChange={(e) => setUsePremiumDraft(e.target.checked)}
                disabled={role === "viewer"}
                className="rounded border-border"
              />
              Use higher-tier model for draft
            </label>
            {reportAiDraft ? (
              <button
                type="button"
                className="text-xs font-medium text-muted hover:text-foreground"
                onClick={() => {
                  setReportAiDraft(null);
                  setDraftModel(null);
                  setMsg("Narrative draft cleared; the next PDF will omit AI-assisted sections.");
                }}
              >
                Clear draft
              </button>
            ) : null}
          </div>
          {reportAiDraft ? (
            <p className="mt-2 text-xs text-muted">
              Draft loaded{draftModel ? ` · model ${draftModel}` : ""}. Generate the PDF
              to embed this content.
            </p>
          ) : null}
          <label className="mt-4 block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Note (optional)
          </label>
          <textarea
            className="mt-2 w-full max-w-xl rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional context or instructions for recipients (appears under Engineer notes)…"
          />
          <Button
            type="button"
            className="mt-4"
            variant="primary"
            disabled={busy || !projectId}
            onClick={() => void requestReport()}
          >
            Queue PDF report
          </Button>
        </section>

        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Recurring schedules
          </h2>
          <p className="mt-1 text-sm text-muted">
            Automate report generation on a fixed cadence. Due schedules are processed by the
            background worker — ensure{" "}
            <span className="font-medium text-foreground">celery worker</span> and{" "}
            <span className="font-medium text-foreground">celery beat</span> are running in
            your deployment (see <code className="text-xs">docker-compose.yml</code>). Recipient
            addresses are retained for future notification workflows.
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Frequency
              </label>
              <select
                className="mt-2 rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={schedFreq}
                onChange={(e) => setSchedFreq(e.target.value)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div className="min-w-[200px] flex-1">
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Recipient emails (comma-separated)
              </label>
              <input
                type="text"
                className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={schedEmails}
                onChange={(e) => setSchedEmails(e.target.value)}
                placeholder="ops@example.com"
              />
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            disabled={busy || !projectId}
            onClick={async () => {
              if (!base || !token || !projectId) return;
              setBusy(true);
              try {
                const emails = schedEmails
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
                const res = await fetch(`${base}/api/scheduled-reports/`, {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    project: Number(projectId),
                    report_type: reportType,
                    frequency: schedFreq,
                    recipient_emails: emails,
                    filters: {
                      date_from: `${repDateFrom}T00:00:00Z`,
                      date_to: `${repDateTo}T23:59:59Z`,
                    },
                  }),
                });
                if (res.ok) {
                  setMsg("Recurring schedule created.");
                  await refreshLists();
                  await reloadScheduled();
                } else {
                  const data = await res.json().catch(() => ({}));
                  setMsg(
                    formatDrfError(
                      data,
                      "Schedule could not be created. Verify inputs and permissions.",
                    ),
                  );
                }
              } catch {
                setMsg("Network error. Could not create schedule — check your connection.");
              } finally {
                setBusy(false);
              }
            }}
          >
            Add schedule
          </Button>
          <ul className="mt-6 space-y-2">
            {scheduled.length === 0 ? (
              <li className="text-sm text-muted">
                No recurring schedules for this project.
              </li>
            ) : (
              scheduled.map((s) => (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <span className="min-w-0">
                    {s.report_type} · {s.frequency}
                    {s.next_run_at
                      ? ` · next ${new Date(s.next_run_at).toLocaleString()}`
                      : ""}
                    {scheduleLooksStale(s.is_active, s.next_run_at) ? (
                      <span className="mt-1 block text-xs text-amber-600/90 dark:text-amber-400/90">
                        Next run is overdue — check that celery worker and beat are running.
                      </span>
                    ) : null}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {s.is_active ? "Active" : "Paused"}
                    </span>
                    {role !== "viewer" ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 px-2 text-xs"
                          disabled={
                            busy || scheduleBusyId === s.id || !s.is_active
                          }
                          onClick={async () => {
                            if (!base || !token) return;
                            setScheduleBusyId(s.id);
                            setMsg(null);
                            try {
                              const res = await fetch(
                                `${base}/api/scheduled-reports/${s.id}/`,
                                {
                                  method: "PATCH",
                                  headers: {
                                    Authorization: `Bearer ${token}`,
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({ is_active: false }),
                                },
                              );
                              if (res.ok) {
                                setMsg("Schedule paused.");
                                await reloadScheduled();
                              } else {
                                const data = await res.json().catch(() => ({}));
                                setMsg(formatDrfError(data, "Could not pause schedule."));
                              }
                            } catch {
                              setMsg("Network error. Could not pause schedule.");
                            } finally {
                              setScheduleBusyId(null);
                            }
                          }}
                        >
                          Pause
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 px-2 text-xs"
                          disabled={
                            busy || scheduleBusyId === s.id || s.is_active
                          }
                          onClick={async () => {
                            if (!base || !token) return;
                            setScheduleBusyId(s.id);
                            setMsg(null);
                            try {
                              const res = await fetch(
                                `${base}/api/scheduled-reports/${s.id}/`,
                                {
                                  method: "PATCH",
                                  headers: {
                                    Authorization: `Bearer ${token}`,
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({ is_active: true }),
                                },
                              );
                              if (res.ok) {
                                setMsg("Schedule resumed.");
                                await reloadScheduled();
                              } else {
                                const data = await res.json().catch(() => ({}));
                                setMsg(formatDrfError(data, "Could not resume schedule."));
                              }
                            } catch {
                              setMsg("Network error. Could not resume schedule.");
                            } finally {
                              setScheduleBusyId(null);
                            }
                          }}
                        >
                          Resume
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="h-8 px-2 text-xs text-red-400/90 hover:text-red-300"
                          disabled={busy || scheduleBusyId === s.id}
                          onClick={async () => {
                            if (!confirm("Delete this recurring schedule?"))
                              return;
                            if (!base || !token) return;
                            setScheduleBusyId(s.id);
                            setMsg(null);
                            try {
                              const res = await fetch(
                                `${base}/api/scheduled-reports/${s.id}/`,
                                {
                                  method: "DELETE",
                                  headers: { Authorization: `Bearer ${token}` },
                                },
                              );
                              if (res.status === 204 || res.ok) {
                                setMsg("Schedule deleted.");
                                await reloadScheduled();
                              } else {
                                const data = await res.json().catch(() => ({}));
                                setMsg(formatDrfError(data, "Could not delete schedule."));
                              }
                            } catch {
                              setMsg("Network error. Could not delete schedule.");
                            } finally {
                              setScheduleBusyId(null);
                            }
                          }}
                        >
                          Delete
                        </Button>
                      </>
                    ) : null}
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Monitoring analysis
          </h2>
          <p className="mt-1 text-sm text-muted">
            Produce either a quantitative, template-based narrative or an AI-generated prose
            summary for the selected interval. Stored text supports dashboards, exports, and
            optional inclusion in PDF reports.
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                From
              </label>
              <input
                type="date"
                className="mt-2 rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={sumStart}
                onChange={(e) => setSumStart(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                To
              </label>
              <input
                type="date"
                className="mt-2 rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={sumEnd}
                onChange={(e) => setSumEnd(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={busy || !projectId}
              onClick={() => void runAiSummary()}
            >
              Generate data-driven summary
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy || !projectId}
              onClick={() => void runOpenAiSummaryFromReports()}
            >
              Generate AI narrative summary
            </Button>
          </div>
          {lastAiSummary ? (
            <div className="mt-4 rounded-sm border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Latest data-driven narrative
                </p>
                <button
                  type="button"
                  className="text-xs font-medium text-accent hover:underline"
                  onClick={() =>
                    void navigator.clipboard.writeText(lastAiSummary)
                  }
                >
                  Copy
                </button>
              </div>
              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-muted">
                {lastAiSummary}
              </pre>
            </div>
          ) : null}
          {lastOpenAiSummary ? (
            <div className="mt-4 rounded-sm border border-border bg-background p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Latest AI narrative
                </p>
                <button
                  type="button"
                  className="text-xs font-medium text-accent hover:underline"
                  onClick={() =>
                    void navigator.clipboard.writeText(lastOpenAiSummary)
                  }
                >
                  Copy
                </button>
              </div>
              <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-muted">
                {lastOpenAiSummary}
              </pre>
            </div>
          ) : null}
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Recent PDF reports
            </h2>
            <button
              type="button"
              className="text-sm font-medium text-accent hover:text-foreground"
              onClick={() => void refreshLists()}
            >
              Refresh
            </button>
          </div>
          <ul className="mt-4 space-y-2">
            {reports.length === 0 ? (
              <li className="text-sm text-muted">No PDF reports yet for this workspace.</li>
            ) : (
              reports.map((r: ApiReport) => {
                const href = base ? mediaUrl(base, r.file) : null;
                return (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 tg-card px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {r.report_type} · project {r.project}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleString()} · {r.status}
                        {r.error_message ? ` · ${r.error_message}` : ""}
                      </p>
                    </div>
                    {href && r.status === "ready" ? (
                      <a
                        href={href}
                        className="text-sm font-medium text-accent hover:text-foreground"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Download
                      </a>
                    ) : null}
                  </li>
                );
              })
            )}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-foreground">
            Export jobs (CSV / Excel)
          </h2>
          <ul className="mt-4 space-y-2">
            {jobs.length === 0 ? (
              <li className="text-sm text-muted">No export jobs in the current list.</li>
            ) : (
              jobs.map((j: ApiExportJob) => {
                const href = base ? mediaUrl(base, j.output_file) : null;
                return (
                  <li
                    key={j.id}
                    className="flex flex-wrap items-center justify-between gap-2 tg-card px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-foreground">
                        {j.export_type.toUpperCase()} · job {j.id}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(j.created_at).toLocaleString()} · {j.status}
                        {j.error_message ? ` · ${j.error_message}` : ""}
                      </p>
                    </div>
                    {href && j.status === "ready" ? (
                      <a
                        href={href}
                        className="text-sm font-medium text-accent hover:text-foreground"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Download
                      </a>
                    ) : null}
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
