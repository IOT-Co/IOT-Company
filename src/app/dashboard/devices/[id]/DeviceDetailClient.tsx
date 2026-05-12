"use client";

import { DeviceCommandPanel } from "@/components/dashboard/DeviceCommandPanel";
import { DeviceLiveSocket } from "@/components/dashboard/DeviceLiveSocket";
import { HealthBadge } from "@/components/dashboard/HealthBadge";
import { LiveSensorChart } from "@/components/dashboard/LiveSensorChart";
import { Button } from "@/components/ui/Button";
import type { ApiDeviceRow } from "@/lib/api/fleet";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import {
  inferChartKindFromMeasurementKey,
  resolveSeriesForDevice,
} from "@/lib/iot/resolveDevicePresentation";
import type { ReadingsRangePreset } from "@/lib/iot/readingsTimeRange";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type ApiProject = { id: number; name: string };

type ConnectionInstructions = {
  ingest_url?: string;
  sample_payload?: Record<string, unknown>;
  curl_example?: string;
  waiting_for_first_telemetry?: boolean;
  onboarding_state?: string;
};

export function DeviceDetailClient({ deviceId }: { deviceId: number }) {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;
  const canMutate = role !== "viewer";
  const live =
    status === "authenticated" && !!base && !!token;

  const [device, setDevice] = useState<ApiDeviceRow | null>(null);
  const [projectName, setProjectName] = useState<string>("");
  const [failed, setFailed] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [rotateErr, setRotateErr] = useState<string | null>(null);
  const [conn, setConn] = useState<ConnectionInstructions | null>(null);
  const [telemetryRange, setTelemetryRange] =
    useState<ReadingsRangePreset>("7d");
  const [latestPayload, setLatestPayload] = useState<unknown>(null);

  const chartReading = useMemo(() => {
    if (!latestPayload || typeof latestPayload !== "object") return undefined;
    const p = latestPayload as Record<string, unknown>;
    const measurements =
      (p.measurements as Record<string, number> | undefined) ??
      ((p.device_update as { data?: { measurements?: Record<string, number> } } | undefined)
        ?.data?.measurements);
    if (!measurements) return undefined;
    return {
      ts: typeof p.timestamp === "string" ? p.timestamp : new Date().toISOString(),
      measurements,
      battery: typeof p.battery === "number" ? p.battery : null,
      signal: typeof p.signal_strength === "number" ? p.signal_strength : null,
    };
  }, [latestPayload]);

  const load = useCallback(async () => {
    if (!base || !token) return;
    const [dr, pr] = await Promise.all([
      fetch(`${base}/api/devices/${deviceId}/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      fetch(`${base}/api/projects/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
    ]);
    if (!dr.ok) {
      setFailed(true);
      setDevice(null);
      return;
    }
    const d = (await dr.json()) as ApiDeviceRow;
    setDevice(d);
    setFailed(false);
    if (pr.ok) {
      const pj = (await pr.json()) as Paginated<ApiProject>;
      const p = (pj.results ?? []).find((x) => x.id === d.project);
      setProjectName(p?.name ?? `Project ${d.project}`);
    }
  }, [base, token, deviceId]);

  useEffect(() => {
    if (!live) return;
    load();
  }, [live, load]);

  useEffect(() => {
    if (!live || !base || !token) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(
        `${base}/api/devices/${deviceId}/connection-instructions/`,
        { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
      );
      if (!cancelled && res.ok) {
        setConn((await res.json()) as ConnectionInstructions);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [live, base, token, deviceId]);

  async function rotateKey() {
    if (!base || !token) return;
    setRotateErr(null);
    setNewKey(null);
    const res = await fetch(`${base}/api/devices/${deviceId}/rotate-key/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json().catch(() => ({}))) as { api_key?: string };
    if (!res.ok || !data.api_key) {
      setRotateErr("Could not rotate key.");
      return;
    }
    setNewKey(data.api_key);
  }

  const seriesList = useMemo(
    () => resolveSeriesForDevice(device ?? undefined),
    [device],
  );

  if (!live) {
    return (
      <p className="mt-6 text-sm text-muted">
        Sign in to your monitoring account to view device details.
      </p>
    );
  }

  if (failed || !device) {
    return (
      <p className="mt-6 text-sm text-muted">
        {failed
          ? "Device not found or not in your company."
          : "Loading device…"}
      </p>
    );
  }

  return (
    <div className="mt-8 space-y-8">
      {device.onboarding_state === "retired" ? (
        <section className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-200/90">
            Retired device
          </p>
          <p className="mt-2 text-sm text-muted">
            This device no longer accepts telemetry. Historical data and connection reference may
            still be visible for audit.
          </p>
        </section>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Serial
          </p>
          <p className="mt-1 font-display text-2xl font-semibold text-foreground">
            {device.serial_number}
          </p>
          <p className="mt-2 text-sm text-muted">
            Model: {device.model_name || "—"}
            {device.vendor ? (
              <>
                {" "}
                · Vendor: <span className="text-foreground">{device.vendor}</span>
              </>
            ) : null}
            {" · "}
            Connection:{" "}
            <span className="font-mono text-xs text-foreground">
              {device.connection_mode ?? "push"}
            </span>
            {" · "}
            Type: {device.device_type_slug} · Project:{" "}
            <Link
              href={`/dashboard/projects/${device.project}`}
              className="text-accent hover:text-foreground"
            >
              {projectName || device.project}
            </Link>
          </p>
          {device.display_name ? (
            <p className="mt-1 text-sm text-muted">
              Display name:{" "}
              <span className="text-foreground">{device.display_name}</span>
            </p>
          ) : null}
          <p className="mt-1 text-sm text-muted">
            Status: {device.status} · Battery:{" "}
            {device.battery != null ? `${device.battery}%` : "—"} · Signal:{" "}
            {device.signal_strength ?? "—"}
          </p>
        </div>
        <Button href="/dashboard/devices" variant="outline">
          Back to fleet
        </Button>
      </div>

      {device.onboarding_state &&
      device.onboarding_state !== "active" &&
      device.onboarding_state !== "retired" ? (
        <section className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-warning">
            Provisioning
          </p>
          <p className="mt-2 text-sm text-foreground">
            State:{" "}
            <span className="font-mono text-xs">
              {device.onboarding_state.replace(/_/g, " ")}
            </span>
          </p>
          {device.onboarding_state === "awaiting_first_data" ||
          device.onboarding_state === "credentials_issued" ? (
            <p className="mt-2 text-sm text-muted">
              Waiting for the first authenticated telemetry packet. Use the
              connection reference below.
            </p>
          ) : null}
        </section>
      ) : null}

      {conn && (conn.waiting_for_first_telemetry || conn.curl_example) ? (
        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Connection reference
          </h2>
          <p className="mt-2 text-sm text-muted">
            Endpoint{" "}
            <code className="text-xs text-foreground">{conn.ingest_url}</code>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Header{" "}
            <code className="text-foreground">X-Device-Key</code> — use the key
            issued at registration or after rotate.
          </p>
          {conn.sample_payload ? (
            <pre className="mt-4 max-h-48 overflow-auto rounded-sm border border-border bg-surface-active p-3 text-xs text-foreground">
              {JSON.stringify(conn.sample_payload, null, 2)}
            </pre>
          ) : null}
          {conn.curl_example ? (
            <pre className="mt-4 max-h-40 overflow-auto rounded-sm border border-border bg-surface-active p-3 text-xs text-foreground whitespace-pre-wrap">
              {conn.curl_example}
            </pre>
          ) : null}
        </section>
      ) : null}

      {device.connection_mode === "poll" &&
      device.polling_config &&
      typeof device.polling_config === "object" ? (
        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Polling
          </h2>
          <p className="mt-2 text-sm text-muted">
            Platform-initiated HTTP fetch. Interval and endpoint come from{" "}
            <code className="text-xs">polling_config</code> (set in Django admin).
          </p>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                Interval (seconds)
              </dt>
              <dd className="mt-1 font-mono text-foreground">
                {typeof device.polling_config.interval_seconds === "number"
                  ? device.polling_config.interval_seconds
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                Endpoint
              </dt>
              <dd className="mt-1 break-all font-mono text-xs text-foreground">
                {typeof device.polling_config.endpoint_url === "string"
                  ? device.polling_config.endpoint_url
                  : "—"}
              </dd>
            </div>
          </dl>
        </section>
      ) : null}

      {seriesList.length > 0 ? (
        <section className="tg-card p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Telemetry trends
            </h2>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Range
              </label>
              <select
                className="mt-2 block w-full min-w-[140px] rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={telemetryRange}
                onChange={(e) =>
                  setTelemetryRange(e.target.value as ReadingsRangePreset)
                }
              >
                <option value="24h">Last 24 hours</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            {seriesList.slice(0, 8).map((s) => (
              <div key={s.measurement_key}>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {s.title}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {s.measurement_key}
                  {s.y_axis_label ? ` · ${s.y_axis_label}` : ""}
                </p>
                <div className="mt-3 h-52">
                  <LiveSensorChart
                    kind={inferChartKindFromMeasurementKey(s.measurement_key)}
                    deviceId={deviceId}
                    height={208}
                    rangePreset={telemetryRange}
                    seriesDescriptor={{
                      measurement_key: s.measurement_key,
                      title: s.title,
                      y_axis_label: s.y_axis_label,
                      color_rgb: s.color_rgb,
                    }}
                    latestReading={chartReading}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {device.health ? (
        <section className="tg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Device health
            </p>
            <HealthBadge state={device.health.state} />
          </div>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {(device.health.reasons ?? []).map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-accent">·</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                Last seen
              </dt>
              <dd className="mt-1 text-foreground">
                {device.last_seen
                  ? new Date(device.last_seen).toLocaleString()
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                Battery
              </dt>
              <dd className="mt-1 text-foreground">
                {device.battery != null ? `${device.battery}%` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                Signal (dBm)
              </dt>
              <dd className="mt-1 text-foreground">
                {device.signal_strength ?? "—"}
              </dd>
            </div>
            {device.health.poll ? (
              <>
                <div className="sm:col-span-3">
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                    Poll status
                  </dt>
                  <dd className="mt-1 text-sm text-foreground">
                    Failures:{" "}
                    {device.health.poll.consecutive_failures ?? 0}
                    {device.health.poll.last_error ? (
                      <span className="mt-1 block text-muted">
                        {device.health.poll.last_error}
                      </span>
                    ) : null}
                    {device.health.poll.last_success_at ? (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        Last success:{" "}
                        {new Date(
                          device.health.poll.last_success_at,
                        ).toLocaleString()}
                      </span>
                    ) : null}
                  </dd>
                </div>
              </>
            ) : null}
          </dl>
        </section>
      ) : null}

      <DeviceLiveSocket deviceId={deviceId} onTelemetry={setLatestPayload} />

      {canMutate ? (
        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Device API key
          </h2>
          <p className="mt-2 text-sm text-muted">
            Rotate the ingest key for this serial. The previous key stops working
            immediately. Use{" "}
            <code className="text-xs">X-Device-Key</code> on{" "}
            <code className="text-xs">POST /api/iot/ingest/</code>.
          </p>
          {newKey ? (
            <div className="mt-4">
              <p className="text-xs font-semibold text-accent">
                New key (copy now)
              </p>
              <pre className="mt-2 max-h-32 overflow-auto rounded-sm border border-border bg-surface-active p-3 text-xs break-all">
                {newKey}
              </pre>
              <Button
                type="button"
                variant="outline"
                className="mt-3"
                onClick={() => navigator.clipboard.writeText(newKey)}
              >
                Copy
              </Button>
            </div>
          ) : null}
          {rotateErr ? (
            <p className="mt-3 text-sm text-danger">{rotateErr}</p>
          ) : null}
          <Button
            type="button"
            variant="primary"
            className="mt-4"
            onClick={rotateKey}
          >
            Rotate API key
          </Button>
        </section>
      ) : null}

      {canMutate && role !== "consultant" ? (
        <DeviceCommandPanel deviceId={deviceId} />
      ) : null}

      <section className="tg-card p-6">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Recent readings
        </h2>
        <p className="mt-2 text-sm text-muted">
          Open the{" "}
          <Link href="/dashboard/data" className="text-accent hover:text-foreground">
            Data explorer
          </Link>{" "}
          and select this project/device, or call{" "}
          <code className="text-xs">
            GET /api/devices/{deviceId}/readings/
          </code>
          .
        </p>
      </section>
    </div>
  );
}
