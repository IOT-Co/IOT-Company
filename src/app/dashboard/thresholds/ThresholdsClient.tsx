"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

type ThresholdRow = {
  id: number;
  measurement_key: string;
  operator: string;
  threshold_value: number;
  severity: string;
  is_active: boolean;
  dedupe_window_seconds: number;
  project: number | null;
  device: number | null;
  device_type: number | null;
};

function formatApiError(data: unknown): string {
  if (data == null || typeof data !== "object") return "Request failed.";
  const o = data as Record<string, unknown>;
  if (typeof o.detail === "string") return o.detail;
  const parts: string[] = [];
  for (const [k, v] of Object.entries(o)) {
    if (Array.isArray(v)) parts.push(`${k}: ${v.map(String).join(", ")}`);
    else if (typeof v === "string") parts.push(`${k}: ${v}`);
  }
  return parts.length ? parts.join(" ") : "Request failed.";
}

export function ThresholdsClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canMutate = session?.user?.role !== "viewer";
  const live =
    status === "authenticated" && !!base && !!token;

  const [rows, setRows] = useState<ThresholdRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [measurementKey, setMeasurementKey] = useState("pressure_kpa");
  const [operator, setOperator] = useState("gt");
  const [thresholdValue, setThresholdValue] = useState("100");
  const [severity, setSeverity] = useState("warning");
  const [projectId, setProjectId] = useState("");
  const [dedupeWindow, setDedupeWindow] = useState("900");

  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${base}/api/thresholds/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) {
          setFailed(true);
          setRows(null);
          return;
        }
        const data = (await res.json()) as Paginated<ThresholdRow>;
        setFailed(false);
        setRows(data.results ?? []);
      } catch {
        if (!cancelled) { setFailed(true); setRows(null); }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [live, base, token, nonce]);

  async function createRule(e: FormEvent) {
    e.preventDefault();
    if (!base || !token) return;
    setFormError(null);
    setPending(true);
    const body: Record<string, unknown> = {
      measurement_key: measurementKey.trim(),
      operator,
      threshold_value: Number(thresholdValue),
      severity,
      is_active: true,
      dedupe_window_seconds: Number(dedupeWindow),
    };
    const pid = projectId.trim();
    if (pid) body.project = Number(pid);
    try {
      const res = await fetch(`${base}/api/thresholds/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(formatApiError(data));
        setPending(false);
        return;
      }
      setOpen(false);
      refetch();
    } catch {
      setFormError("Network error.");
    } finally {
      setPending(false);
    }
  }

  async function removeRule(id: number) {
    if (!base || !token) return;
    if (!confirm("Delete this threshold rule?")) return;
    setDeleteError(null);
    try {
      const res = await fetch(`${base}/api/thresholds/${id}/`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDeleteError(formatApiError(data));
        return;
      }
      refetch();
    } catch {
      setDeleteError("Network error. Could not delete rule.");
    }
  }

  if (!live) {
    return (
      <p className="mt-10 text-sm text-muted">
        Sign in with Django JWT to manage threshold rules. Rules drive alert
        generation during telemetry ingest.
      </p>
    );
  }

  if (failed || rows === null) {
    return (
      <p className="mt-10 text-sm text-muted">
        {failed
          ? "Could not load thresholds from the API."
          : "Loading threshold rules…"}
      </p>
    );
  }

  return (
    <>
      {canMutate ? (
        <div className="mt-8 flex justify-end">
          <Button type="button" variant="primary" onClick={() => setOpen(true)}>
            New rule
          </Button>
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Close"
            onClick={() => setOpen(false)}
          />
          <div
            className="relative z-10 w-full max-w-md rounded-sm border border-border bg-background p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-lg font-semibold text-foreground">
              New threshold rule
            </h2>
            <form onSubmit={createRule} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Measurement key
                </label>
                <input
                  required
                  value={measurementKey}
                  onChange={(e) => setMeasurementKey(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Operator
                </label>
                <select
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="gt">&gt;</option>
                  <option value="gte">&gt;=</option>
                  <option value="lt">&lt;</option>
                  <option value="lte">&lt;=</option>
                  <option value="eq">==</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Threshold value
                </label>
                <input
                  required
                  type="number"
                  step="any"
                  value={thresholdValue}
                  onChange={(e) => setThresholdValue(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Severity
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Project ID (optional)
                </label>
                <input
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  placeholder="Scope to one program"
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Dedupe window (seconds)
                </label>
                <input
                  type="number"
                  min="0"
                  step="60"
                  value={dedupeWindow}
                  onChange={(e) => setDedupeWindow(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                />
                <p className="mt-1 text-xs text-muted">Suppress duplicate alerts within this window (default 900 = 15 min).</p>
              </div>
              {formError ? (
                <p className="text-sm text-red-700">{formError}</p>
              ) : null}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={pending}>
                  {pending ? "Saving…" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deleteError ? <p className="mt-4 text-sm text-red-700">{deleteError}</p> : null}
      <div className="mt-10 overflow-x-auto rounded-sm border border-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                Key
              </th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                Op
              </th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                Value
              </th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                Severity
              </th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                Scope
              </th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                Active
              </th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                Dedupe
              </th>
              {canMutate ? (
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
                  Actions
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={canMutate ? 8 : 7}
                  className="px-4 py-8 text-center text-sm text-muted"
                >
                  <p className="text-foreground">
                    No threshold rules yet. Rules evaluated during ingest create alerts when
                    readings cross your limits.
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    Pair with{" "}
                    <Link
                      href="/dashboard/reports#export-hub"
                      className="font-medium text-accent hover:text-foreground"
                    >
                      scheduled reports
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/dashboard/settings#outgoing-webhooks"
                      className="font-medium text-accent hover:text-foreground"
                    >
                      outgoing webhooks
                    </Link>{" "}
                    for a full automation path (alerts → webhooks → recurring PDFs).
                  </p>
                  {canMutate ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Use <span className="font-medium text-foreground">New rule</span> above to add one.
                    </p>
                  ) : null}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{r.measurement_key}</td>
                  <td className="px-4 py-3">{r.operator}</td>
                  <td className="px-4 py-3">{r.threshold_value}</td>
                  <td className="px-4 py-3">{r.severity}</td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {r.project != null
                      ? `Project ${r.project}`
                      : r.device != null
                        ? `Device ${r.device}`
                        : "Company-wide"}
                  </td>
                  <td className="px-4 py-3">{r.is_active ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-xs text-muted">{r.dedupe_window_seconds}s</td>
                  {canMutate ? (
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-xs font-medium text-red-700 hover:text-red-600"
                        onClick={() => removeRule(r.id)}
                      >
                        Delete
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
