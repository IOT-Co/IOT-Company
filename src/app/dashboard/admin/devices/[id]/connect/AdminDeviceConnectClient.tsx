"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type ReadingRow = {
  id: number;
  timestamp: string;
  measurements?: Record<string, unknown>;
  ingest_source?: string;
};

type TestResult =
  | { ok: true; id: number; alerts_created: number }
  | { ok: false; message: string };

async function copyText(label: string, text: string, setInfo: (s: string | null) => void) {
  try {
    await navigator.clipboard.writeText(text);
    setInfo(`Copied ${label}.`);
    setTimeout(() => setInfo(null), 2500);
  } catch {
    setInfo(`Could not copy ${label}.`);
    setTimeout(() => setInfo(null), 4000);
  }
}

export function AdminDeviceConnectClient() {
  const params = useParams();
  const id = Number(params.id);
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [logs, setLogs] = useState<unknown[]>([]);
  const [readings, setReadings] = useState<ReadingRow[]>([]);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [testPending, setTestPending] = useState(false);
  const [keyReveal, setKeyReveal] = useState<string | null>(null);
  const [keyPending, setKeyPending] = useState<"rotate" | "generate" | null>(null);
  const [copyInfo, setCopyInfo] = useState<string | null>(null);

  const loadReadings = useCallback(async () => {
    if (!base || !token || !Number.isFinite(id)) return;
    const q = new URLSearchParams({ device: String(id), page_size: "10" });
    const res = await fetch(`${base}/api/readings/?${q}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) {
      setReadings([]);
      return;
    }
    const body = (await res.json()) as Paginated<ReadingRow>;
    setReadings(body.results ?? []);
  }, [base, token, id]);

  useEffect(() => {
    if (status !== "authenticated" || !base || !token || !Number.isFinite(id)) return;
    let c = false;
    (async () => {
      const [c1, c2] = await Promise.all([
        fetch(`${base}/api/devices/${id}/connection-instructions/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${base}/api/devices/${id}/provisioning-history/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
      ]);
      if (c) return;
      if (c1.ok) setData((await c1.json()) as Record<string, unknown>);
      if (c2.ok) setLogs((await c2.json()) as unknown[]);
    })();
    return () => {
      c = true;
    };
  }, [status, base, token, id]);

  useEffect(() => {
    if (status !== "authenticated" || !base || !token || !Number.isFinite(id)) return;
    void loadReadings();
  }, [status, base, token, id, loadReadings]);

  async function sendTest() {
    if (!base || !token) return;
    setTestPending(true);
    setTestResult(null);
    try {
      const res = await fetch(`${base}/api/devices/${id}/send-test-telemetry/`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = (await res.json().catch(() => ({}))) as {
        id?: number;
        alerts_created?: number;
        detail?: unknown;
      };
      if (res.status === 201 && typeof body.id === "number") {
        setTestResult({
          ok: true,
          id: body.id,
          alerts_created: Number(body.alerts_created ?? 0),
        });
        await loadReadings();
      } else {
        const msg =
          typeof body.detail === "string"
            ? body.detail
            : JSON.stringify(body.detail ?? body);
        setTestResult({ ok: false, message: msg || `HTTP ${res.status}` });
      }
    } catch (e) {
      setTestResult({
        ok: false,
        message: e instanceof Error ? e.message : "Request failed",
      });
    } finally {
      setTestPending(false);
    }
  }

  async function doKeyAction(kind: "rotate" | "generate") {
    if (!base || !token) return;
    setKeyPending(kind);
    setKeyReveal(null);
    try {
      const path =
        kind === "rotate"
          ? `${base}/api/devices/${id}/rotate-key/`
          : `${base}/api/devices/${id}/generate-key/`;
      const res = await fetch(path, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = (await res.json().catch(() => ({}))) as { api_key?: string };
      if (res.ok && body.api_key) {
        setKeyReveal(body.api_key);
      } else {
        setTestResult({
          ok: false,
          message:
            typeof (body as { detail?: string }).detail === "string"
              ? (body as { detail: string }).detail
              : `Key action failed (${res.status})`,
        });
      }
    } finally {
      setKeyPending(null);
    }
  }

  const sampleJson =
    data?.sample_payload != null
      ? JSON.stringify(data.sample_payload, null, 2)
      : "";
  const curlStr = typeof data?.curl_example === "string" ? data.curl_example : "";

  if (!Number.isFinite(id)) {
    return <p className="text-sm text-muted">Invalid device.</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-foreground">Connection</h1>
        <div className="flex flex-wrap gap-2">
          <Button href={`/dashboard/devices/${id}`} variant="outline">
            Device detail
          </Button>
          <Button href="/dashboard/data" variant="outline">
            Data explorer
          </Button>
        </div>
      </div>

      {copyInfo ? (
        <p className="text-xs text-muted-foreground">{copyInfo}</p>
      ) : null}

      {data ? (
        <section className="tg-card space-y-4 p-6">
          <p className="text-sm text-muted">
            POST to{" "}
            <code className="text-xs text-foreground">{String(data.ingest_url ?? "")}</code>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="text-xs"
              onClick={() => void copyText("sample JSON", sampleJson, setCopyInfo)}
            >
              Copy sample JSON
            </Button>
            {curlStr ? (
              <Button
                type="button"
                variant="outline"
                className="text-xs"
                onClick={() => void copyText("curl command", curlStr, setCopyInfo)}
              >
                Copy curl
              </Button>
            ) : null}
          </div>
          <pre className="max-h-64 overflow-auto rounded-sm border border-border bg-surface-active p-3 text-xs">
            {sampleJson}
          </pre>
          {curlStr ? (
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-sm border border-border bg-surface-active p-3 text-xs">
              {curlStr}
            </pre>
          ) : null}
          <p className="text-xs text-muted-foreground">
            Replace <code className="text-foreground/80">&lt;YOUR_DEVICE_API_KEY&gt;</code> with
            the key from provisioning. Use <strong>Rotate key</strong> only if the previous key
            may be compromised.
          </p>
        </section>
      ) : (
        <p className="text-sm text-muted">Loading…</p>
      )}

      <section className="tg-card space-y-4 p-6">
        <h2 className="font-display text-lg font-semibold">Device API key</h2>
        <p className="text-xs text-muted">
          Shown once after rotate or generate. Store it securely for{" "}
          <code className="text-foreground/80">X-Device-Key</code>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={keyPending !== null}
            onClick={() => void doKeyAction("generate")}
          >
            {keyPending === "generate" ? "Working…" : "Generate key"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={keyPending !== null}
            onClick={() => void doKeyAction("rotate")}
          >
            {keyPending === "rotate" ? "Working…" : "Rotate key"}
          </Button>
        </div>
        {keyReveal ? (
          <div className="rounded-sm border border-amber-500/40 bg-amber-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-900/90">
              Save this key now
            </p>
            <pre className="mt-2 break-all font-mono text-sm text-foreground">{keyReveal}</pre>
            <Button
              type="button"
              variant="outline"
              className="mt-3 text-xs"
              onClick={() => void copyText("API key", keyReveal, setCopyInfo)}
            >
              Copy key
            </Button>
          </div>
        ) : null}
      </section>

      <section className="tg-card space-y-4 p-6">
        <h2 className="font-display text-lg font-semibold">Test ingest (staff)</h2>
        <p className="text-xs text-muted">
          Sends one sample payload through the same pipeline as{" "}
          <code className="text-foreground/80">POST /api/iot/ingest/</code> (source{" "}
          <code className="text-foreground/80">test_tool</code>).
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="primary"
            disabled={testPending}
            onClick={() => void sendTest()}
          >
            {testPending ? "Sending…" : "Send test telemetry"}
          </Button>
          <Button type="button" variant="outline" onClick={() => void loadReadings()}>
            Refresh readings
          </Button>
        </div>
        {testResult ? (
          testResult.ok ? (
            <p className="rounded-sm border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-sm text-foreground">
              Created reading <strong>#{testResult.id}</strong>, alerts created:{" "}
              <strong>{testResult.alerts_created}</strong>.
            </p>
          ) : (
            <p className="rounded-sm border border-red-500/35 bg-red-500/10 px-3 py-2 text-sm text-foreground">
              {testResult.message}
            </p>
          )
        ) : null}
      </section>

      <section className="tg-card space-y-3 p-6">
        <h2 className="font-display text-lg font-semibold">Recent readings</h2>
        {readings.length === 0 ? (
          <p className="text-sm text-muted">No readings yet for this device.</p>
        ) : (
          <div className="overflow-x-auto rounded-sm border border-border">
            <table className="w-full min-w-[480px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-surface-muted">
                  <th className="px-3 py-2 text-muted-foreground">ID</th>
                  <th className="px-3 py-2 text-muted-foreground">Time</th>
                  <th className="px-3 py-2 text-muted-foreground">Source</th>
                  <th className="px-3 py-2 text-muted-foreground">Measurements</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="px-3 py-2 font-mono text-foreground">{r.id}</td>
                    <td className="px-3 py-2 text-muted">
                      {new Date(r.timestamp).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-muted">{r.ingest_source ?? "—"}</td>
                    <td className="max-w-[280px] truncate px-3 py-2 font-mono text-muted">
                      {JSON.stringify(r.measurements ?? {})}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="tg-card space-y-3 p-6">
        <h2 className="font-display text-lg font-semibold">Provisioning log</h2>
        <ul className="space-y-2 text-xs text-muted">
          {(logs as { action?: string; created_at?: string }[]).map((l, i) => (
            <li key={i}>
              <span className="text-foreground">{l.action}</span> · {l.created_at}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/admin/devices" className="text-sm text-accent hover:underline">
          Registry
        </Link>
      </div>
    </div>
  );
}
