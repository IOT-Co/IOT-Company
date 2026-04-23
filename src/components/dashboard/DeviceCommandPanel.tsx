"use client";

import { djangoApiBase } from "@/lib/api/django";
import type { DeviceCommand } from "@/lib/iot/types";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useRef, useState } from "react";

const PRESET_METHODS = [
  "restart",
  "ping",
  "get_status",
  "set_interval",
  "factory_reset",
  "custom",
] as const;

const STATUS_STYLES: Record<DeviceCommand["status"], string> = {
  pending: "bg-amber-500/15 text-amber-300",
  sent: "bg-blue-500/15 text-blue-300",
  acknowledged: "bg-blue-500/20 text-blue-200",
  completed: "bg-emerald-500/15 text-emerald-300",
  failed: "bg-red-500/15 text-red-300",
  timed_out: "bg-surface text-muted-foreground",
};

const ACTIVE_STATUSES: DeviceCommand["status"][] = ["pending", "sent", "acknowledged"];

function isActive(cmd: DeviceCommand) {
  return ACTIVE_STATUSES.includes(cmd.status);
}

export function DeviceCommandPanel({ deviceId }: { deviceId: number }) {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;
  const live = status === "authenticated" && !!base && !!token;
  const canSend = role !== "viewer" && role !== "consultant";

  const [commands, setCommands] = useState<DeviceCommand[]>([]);
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<string>("restart");
  const [customMethod, setCustomMethod] = useState("");
  const [paramsRaw, setParamsRaw] = useState("{}");
  const [paramsErr, setParamsErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchCommands = useCallback(async () => {
    if (!base || !token) return;
    const res = await fetch(
      `${base}/api/device-commands/?device=${deviceId}&ordering=-created_at&page_size=20`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
    if (!res.ok) return;
    const data = (await res.json()) as { results?: DeviceCommand[] } | DeviceCommand[];
    const rows = Array.isArray(data) ? data : (data.results ?? []);
    setCommands(rows);
  }, [base, token, deviceId]);

  // Initial load + scheduled polling while active commands exist
  useEffect(() => {
    if (!live) return;
    setLoading(true);
    void fetchCommands().finally(() => setLoading(false));
  }, [live, fetchCommands]);

  useEffect(() => {
    if (!live) return;
    const hasActive = commands.some(isActive);
    if (!hasActive) {
      if (pollRef.current) clearTimeout(pollRef.current);
      return;
    }
    pollRef.current = setTimeout(() => void fetchCommands(), 10_000);
    return () => {
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, [live, commands, fetchCommands]);

  async function sendCommand() {
    if (!base || !token) return;
    const resolvedMethod = method === "custom" ? customMethod.trim() : method;
    if (!resolvedMethod) {
      setSendErr("Method name is required.");
      return;
    }
    let params: Record<string, unknown> = {};
    try {
      params = JSON.parse(paramsRaw) as Record<string, unknown>;
    } catch {
      setParamsErr("Invalid JSON.");
      return;
    }
    setSendErr(null);
    setSending(true);
    try {
      const res = await fetch(`${base}/api/device-commands/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ device: deviceId, method: resolvedMethod, params }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { detail?: string };
        setSendErr(err.detail ?? "Failed to send command.");
        return;
      }
      setParamsRaw("{}");
      setCustomMethod("");
      await fetchCommands();
    } finally {
      setSending(false);
    }
  }

  if (!live) return null;

  return (
    <section className="tg-card p-6">
      <h2 className="font-display text-lg font-semibold text-foreground">
        Remote commands
      </h2>
      <p className="mt-2 text-sm text-muted">
        Issue named commands to this device. The device picks them up via HTTP
        polling (<code className="text-xs">GET /api/iot/commands/poll/</code>) or
        the WebSocket channel and posts results back.
      </p>

      {canSend ? (
        <div className="mt-6 space-y-3 rounded-lg border border-border bg-surface/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Send command
          </p>
          <div className="flex flex-wrap gap-3">
            <div className="min-w-[160px] flex-1">
              <label className="block text-xs text-muted-foreground">
                Method
              </label>
              <select
                aria-label="Command method"
                className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                {PRESET_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            {method === "custom" ? (
              <div className="min-w-[160px] flex-1">
                <label className="block text-xs text-muted-foreground">
                  Custom method name
                </label>
                <input
                  type="text"
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                  placeholder="e.g. calibrate"
                  value={customMethod}
                  onChange={(e) => setCustomMethod(e.target.value)}
                />
              </div>
            ) : null}
          </div>
          <div>
            <label className="block text-xs text-muted-foreground">
              Params (JSON)
            </label>
            <textarea
              rows={3}
              className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 font-mono text-xs text-foreground"
              value={paramsRaw}
              onChange={(e) => {
                setParamsRaw(e.target.value);
                setParamsErr(null);
              }}
            />
            {paramsErr ? (
              <p className="mt-1 text-xs text-red-400/90">{paramsErr}</p>
            ) : null}
          </div>
          {sendErr ? (
            <p className="text-xs text-red-400/90">{sendErr}</p>
          ) : null}
          <button
            type="button"
            disabled={sending}
            onClick={() => void sendCommand()}
            className="rounded-sm border border-accent/40 bg-accent/15 px-4 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-40"
          >
            {sending ? "Sending…" : "Send command"}
          </button>
        </div>
      ) : null}

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Command history
        </p>
        {loading ? (
          <p className="mt-3 text-sm text-muted">Loading…</p>
        ) : commands.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No commands sent yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Method</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 pr-4 font-medium">Issued by</th>
                  <th className="pb-2 font-medium">Sent at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {commands.map((cmd) => (
                  <tr key={cmd.id} className="text-sm">
                    <td className="py-2 pr-4 font-mono text-xs text-foreground">
                      {cmd.method}
                      {Object.keys(cmd.params ?? {}).length > 0 ? (
                        <span className="ml-2 text-muted-foreground">
                          {JSON.stringify(cmd.params)}
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[cmd.status]}`}
                      >
                        {cmd.status}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-muted">
                      {cmd.issued_by_email ?? "—"}
                    </td>
                    <td className="py-2 text-muted">
                      {cmd.sent_at
                        ? new Date(cmd.sent_at).toLocaleString()
                        : cmd.created_at
                          ? new Date(cmd.created_at).toLocaleString()
                          : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
