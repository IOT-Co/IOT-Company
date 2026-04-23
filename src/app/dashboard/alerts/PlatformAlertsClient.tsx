"use client";

import { FilterBar } from "@/components/dashboard/FilterBar";
import { DeviceTypeBadge } from "@/components/dashboard/DeviceTypeBadge";
import type {
  AlertComment,
  AlertSeverity,
  AlertWorkflowStatus,
  PlatformAlert,
} from "@/lib/iot/types";
import { liveProjectLabel } from "@/lib/iot/projectDisplay";
import { ALERT_SOURCE_LABELS } from "@/lib/iot/deviceTypeAIConfig";
import { WORKFLOW_STATUS_LABEL } from "@/lib/iot/alertConfig";
import { explainAlertAi } from "@/lib/api/aiMonitoring";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type TeamMember = { id: number; email: string; first_name: string; last_name: string; role: string; };

const severityOpts = [
  { id: "all", label: "All" },
  { id: "critical", label: "Critical" },
  { id: "warning", label: "Warning" },
  { id: "info", label: "Info" },
] as const;

const workflowOpts = [
  { id: "all", label: "All statuses" },
  { id: "new", label: "New" },
  { id: "acknowledged", label: "Acknowledged" },
  { id: "resolved", label: "Resolved" },
] as const;

const sourceOpts = [
  { id: "all", label: "All sources" },
  { id: "threshold", label: ALERT_SOURCE_LABELS.threshold },
  { id: "anomaly", label: ALERT_SOURCE_LABELS.anomaly },
  { id: "predictive", label: ALERT_SOURCE_LABELS.predictive },
  { id: "device_health", label: ALERT_SOURCE_LABELS.device_health },
] as const;

function projectLabel(id: string, map?: Record<string, string>) {
  if (map?.[id]) return map[id];
  return liveProjectLabel(id);
}

export function PlatformAlertsClient({
  alerts,
  projectNameById,
  canMutate,
  sourceTypeFilter,
  onSourceTypeChange,
  onAcknowledge,
  onResolve,
  djangoBase,
  djangoToken,
  teamMembers = [],
  onAssign,
}: {
  alerts: PlatformAlert[];
  projectNameById?: Record<string, string>;
  canMutate?: boolean;
  sourceTypeFilter?: string;
  onSourceTypeChange?: (v: string) => void;
  onAcknowledge?: (id: string) => void | Promise<void>;
  onResolve?: (id: string) => void | Promise<void>;
  djangoBase?: string | null;
  djangoToken?: string | null;
  teamMembers?: TeamMember[];
  onAssign?: (alertId: number, userId: number | null) => void | Promise<void>;
}) {
  const [severity, setSeverity] = useState<
    "all" | AlertSeverity
  >("all");
  const [workflow, setWorkflow] = useState<
    "all" | AlertWorkflowStatus
  >("all");
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState<string>("all");
  const [groupByDedupe, setGroupByDedupe] = useState(false);
  const [detail, setDetail] = useState<PlatformAlert | null>(null);
  const [explainBusy, setExplainBusy] = useState(false);
  const [explainText, setExplainText] = useState<string | null>(null);
  const [explainMeta, setExplainMeta] = useState<string | null>(null);
  const [explainErr, setExplainErr] = useState<string | null>(null);

  // Comment thread state
  const [comments, setComments] = useState<AlertComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentBody, setCommentBody] = useState("");
  const [commentPosting, setCommentPosting] = useState(false);
  const commentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!detail || !djangoBase || !djangoToken) {
      setComments([]);
      return;
    }
    setCommentsLoading(true);
    void fetch(`${djangoBase}/api/alerts/${detail.id}/comments/`, {
      headers: { Authorization: `Bearer ${djangoToken}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data: AlertComment[]) => setComments(data))
      .catch(() => setComments([]))
      .finally(() => setCommentsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch when alert id changes only
  }, [detail?.id, djangoBase, djangoToken]);

  async function postComment() {
    if (!detail || !djangoBase || !djangoToken || !commentBody.trim()) return;
    setCommentPosting(true);
    try {
      const r = await fetch(`${djangoBase}/api/alerts/${detail.id}/comments/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${djangoToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ body: commentBody.trim(), alert: Number(detail.id) }),
      });
      if (r.ok) {
        const newComment = (await r.json()) as AlertComment;
        setComments((prev) => [...prev, newComment]);
        setCommentBody("");
      }
    } catch {
      // Network error — comment not saved; user can retry.
    } finally {
      setCommentPosting(false);
    }
  }

  const projectOpts = useMemo(() => {
    if (!projectNameById) return [{ id: "all", label: "All projects" }];
    const rows = Object.entries(projectNameById).map(([id, name]) => ({
      id,
      label: name,
    }));
    return [{ id: "all", label: "All projects" }, ...rows];
  }, [projectNameById]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((a) => {
      if (severity !== "all" && a.severity !== severity) return false;
      if (workflow !== "all" && a.workflowStatus !== workflow) return false;
      if (projectFilter !== "all" && a.projectId !== projectFilter) return false;
      if (q && !a.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [alerts, severity, workflow, query, projectFilter]);

  const displayed = useMemo(() => {
    if (!groupByDedupe) return filtered;
    const seen = new Set<string>();
    const out: PlatformAlert[] = [];
    for (const a of filtered) {
      const k = a.dedupeKey?.trim() ? a.dedupeKey : `id:${a.id}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(a);
    }
    return out;
  }, [filtered, groupByDedupe]);

  const sevColor = (s: AlertSeverity) => {
    if (s === "critical") return "text-red-400/95";
    if (s === "warning") return "text-amber-300/95";
    return "text-sky-300/95";
  };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-md flex-1">
          <label
            htmlFor="alert-search"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
          >
            Search
          </label>
          <input
            id="alert-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title…"
            className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
          />
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Severity
          </p>
          <FilterBar
            className="mt-2"
            options={severityOpts}
            value={severity}
            onChange={setSeverity}
          />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Status
          </p>
          <FilterBar
            className="mt-2"
            options={workflowOpts}
            value={workflow}
            onChange={setWorkflow}
          />
        </div>
        {onSourceTypeChange ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Source
            </p>
            <FilterBar
              className="mt-2"
              options={sourceOpts}
              value={
                !sourceTypeFilter || sourceTypeFilter === ""
                  ? "all"
                  : (sourceTypeFilter as (typeof sourceOpts)[number]["id"])
              }
              onChange={(v) =>
                onSourceTypeChange(v === "all" ? "" : v)
              }
            />
          </div>
        ) : null}
        {projectNameById ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Project
            </p>
            <FilterBar
              className="mt-2"
              options={projectOpts}
              value={projectFilter}
              onChange={(v) => setProjectFilter(v)}
            />
          </div>
        ) : null}
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={groupByDedupe}
          onChange={(e) => setGroupByDedupe(e.target.checked)}
          className="rounded border-border"
        />
        Group similar alerts (deduplicated view)
      </label>

      <ul className="mt-8 space-y-3">
        {displayed.map((a) => (
          <li key={a.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setDetail(a);
                setExplainText(null);
                setExplainMeta(null);
                setExplainErr(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  setDetail(a);
                  setExplainText(null);
                  setExplainMeta(null);
                  setExplainErr(null);
                }
              }}
              className="tg-card w-full cursor-pointer p-4 text-left transition-colors hover:border-accent/30"
            >
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-bold uppercase ${sevColor(a.severity)}`}>
                {a.severityTier
                  ? `${a.severityTier} (${a.severity})`
                  : a.severity}
              </span>
              <span className="text-xs text-muted-foreground">
                {WORKFLOW_STATUS_LABEL[a.workflowStatus]}
              </span>
              {a.category ? <DeviceTypeBadge category={a.category} /> : null}
              {a.alertSource ? (
                <span className="rounded-sm border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {ALERT_SOURCE_LABELS[a.alertSource] ?? a.alertSource}
                </span>
              ) : null}
              {a.escalationLevel != null && a.escalationLevel > 0 ? (
                <span className="text-[10px] text-amber-300/90">
                  Escalation {a.escalationLevel}
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-sm font-medium text-foreground">{a.title}</p>
            {a.smartReasoning ? (
              <p className="mt-2 text-xs leading-relaxed text-muted">{a.smartReasoning}</p>
            ) : null}
            <p className="mt-2 text-xs text-muted-foreground">
              {projectLabel(a.projectId, projectNameById)}
              {a.deviceId ? ` · device ${a.deviceId}` : ""}
              {a.createdAtLabel ? ` · ${a.createdAtLabel}` : ""}
            </p>
            {canMutate ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {a.workflowStatus === "new" && onAcknowledge ? (
                  <button
                    type="button"
                    className="rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent/40"
                    onClick={(e) => { e.stopPropagation(); void onAcknowledge(a.id); }}
                  >
                    Acknowledge
                  </button>
                ) : null}
                {a.workflowStatus !== "resolved" && onResolve ? (
                  <button
                    type="button"
                    className="rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent/40"
                    onClick={(e) => { e.stopPropagation(); void onResolve(a.id); }}
                  >
                    Resolve
                  </button>
                ) : null}
                {onAssign ? (
                  <select
                    className="rounded-sm border border-border bg-background px-2 py-1.5 text-xs text-foreground"
                    defaultValue=""
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      e.stopPropagation();
                      const val = e.target.value;
                      void onAssign(Number(a.id), val === "" ? null : Number(val));
                    }}
                  >
                    <option value="">Unassigned</option>
                    {teamMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.first_name || m.last_name
                          ? `${m.first_name} ${m.last_name}`.trim()
                          : m.email}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>
            ) : null}
            </div>
          </li>
        ))}
      </ul>
      {displayed.length === 0 ? (
        <div className="mt-8 text-center text-sm text-muted">
          {alerts.length === 0 ? (
            <div className="mx-auto max-w-md space-y-3">
              <p>No alerts yet.</p>
              <p className="text-xs leading-relaxed">
                Open alerts appear when{" "}
                <Link href="/dashboard/thresholds" className="text-accent hover:underline">
                  threshold rules
                </Link>{" "}
                breach, or when monitoring creates health, anomaly, or predictive events. Register
                devices and send telemetry to populate the pipeline.
              </p>
              <p className="text-xs">
                <Link href="/dashboard/devices" className="text-accent hover:underline">
                  Device fleet
                </Link>
                {" · "}
                <Link href="/dashboard/thresholds" className="text-accent hover:underline">
                  Thresholds
                </Link>
              </p>
            </div>
          ) : (
            <p>No alerts match your filters.</p>
          )}
        </div>
      ) : null}

      <AnimatePresence>
        {detail ? (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black"
              aria-label="Close detail"
              onClick={() => setDetail(null)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border bg-panel shadow-panel"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Alert detail
                </p>
                <button
                  type="button"
                  className="text-sm text-muted hover:text-foreground"
                  onClick={() => setDetail(null)}
                >
                  Close
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-4 text-sm">
                <p className={`text-xs font-bold uppercase ${sevColor(detail.severity)}`}>
                  {detail.severityTier ?? detail.severity}
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold text-foreground">
                  {detail.title}
                </h2>
                {detail.message ? (
                  <p className="mt-3 leading-relaxed text-muted">{detail.message}</p>
                ) : null}
                {detail.smartReasoning ? (
                  <div className="mt-4 rounded-lg border border-border/80 bg-surface/40 p-3">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">
                      Explanation
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {detail.smartReasoning}
                    </p>
                  </div>
                ) : null}

                {djangoBase && djangoToken ? (
                  <div className="mt-4 rounded-lg border border-border/80 bg-surface/30 p-3">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">
                      AI explanation (OpenAI via API)
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Grounded in your telemetry and alert context. Not a replacement for engineering judgment.
                    </p>
                    <button
                      type="button"
                      disabled={explainBusy}
                      className="mt-3 rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent/40 disabled:opacity-50"
                      onClick={() => {
                        if (!djangoBase || !djangoToken) return;
                        setExplainBusy(true);
                        setExplainErr(null);
                        setExplainText(null);
                        setExplainMeta(null);
                        void (async () => {
                          const res = await explainAlertAi(
                            djangoBase,
                            djangoToken,
                            Number(detail.id),
                          );
                          setExplainBusy(false);
                          if (res.error) {
                            setExplainErr(res.error);
                            return;
                          }
                          setExplainText(res.explanation ?? "");
                          setExplainMeta(
                            [res.model ? `Model: ${res.model}` : null, res.cached ? "Cached" : null]
                              .filter(Boolean)
                              .join(" · ") || null,
                          );
                        })();
                      }}
                    >
                      {explainBusy ? "Generating…" : "Generate explanation"}
                    </button>
                    {explainErr ? (
                      <p className="mt-2 text-xs text-amber-300/90">{explainErr}</p>
                    ) : null}
                    {explainText ? (
                      <p className="mt-3 text-xs leading-relaxed text-muted">{explainText}</p>
                    ) : null}
                    {explainMeta ? (
                      <p className="mt-2 text-[10px] text-muted-foreground">{explainMeta}</p>
                    ) : null}
                  </div>
                ) : null}

                <dl className="mt-6 space-y-3 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Project</dt>
                    <dd className="mt-1 text-foreground">
                      {projectLabel(detail.projectId, projectNameById)}
                    </dd>
                  </div>
                  {detail.assetId ? (
                    <div>
                      <dt className="text-muted-foreground">Asset</dt>
                      <dd className="mt-1 text-foreground">{detail.assetId}</dd>
                    </div>
                  ) : null}
                  {detail.deviceId ? (
                    <div>
                      <dt className="text-muted-foreground">Device</dt>
                      <dd className="mt-1">
                        <Link
                          href={`/dashboard/devices/${detail.deviceId}`}
                          className="text-accent hover:text-foreground"
                        >
                          Open device {detail.deviceId}
                        </Link>
                      </dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-muted-foreground">Created</dt>
                    <dd className="mt-1 text-foreground">{detail.createdAtLabel}</dd>
                  </div>
                  {detail.dedupeKey ? (
                    <div>
                      <dt className="text-muted-foreground">Group key</dt>
                      <dd className="mt-1 break-all font-mono text-[10px] text-muted">
                        {detail.dedupeKey}
                      </dd>
                    </div>
                  ) : null}
                </dl>
                {canMutate ? (
                  <div className="mt-8 flex flex-wrap gap-2 border-t border-border pt-6">
                    {detail.workflowStatus === "new" && onAcknowledge ? (
                      <button
                        type="button"
                        className="rounded-sm border border-border bg-background px-3 py-2 text-xs font-medium"
                        onClick={() => {
                          void onAcknowledge(detail.id);
                          setDetail(null);
                        }}
                      >
                        Acknowledge
                      </button>
                    ) : null}
                    {detail.workflowStatus !== "resolved" && onResolve ? (
                      <button
                        type="button"
                        className="rounded-sm border border-accent/40 bg-accent/15 px-3 py-2 text-xs font-medium"
                        onClick={() => {
                          void onResolve(detail.id);
                          setDetail(null);
                        }}
                      >
                        Resolve
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {/* ── Comment thread ─────────────────────────────────── */}
                {djangoBase && djangoToken ? (
                  <div className="mt-8 border-t border-border pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Comments
                    </p>
                    {commentsLoading ? (
                      <p className="mt-3 text-xs text-muted">Loading…</p>
                    ) : comments.length === 0 ? (
                      <p className="mt-3 text-xs text-muted">No comments yet.</p>
                    ) : (
                      <ul className="mt-3 space-y-3">
                        {comments.map((c) => (
                          <li key={c.id} className="rounded-md border border-border/60 bg-surface/30 px-3 py-2.5">
                            <p className="text-[11px] font-medium text-foreground/80">
                              {c.author_email ?? "Unknown"}
                              <span className="ml-2 font-normal text-muted-foreground">
                                {new Date(c.created_at).toLocaleString()}
                              </span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted">{c.body}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                    {canMutate ? (
                      <div className="mt-4 space-y-2">
                        <textarea
                          ref={commentRef}
                          value={commentBody}
                          onChange={(e) => setCommentBody(e.target.value)}
                          placeholder="Add a comment…"
                          rows={3}
                          className="w-full rounded-sm border border-border bg-background px-3 py-2 text-xs text-foreground placeholder-muted-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
                        />
                        <button
                          type="button"
                          disabled={commentPosting || !commentBody.trim()}
                          onClick={() => void postComment()}
                          className="rounded-sm border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent/40 disabled:opacity-50"
                        >
                          {commentPosting ? "Posting…" : "Post comment"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
