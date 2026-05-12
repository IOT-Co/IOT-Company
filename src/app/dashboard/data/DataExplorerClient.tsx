"use client";

import { EmptyState } from "@/components/dashboard/EmptyState";
import { LiveSensorChart } from "@/components/dashboard/LiveSensorChart";
import { Button } from "@/components/ui/Button";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import {
  slugToDeviceCategory,
  type ApiAssetRow,
  type ApiDeviceRow,
} from "@/lib/api/fleet";
import { getDeviceTypeConfig } from "@/lib/iot/deviceTypeConfig";
import type { ChartKind } from "@/lib/iot/deviceTypeConfig";
import {
  pickMeasurementValue,
  pickMeasurementValueForKey,
} from "@/lib/iot/measurementKeys";
import {
  inferChartKindFromMeasurementKey,
  primarySeriesForDevice,
  resolveSeriesForDevice,
} from "@/lib/iot/resolveDevicePresentation";
import {
  readingsPageSizeForPreset,
  readingsRangeToIso,
  type ReadingsRangePreset,
} from "@/lib/iot/readingsTimeRange";
import { Download, Table2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const PROJECT_ASSET_DEBOUNCE_MS = 350;

function escapeCsvCell(v: string): string {
  if (/[",\n\r]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

function buildReadingsCsv(
  rows: { iso: string; displayTime: string; value: string }[],
  measurementKey: string,
): string {
  const header = ["timestamp_iso", "timestamp_local", "measurement_key", "value"];
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        escapeCsvCell(r.iso),
        escapeCsvCell(r.displayTime),
        escapeCsvCell(measurementKey),
        escapeCsvCell(String(r.value)),
      ].join(","),
    ),
  ];
  return lines.join("\r\n");
}

type ApiProject = { id: number; name: string };

type ApiReading = {
  id: number;
  timestamp: string;
  measurements: Record<string, unknown>;
};

function ExplorerReadingsTable({
  deviceId,
  base,
  token,
  measurementKey,
  chartKind,
  rangePreset,
  onSnapshot,
}: {
  deviceId: number;
  base: string;
  token: string;
  measurementKey: string;
  chartKind: ChartKind;
  rangePreset: ReadingsRangePreset;
  onSnapshot?: (
    payload:
      | { status: "loading" }
      | { status: "ok"; csvRows: { iso: string; displayTime: string; value: string }[] }
      | { status: "error"; httpStatus: number },
  ) => void;
}) {
  const [readings, setReadings] = useState<ApiReading[] | null>(null);
  const [fetchError, setFetchError] = useState<{ status: number } | null>(null);
  const snapshotRef = useRef(onSnapshot);
  useEffect(() => {
    snapshotRef.current = onSnapshot;
  }, [onSnapshot]);

  useEffect(() => {
    let cancelled = false;
    setFetchError(null);
    snapshotRef.current?.({ status: "loading" });
    (async () => {
      try {
        const { dateFrom, dateTo } = readingsRangeToIso(rangePreset);
        const pageSize = readingsPageSizeForPreset(rangePreset);
        const q = new URLSearchParams({
          device: String(deviceId),
          page_size: String(pageSize),
          date_from: dateFrom,
          date_to: dateTo,
        });
        const res = await fetch(`${base}/api/readings/?${q}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) {
          setReadings([]);
          setFetchError({ status: res.status });
          snapshotRef.current?.({ status: "error", httpStatus: res.status });
          return;
        }
        const data = (await res.json()) as Paginated<ApiReading>;
        const list = [...(data.results ?? [])].reverse();
        setReadings(list);
        const csvRows = list.map((r) => {
          const m = (r.measurements ?? {}) as Record<string, unknown>;
          const v =
            pickMeasurementValueForKey(m, measurementKey) ??
            pickMeasurementValue(m, chartKind);
          const iso = r.timestamp;
          return {
            iso,
            displayTime: new Date(r.timestamp).toLocaleString(),
            value: v == null ? "—" : String(v),
          };
        });
        snapshotRef.current?.({ status: "ok", csvRows });
      } catch {
        if (!cancelled) {
          setReadings([]);
          setFetchError({ status: 0 });
          snapshotRef.current?.({ status: "error", httpStatus: 0 });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [deviceId, base, token, rangePreset, measurementKey, chartKind]);

  const rows = useMemo(() => {
    if (!readings?.length) return [];
    return readings.map((r) => {
      const m = (r.measurements ?? {}) as Record<string, unknown>;
      const v =
        pickMeasurementValueForKey(m, measurementKey) ??
        pickMeasurementValue(m, chartKind);
      return {
        t: new Date(r.timestamp).toLocaleString(),
        v: v ?? "—",
      };
    });
  }, [readings, chartKind, measurementKey]);

  if (readings === null) {
    return (
      <tbody>
        <tr>
          <td
            colSpan={2}
            className="px-4 py-8 text-center text-sm text-muted"
          >
            Loading readings…
          </td>
        </tr>
      </tbody>
    );
  }

  if (fetchError) {
    return (
      <tbody>
        <tr>
          <td colSpan={2} className="px-4 py-8 text-center text-sm">
            <p className="text-foreground">
              Could not load readings (HTTP {fetchError.status}). Check device access and
              your session — if you recently signed in, try refreshing the page.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              JWT must include access to this program. Use{" "}
              <span className="font-medium text-foreground">Sign out</span> and sign in again
              if the API returns 401.
            </p>
          </td>
        </tr>
      </tbody>
    );
  }

  if (rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={2} className="px-4 py-8 text-center text-sm text-muted">
            No readings in this range for the selected device and measurement. Try a longer
            window or confirm telemetry is ingesting.
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {rows.map((row, i) => (
        <tr key={i} className="border-b border-border last:border-0">
          <td className="px-4 py-2 font-mono text-xs text-muted-foreground">
            {row.t}
          </td>
          <td className="px-4 py-2 text-foreground">{row.v}</td>
        </tr>
      ))}
    </tbody>
  );
}

export function DataExplorerClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live =
    status === "authenticated" && !!base && !!token;

  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [assets, setAssets] = useState<ApiAssetRow[]>([]);
  const [devices, setDevices] = useState<ApiDeviceRow[]>([]);
  const [projectId, setProjectId] = useState<string>("");
  const [deviceId, setDeviceId] = useState<string>("");
  const [assetId, setAssetId] = useState<string>("");
  const [loadError, setLoadError] = useState(false);
  const [projectsHydrated, setProjectsHydrated] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [readingsRange, setReadingsRange] =
    useState<ReadingsRangePreset>("24h");
  const [debouncedProjectId, setDebouncedProjectId] = useState("");
  const skipProjectDebounceOnce = useRef(true);

  // Aggregation mode
  const [viewMode, setViewMode] = useState<"raw" | "aggregated">("raw");
  const [aggFunc, setAggFunc] = useState<"avg" | "min" | "max" | "sum" | "count">("avg");
  const [bucketSize, setBucketSize] = useState<"1h" | "6h" | "1d" | "1w">("1h");
  const [aggPoints, setAggPoints] = useState<{ ts: number; v: number }[]>([]);
  const [aggLoading, setAggLoading] = useState(false);
  const [fleetLoadError, setFleetLoadError] = useState(false);
  const [fleetFailureHint, setFleetFailureHint] = useState<string | null>(null);
  const [projectsFailureHint, setProjectsFailureHint] = useState<
    string | null
  >(null);
  const [tableExportRows, setTableExportRows] = useState<
    { iso: string; displayTime: string; value: string }[] | null
  >(null);
  const [exportBanner, setExportBanner] = useState<string | null>(null);
  const [fleetRetryNonce, setFleetRetryNonce] = useState(0);
  const [selectedMeasKey, setSelectedMeasKey] = useState<string>("");

  const refetchProjects = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!projectId) {
      setDebouncedProjectId("");
      return;
    }
    if (skipProjectDebounceOnce.current) {
      skipProjectDebounceOnce.current = false;
      setDebouncedProjectId(projectId);
      return;
    }
    const t = window.setTimeout(
      () => setDebouncedProjectId(projectId),
      PROJECT_ASSET_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(t);
  }, [projectId]);

  useEffect(() => {
    if (!live) {
      setProjectsHydrated(false);
      return;
    }
    let cancelled = false;
    setProjectsHydrated(false);
    setProjectsFailureHint(null);
    (async () => {
      try {
        const res = await fetch(`${base}/api/projects/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) {
          let hint = `projects HTTP ${res.status}`;
          if (res.status === 401) {
            hint +=
              " — sign out and sign in again so your JWT is refreshed.";
          } else if (res.status === 502) {
            hint +=
              " — Next could not reach Django; start the API or set DJANGO_API_PROXY_TARGET.";
          }
          setProjectsFailureHint(hint);
          setLoadError(true);
          setProjectsHydrated(true);
          return;
        }
        const data = (await res.json()) as Paginated<ApiProject>;
        const list = data.results ?? [];
        setProjects(list);
        setLoadError(false);
        setProjectsFailureHint(null);
        setProjectsHydrated(true);
        setProjectId((prev) => {
          if (prev && list.some((p) => String(p.id) === prev)) return prev;
          return list[0] ? String(list[0].id) : "";
        });
      } catch {
        if (!cancelled) {
          setProjectsFailureHint("Network error — could not load projects. Check your connection.");
          setLoadError(true);
          setProjectsHydrated(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [live, base, token, refreshNonce]);

  useEffect(() => {
    if (!live || !debouncedProjectId) {
      if (!debouncedProjectId) {
        setAssets([]);
        setDevices([]);
      }
      setFleetLoadError(false);
      setFleetFailureHint(null);
      return;
    }
    let cancelled = false;
    setFleetLoadError(false);
    setFleetFailureHint(null);
    (async () => {
      try {
        const [ar, dr] = await Promise.all([
          fetch(`${base}/api/assets/?project=${debouncedProjectId}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/devices/?project=${debouncedProjectId}`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
        ]);
        if (cancelled) return;
        if (!ar.ok || !dr.ok) {
          const parts: string[] = [];
          if (!ar.ok) parts.push(`assets HTTP ${ar.status}`);
          if (!dr.ok) parts.push(`devices HTTP ${dr.status}`);
          let hint = parts.join(" · ");
          if (ar.status === 401 || dr.status === 401) {
            hint +=
              " — sign out and sign in again so your JWT is refreshed.";
          } else if (ar.status === 502 || dr.status === 502) {
            hint +=
              " — Next could not reach Django; start the API or set DJANGO_API_PROXY_TARGET.";
          }
          setFleetFailureHint(hint);
          setFleetLoadError(true);
          setAssets([]);
          setDevices([]);
          setDeviceId("");
          setAssetId("");
          return;
        }
        const ajson = (await ar.json()) as Paginated<ApiAssetRow>;
        const djson = (await dr.json()) as Paginated<ApiDeviceRow>;
        setAssets(ajson.results ?? []);
        setDevices(djson.results ?? []);
        const devs = djson.results ?? [];
        if (devs.length) {
          setDeviceId(String(devs[0].id));
        } else {
          setDeviceId("");
        }
        const ast = ajson.results ?? [];
        if (ast.length) setAssetId(String(ast[0].id));
        else setAssetId("");
      } catch {
        if (!cancelled) {
          setFleetFailureHint("Network error — could not load assets and devices. Check your connection.");
          setFleetLoadError(true);
          setAssets([]);
          setDevices([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [live, base, token, debouncedProjectId, fleetRetryNonce]);

  const activeDeviceIdNum = Number(deviceId) || 0;

  const selectedApiDevice = devices.find((d) => String(d.id) === deviceId);
  const category =
    slugToDeviceCategory(selectedApiDevice?.device_type_slug ?? "") ??
    "data_logger";

  const chartKind: ChartKind =
    getDeviceTypeConfig(category).dashboardCharts[0] ?? "pressure";

  const allSeries = resolveSeriesForDevice(selectedApiDevice ?? undefined);
  const primarySeries = primarySeriesForDevice(
    selectedApiDevice ?? undefined,
    chartKind,
  );

  // Auto-select primary series when device changes; keep user selection otherwise
  useEffect(() => {
    setSelectedMeasKey(primarySeries?.measurement_key ?? "");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId]);

  const activeSeries =
    allSeries.find((s) => s.measurement_key === selectedMeasKey) ??
    primarySeries;
  const measurementKeyLive = activeSeries?.measurement_key ?? "";
  const chartKindResolved = inferChartKindFromMeasurementKey(
    measurementKeyLive || "value",
  );

  // Fetch aggregated data when viewMode=aggregated
  useEffect(() => {
    if (viewMode !== "aggregated" || !live || !base || !token || !activeDeviceIdNum || !measurementKeyLive) {
      setAggPoints([]);
      return;
    }
    let cancelled = false;
    setAggLoading(true);
    void (async () => {
      try {
        const { dateFrom, dateTo } = readingsRangeToIso(readingsRange);
        const q = new URLSearchParams({
          device: String(activeDeviceIdNum),
          measurement_key: measurementKeyLive,
          date_from: dateFrom,
          date_to: dateTo,
          bucket: bucketSize,
          agg: aggFunc,
        });
        const res = await fetch(`${base}/api/readings/aggregate/?${q}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (res.ok) {
          const data = (await res.json()) as { bucket_start: string; value: number | null }[];
          setAggPoints(
            data
              .filter((r) => r.bucket_start && r.value != null)
              .map((r) => ({ ts: new Date(r.bucket_start).getTime(), v: r.value as number }))
          );
        } else {
          setAggPoints([]);
        }
      } catch {
        if (!cancelled) setAggPoints([]);
      } finally {
        if (!cancelled) setAggLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [viewMode, live, base, token, activeDeviceIdNum, measurementKeyLive, readingsRange, bucketSize, aggFunc]);

  const handleTableSnapshot = useCallback(
    (
      payload:
        | { status: "loading" }
        | {
            status: "ok";
            csvRows: { iso: string; displayTime: string; value: string }[];
          }
        | { status: "error"; httpStatus: number },
    ) => {
      if (payload.status === "loading") {
        setTableExportRows(null);
        return;
      }
      if (payload.status === "ok") {
        setTableExportRows(payload.csvRows);
        return;
      }
      setTableExportRows(null);
    },
    [],
  );

  function downloadVisibleTableCsv() {
    if (!tableExportRows?.length) return;
    const key = measurementKeyLive || "value";
    const csv = buildReadingsCsv(tableExportRows, key);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const serial = selectedApiDevice?.serial_number ?? "device";
    a.download = `readings_${serial}_${readingsRange}_${deviceId}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportBanner(null);
  }

  async function downloadProjectCsv() {
    if (!live || !token || !base || !projectId) return;
    setExportBanner(null);
    try {
      const res = await fetch(
        `${base}/api/readings/export/?project=${encodeURIComponent(projectId)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!res.ok) {
        setExportBanner(
          `Project export failed (HTTP ${res.status}). Check API permissions and session.`,
        );
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `readings_project_${projectId}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setExportBanner("Network error. Could not download project CSV — check your connection.");
    }
  }

  if (!live) {
    return (
      <EmptyState
        icon={Table2}
        title="Data explorer needs a live API session"
        description="Sign in to your monitoring account to explore device and project telemetry data."
        primaryHref="/sign-in"
        primaryLabel="Sign in"
        secondaryHref="/dashboard/welcome"
        secondaryLabel="Setup guide"
      />
    );
  }

  if (!projectsHydrated) {
    return (
      <div className="tg-card px-6 py-12 text-center text-sm text-muted">
        Loading projects…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="tg-card px-6 py-10 text-center">
        <p className="text-sm text-foreground">
          Could not load projects. Check the API and your session.
        </p>
        {projectsFailureHint ? (
          <p className="mt-3 text-left text-xs leading-relaxed text-muted-foreground">
            {projectsFailureHint}
          </p>
        ) : null}
        <Button
          type="button"
          variant="primary"
          className="mt-4"
          onClick={() => {
            setLoadError(false);
            setProjectsFailureHint(null);
            refetchProjects();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={Table2}
        title="No programs to explore"
        description="Create a project first, then attach devices so readings and charts can load here."
        primaryHref="/dashboard/projects"
        primaryLabel="Programs"
        secondaryHref="/dashboard/welcome"
        secondaryLabel="Setup guide"
      />
    );
  }

  return (
    <div className="space-y-8">
      {fleetLoadError ? (
        <div className="tg-card border-destructive/30 bg-destructive/[0.04] px-4 py-3 text-sm">
          <p className="font-medium text-foreground">
            Could not load assets or devices for this program.
          </p>
          {fleetFailureHint ? (
            <p className="mt-2 text-xs text-muted-foreground">{fleetFailureHint}</p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="mt-3 text-xs"
            onClick={() => {
              setFleetLoadError(false);
              setFleetFailureHint(null);
              setFleetRetryNonce((n) => n + 1);
            }}
          >
            Retry fleet data
          </Button>
        </div>
      ) : null}
      {exportBanner ? (
        <p className="text-sm text-destructive" role="status">
          {exportBanner}
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Project
          </label>
          <select
            className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm text-foreground"
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setDeviceId("");
            }}
          >
            {projects.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Asset
          </label>
          <select
            className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm text-foreground"
            value={assetId}
            onChange={(e) => setAssetId(e.target.value)}
          >
            {assets.map((a) => (
              <option key={a.id} value={String(a.id)}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Device
          </label>
          <select
            className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm text-foreground"
            value={deviceId}
            onChange={(e) => setDeviceId(e.target.value)}
          >
            {devices.map((d) => (
              <option key={d.id} value={String(d.id)}>
                {d.serial_number}
              </option>
            ))}
          </select>
        </div>
        {allSeries.length > 1 ? (
          <div>
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Measurement
            </label>
            <select
              title="Measurement"
              className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm text-foreground"
              value={selectedMeasKey}
              onChange={(e) => setSelectedMeasKey(e.target.value)}
            >
              {allSeries.map((s) => (
                <option key={s.measurement_key} value={s.measurement_key}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Range
          </label>
          <select
            className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2.5 text-sm text-foreground"
            value={readingsRange}
            onChange={(e) =>
              setReadingsRange(e.target.value as ReadingsRangePreset)
            }
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
      </div>

      {/* Aggregation controls */}
      <div className="flex flex-wrap items-center gap-4 rounded-sm border border-border/60 bg-surface/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            View
          </label>
          <select
            className="rounded-sm border border-border bg-background px-2 py-1.5 text-xs text-foreground"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as "raw" | "aggregated")}
          >
            <option value="raw">Raw readings</option>
            <option value="aggregated">Aggregated</option>
          </select>
        </div>
        {viewMode === "aggregated" ? (
          <>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Function
              </label>
              <select
                aria-label="Aggregation function"
                className="rounded-sm border border-border bg-background px-2 py-1.5 text-xs text-foreground"
                value={aggFunc}
                onChange={(e) => setAggFunc(e.target.value as typeof aggFunc)}
              >
                <option value="avg">Average</option>
                <option value="min">Min</option>
                <option value="max">Max</option>
                <option value="sum">Sum</option>
                <option value="count">Count</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                Bucket
              </label>
              <select
                aria-label="Bucket size"
                className="rounded-sm border border-border bg-background px-2 py-1.5 text-xs text-foreground"
                value={bucketSize}
                onChange={(e) => setBucketSize(e.target.value as typeof bucketSize)}
              >
                <option value="1h">1 hour</option>
                <option value="6h">6 hours</option>
                <option value="1d">1 day</option>
                <option value="1w">1 week</option>
              </select>
            </div>
            {aggLoading ? (
              <span className="text-xs text-muted">Computing…</span>
            ) : null}
          </>
        ) : null}
      </div>

      <div className="tg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Chart
        </p>
        <p className="mt-1 text-sm text-muted">
          {selectedApiDevice
            ? `${selectedApiDevice.serial_number} · ${activeSeries?.title ?? chartKind}`
            : "Select a device"}
        </p>
        <div className="mt-4 h-64">
          {activeDeviceIdNum ? (
            <LiveSensorChart
              kind={chartKindResolved}
              deviceId={activeDeviceIdNum}
              height={256}
              rangePreset={readingsRange}
              seriesDescriptor={
                activeSeries
                  ? {
                      measurement_key: activeSeries.measurement_key,
                      title: activeSeries.title,
                      y_axis_label: activeSeries.y_axis_label,
                      color_rgb: activeSeries.color_rgb,
                    }
                  : undefined
              }
              externalPoints={viewMode === "aggregated" ? aggPoints : undefined}
            />
          ) : (
            <div className="flex h-full items-center justify-center rounded-sm border border-dashed border-border/80 bg-surface/30 text-sm text-muted">
              Choose a project with devices to plot live readings.
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Readings
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            type="button"
            disabled={!tableExportRows?.length}
            onClick={() => downloadVisibleTableCsv()}
            aria-label="Export CSV for the visible readings table (device, range, primary series)"
          >
            <Download className="mr-1.5 inline size-4 opacity-70" aria-hidden />
            Export table CSV
          </Button>
          {projectId ? (
            <Button
              variant="outline"
              type="button"
              onClick={() => void downloadProjectCsv()}
            >
              Export project CSV
            </Button>
          ) : null}
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[360px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Time
              </th>
              <th className="px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Value
              </th>
            </tr>
          </thead>
          {activeDeviceIdNum && base && token ? (
            <ExplorerReadingsTable
              key={`${deviceId}-${readingsRange}`}
              deviceId={activeDeviceIdNum}
              base={base}
              token={token}
              measurementKey={measurementKeyLive || "pressure"}
              chartKind={chartKindResolved}
              rangePreset={readingsRange}
              onSnapshot={handleTableSnapshot}
            />
          ) : (
            <tbody>
              <tr>
                <td
                  colSpan={2}
                  className="px-4 py-8 text-center text-sm text-muted"
                >
                  Select a device to load readings for this range.
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}
