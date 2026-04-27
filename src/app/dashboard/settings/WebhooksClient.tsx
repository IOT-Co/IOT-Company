"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

type Webhook = {
  id: number;
  name: string;
  url: string;
  event_types: string[];
  is_active: boolean;
  created_at: string;
};

type WebhookDeliveryRow = {
  id: number;
  event_type: string;
  status_code: number | null;
  success: boolean;
  attempt: number;
  created_at: string;
};

const EVENT_OPTIONS = [
  { value: "alert.created", label: "Alert created" },
  { value: "alert.resolved", label: "Alert resolved" },
];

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

export function WebhooksClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const canMutate = session?.user?.role !== "viewer";

  const [hooks, setHooks] = useState<Webhook[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [eventTypes, setEventTypes] = useState<string[]>(["alert.created"]);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deliveryLogFor, setDeliveryLogFor] = useState<number | null>(null);
  const [deliveryRows, setDeliveryRows] = useState<WebhookDeliveryRow[] | null>(
    null,
  );
  const [deliveryError, setDeliveryError] = useState<string | null>(null);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${base}/api/webhooks/?page_size=200`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) { setFailed(true); setHooks(null); return; }
        const data = await res.json().catch(() => ({ results: [] }));
        setFailed(false);
        setHooks(data.results ?? data ?? []);
      } catch {
        if (!cancelled) { setFailed(true); setHooks(null); }
      }
    })();
    return () => { cancelled = true; };
  }, [live, base, token, nonce]);

  function toggleEvent(ev: string) {
    setEventTypes((prev) =>
      prev.includes(ev) ? prev.filter((e) => e !== ev) : [...prev, ev]
    );
  }

  async function createHook(e: FormEvent) {
    e.preventDefault();
    if (!base || !token) return;
    setFormError(null);
    setPending(true);
    try {
      const res = await fetch(`${base}/api/webhooks/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), url: url.trim(), secret: secret.trim(), event_types: eventTypes, is_active: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setFormError(formatApiError(data)); return; }
      setOpen(false);
      setName(""); setUrl(""); setSecret(""); setEventTypes(["alert.created"]);
      refetch();
    } catch {
      setFormError("Network error.");
    } finally {
      setPending(false);
    }
  }

  async function deleteHook(id: number) {
    if (!base || !token) return;
    if (!confirm("Delete this webhook?")) return;
    setDeleteError(null);
    try {
      const res = await fetch(`${base}/api/webhooks/${id}/`, {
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
      setDeleteError("Network error. Could not delete webhook.");
    }
  }

  async function loadDeliveries(id: number) {
    if (!base || !token) return;
    setDeliveryLogFor(id);
    setDeliveryRows(null);
    setDeliveryError(null);
    try {
      const res = await fetch(`${base}/api/webhooks/${id}/deliveries/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setDeliveryError(
          formatApiError(
            data && typeof data === "object" ? data : { detail: "Request failed." },
          ),
        );
        return;
      }
      setDeliveryRows(Array.isArray(data) ? (data as WebhookDeliveryRow[]) : []);
    } catch {
      setDeliveryError("Network error — could not load delivery logs.");
    }
  }

  if (!live) {
    return <p className="mt-6 text-sm text-muted">Sign in to manage outgoing webhooks.</p>;
  }

  return (
    <>
      {canMutate ? (
        <div className="mt-6 flex justify-end">
          <Button type="button" variant="primary" onClick={() => setOpen(true)}>
            Add webhook
          </Button>
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-sm border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-lg font-semibold text-foreground">Add webhook</h2>
            <form onSubmit={createHook} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm" placeholder="Slack alerts" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Endpoint URL</label>
                <input required type="url" value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm" placeholder="https://hooks.example.com/…" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Signing secret (optional)</label>
                <input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm" placeholder="Leave blank to skip signing" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Events</label>
                <div className="mt-1 space-y-1">
                  {EVENT_OPTIONS.map((ev) => (
                    <label key={ev.value} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={eventTypes.includes(ev.value)}
                        onChange={() => toggleEvent(ev.value)}
                      />
                      {ev.label}
                    </label>
                  ))}
                </div>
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
      {failed || hooks === null ? (
        <p className="mt-6 text-sm text-muted">{failed ? "Could not load webhooks." : "Loading…"}</p>
      ) : hooks.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No webhooks configured. Add one to receive real-time event pushes.</p>
      ) : (
        <>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          The API does not expose a synthetic &quot;test ping&quot; — deliveries appear when
          matching events fire (for example <span className="font-mono">alert.created</span>
          ). Use <span className="font-mono">GET /api/webhooks/&lt;id&gt;/deliveries/</span> or
          the per-row log below to verify HTTP status and timing.
        </p>
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">URL</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Events</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Active</th>
                {canMutate ? <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {hooks.map((h) => (
                <tr key={h.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium">{h.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted max-w-[200px] truncate">{h.url}</td>
                  <td className="px-4 py-3 text-xs text-muted">{(h.event_types ?? []).join(", ") || "All"}</td>
                  <td className="px-4 py-3">{h.is_active ? "Yes" : "No"}</td>
                  {canMutate ? (
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="text-xs font-medium text-accent hover:text-foreground"
                          onClick={() => void loadDeliveries(h.id)}
                        >
                          Delivery log
                        </button>
                        <button
                          type="button"
                          className="text-xs font-medium text-red-700 hover:text-red-600"
                          onClick={() => deleteHook(h.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {deliveryLogFor != null ? (
          <div className="mt-4 rounded-sm border border-border bg-surface-muted/40 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-foreground">
                Deliveries for webhook #{deliveryLogFor}
              </p>
              <button
                type="button"
                className="text-xs text-muted hover:text-foreground"
                onClick={() => {
                  setDeliveryLogFor(null);
                  setDeliveryRows(null);
                  setDeliveryError(null);
                }}
              >
                Close
              </button>
            </div>
            {deliveryError ? (
              <p className="mt-2 text-xs text-red-700">{deliveryError}</p>
            ) : deliveryRows === null ? (
              <p className="mt-2 text-xs text-muted">Loading…</p>
            ) : deliveryRows.length === 0 ? (
              <p className="mt-2 text-xs text-muted">
                No delivery attempts recorded yet for this endpoint.
              </p>
            ) : (
              <ul className="mt-3 max-h-48 space-y-1 overflow-y-auto font-mono text-[11px] text-muted-foreground">
                {deliveryRows.slice(0, 50).map((d) => (
                  <li key={d.id}>
                    {new Date(d.created_at).toLocaleString()} · {d.event_type} · HTTP{" "}
                    {d.status_code ?? "—"} · {d.success ? "ok" : "fail"} · attempt {d.attempt}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
        </>
      )}
    </>
  );
}
