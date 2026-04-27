"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

type Channel = {
  id: number;
  name: string;
  channel_type: "slack" | "msteams" | "email" | "sms";
  webhook_url: string;
  filters: { min_severity?: string; source_types?: string[] };
  is_active: boolean;
  created_at: string;
};

const CHANNEL_TYPE_LABELS: Record<string, string> = {
  slack: "Slack",
  msteams: "MS Teams",
  email: "Email",
  sms: "SMS",
};

const SEVERITY_OPTIONS = [
  { value: "info", label: "Info and above" },
  { value: "warning", label: "Warning and above" },
  { value: "critical", label: "Critical only" },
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

export function NotificationChannelsClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const canMutate = session?.user?.role !== "viewer";

  const [channels, setChannels] = useState<Channel[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [channelType, setChannelType] = useState<"slack" | "msteams" | "email" | "sms">("slack");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [minSeverity, setMinSeverity] = useState("warning");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch(`${base}/api/notification-channels/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) { setFailed(true); setChannels(null); return; }
        const data = await res.json().catch(() => ({ results: [] }));
        setFailed(false);
        setChannels(data.results ?? data ?? []);
      } catch {
        if (!cancelled) { setFailed(true); setChannels(null); }
      }
    })();
    return () => { cancelled = true; };
  }, [live, base, token, nonce]);

  function resetForm() {
    setName(""); setChannelType("slack"); setWebhookUrl(""); setMinSeverity("warning");
    setFormError(null);
  }

  async function createChannel(e: FormEvent) {
    e.preventDefault();
    if (!base || !token) return;
    const needsUrl = channelType === "slack" || channelType === "msteams";
    if (needsUrl && !webhookUrl.trim()) {
      setFormError("Webhook URL is required for Slack and MS Teams channels.");
      return;
    }
    setFormError(null);
    setPending(true);
    try {
      const res = await fetch(`${base}/api/notification-channels/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          channel_type: channelType,
          webhook_url: webhookUrl.trim(),
          filters: { min_severity: minSeverity },
          is_active: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setFormError(formatApiError(data)); return; }
      setOpen(false);
      resetForm();
      refetch();
    } catch {
      setFormError("Network error.");
    } finally {
      setPending(false);
    }
  }

  async function deleteChannel(id: number) {
    if (!base || !token) return;
    if (!confirm("Delete this notification channel?")) return;
    setDeleteError(null);
    try {
      const res = await fetch(`${base}/api/notification-channels/${id}/`, {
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
      setDeleteError("Network error. Could not delete channel.");
    }
  }

  if (!live) {
    return <p className="mt-6 text-sm text-muted">Sign in to manage notification channels.</p>;
  }

  return (
    <>
      {canMutate ? (
        <div className="mt-6 flex justify-end">
          <Button type="button" variant="primary" onClick={() => { resetForm(); setOpen(true); }}>
            Add channel
          </Button>
        </div>
      ) : null}

      {open ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-sm border border-border bg-background p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-lg font-semibold text-foreground">Add notification channel</h2>
            <form onSubmit={createChannel} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Name</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm" placeholder="Ops Slack channel" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Type</label>
                <select
                  value={channelType}
                  onChange={(e) => setChannelType(e.target.value as typeof channelType)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                >
                  <option value="slack">Slack</option>
                  <option value="msteams">MS Teams</option>
                  <option value="email">Email (company users)</option>
                  <option value="sms">SMS</option>
                </select>
              </div>
              {(channelType === "slack" || channelType === "msteams") ? (
                <div>
                  <label className="text-xs font-semibold uppercase text-muted-foreground">Incoming webhook URL</label>
                  <input
                    required
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                    placeholder={channelType === "slack" ? "https://hooks.slack.com/services/…" : "https://outlook.office.com/webhook/…"}
                  />
                </div>
              ) : null}
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Minimum severity</label>
                <select
                  value={minSeverity}
                  onChange={(e) => setMinSeverity(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                >
                  {SEVERITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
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
      {failed || channels === null ? (
        <p className="mt-6 text-sm text-muted">{failed ? "Could not load notification channels." : "Loading…"}</p>
      ) : channels.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          No notification channels configured. Add one to route alerts to Slack, MS Teams, or other endpoints.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Type</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Min severity</th>
                <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Active</th>
                {canMutate ? <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {channels.map((ch) => (
                <tr key={ch.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium">{ch.name}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-sm border border-border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {CHANNEL_TYPE_LABELS[ch.channel_type] ?? ch.channel_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted capitalize">
                    {ch.filters?.min_severity ?? "info"}
                  </td>
                  <td className="px-4 py-3 text-xs">{ch.is_active ? "Yes" : "No"}</td>
                  {canMutate ? (
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        className="text-xs font-medium text-red-700 hover:text-red-600"
                        onClick={() => void deleteChannel(ch.id)}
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
