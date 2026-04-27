"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

type Policy = {
  id: number;
  device_type: number | null;
  device_type_name: string | null;
  retention_days: number;
  is_active: boolean;
  created_at: string;
};

type DeviceTypeSummary = { id: number; name: string; slug: string };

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

export function RetentionPolicyClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const isOwner = session?.user?.role === "owner";

  const [policies, setPolicies] = useState<Policy[] | null>(null);
  const [deviceTypes, setDeviceTypes] = useState<DeviceTypeSummary[]>([]);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  const [open, setOpen] = useState(false);
  const [selectedDt, setSelectedDt] = useState<string>("");
  const [retentionDays, setRetentionDays] = useState(365);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    void (async () => {
      try {
        const [polRes, dtRes] = await Promise.all([
          fetch(`${base}/api/retention-policies/`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
          fetch(`${base}/api/device-types/`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
        ]);
        if (cancelled) return;
        if (!polRes.ok) { setFailed(true); return; }
        const polData = await polRes.json().catch(() => ({ results: [] }));
        setPolicies(polData.results ?? polData ?? []);
        if (dtRes.ok) {
          const dtData = await dtRes.json().catch(() => ({ results: [] }));
          setDeviceTypes(dtData.results ?? dtData ?? []);
        }
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [live, base, token, nonce]);

  async function createPolicy(e: FormEvent) {
    e.preventDefault();
    if (!base || !token) return;
    if (retentionDays < 7 || retentionDays > 3650) {
      setFormError("Retention days must be between 7 and 3650.");
      return;
    }
    setFormError(null);
    setPending(true);
    try {
      const res = await fetch(`${base}/api/retention-policies/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          device_type: selectedDt ? Number(selectedDt) : null,
          retention_days: retentionDays,
          is_active: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setFormError(formatApiError(data)); return; }
      setOpen(false);
      setSelectedDt(""); setRetentionDays(365);
      refetch();
    } catch {
      setFormError("Network error.");
    } finally {
      setPending(false);
    }
  }

  async function deletePolicy(id: number) {
    if (!base || !token) return;
    if (!confirm("Delete this retention policy?")) return;
    setDeleteError(null);
    try {
      const res = await fetch(`${base}/api/retention-policies/${id}/`, {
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
      setDeleteError("Network error. Could not delete policy.");
    }
  }

  if (!live) {
    return <p className="mt-6 text-sm text-muted">Sign in to manage data retention policies.</p>;
  }

  return (
    <>
      {isOwner ? (
        <div className="mt-6 flex justify-end">
          <Button type="button" variant="primary" onClick={() => { setFormError(null); setOpen(true); }}>
            Add policy
          </Button>
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-sm border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-lg font-semibold text-foreground">Add retention policy</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Telemetry readings older than the configured limit will be permanently deleted daily at 02:00 UTC.
            </p>
            <form onSubmit={createPolicy} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Device type (optional)</label>
                <select
                  value={selectedDt}
                  onChange={(e) => setSelectedDt(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="">All device types (company-wide default)</option>
                  {deviceTypes.map((dt) => (
                    <option key={dt.id} value={dt.id}>{dt.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Retention (days) — min 7, max 3650
                </label>
                <input
                  required
                  type="number"
                  min={7}
                  max={3650}
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(Number(e.target.value))}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              {formError ? <p className="text-sm text-red-700">{formError}</p> : null}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" variant="primary" disabled={pending}>{pending ? "Saving…" : "Add"}</Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {deleteError ? <p className="mt-4 text-sm text-red-700">{deleteError}</p> : null}
      {failed || policies === null ? (
        <p className="mt-6 text-sm text-muted">{failed ? "Could not load retention policies." : "Loading…"}</p>
      ) : policies.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          No retention policies configured. Data is kept indefinitely until a policy is set.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Scope</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Retention (days)</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Active</th>
                {isOwner ? <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {policies.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium">
                    {p.device_type_name ?? <span className="text-muted-foreground italic">Company-wide default</span>}
                  </td>
                  <td className="px-4 py-3">{p.retention_days}</td>
                  <td className="px-4 py-3 text-xs">{p.is_active ? "Yes" : "No"}</td>
                  {isOwner ? (
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-xs font-medium text-red-700 hover:text-red-600"
                        onClick={() => void deletePolicy(p.id)}
                      >
                        Delete
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
