"use client";

import { useOverviewProgram } from "@/app/dashboard/OverviewProgramContext";
import { LiveSensorChart } from "@/components/dashboard/LiveSensorChart";
import { WidgetShell } from "@/components/dashboard/WidgetGrid";
import { DynamicSensorChart } from "@/components/dashboard/DynamicSensorChart";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type { ChartKind } from "@/lib/iot/deviceTypeConfig";
import {
  collectChartSlotSpecs,
  inferChartKindFromMeasurementKey,
  type ChartSlotSpec,
} from "@/lib/iot/resolveDevicePresentation";
import type { ApiDeviceWithPresentation } from "@/lib/types/devicePresentation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";

const overviewDemoKinds: ChartKind[] = ["pressure", "tilt", "strain", "crack"];

const OVERVIEW_CHART_SLOTS = 8;

function OverviewDemoChartCells() {
  return (
    <>
      {overviewDemoKinds.map((kind) => (
        <WidgetShell key={kind} title={kind.replace(/_/g, " ")} span={1}>
          <DynamicSensorChart kind={kind} height={140} />
        </WidgetShell>
      ))}
    </>
  );
}

type FetchedSpec = ChartSlotSpec;

function OverviewFetchedCharts({
  base,
  token,
}: {
  base: string;
  token: string;
}) {
  const { selectedProjectId, projects, ready: programReady, live } =
    useOverviewProgram();

  const [specs, setSpecs] = useState<FetchedSpec[] | null>(null);
  const [deviceCount, setDeviceCount] = useState(0);
  const [chartFetchError, setChartFetchError] = useState(false);
  const [chartFailureHint, setChartFailureHint] = useState<string | null>(null);
  const [chartRetryNonce, setChartRetryNonce] = useState(0);

  const retryCharts = useCallback(() => {
    setChartFetchError(false);
    setChartFailureHint(null);
    setChartRetryNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!live || !programReady) {
        return;
      }
      const projectId = selectedProjectId ?? projects[0]?.id ?? null;
      if (projectId == null) {
        if (!cancelled) {
          setSpecs([]);
          setDeviceCount(0);
          setChartFetchError(false);
          setChartFailureHint(null);
        }
        return;
      }

      if (!cancelled) {
        setChartFetchError(false);
        setChartFailureHint(null);
        setSpecs(null);
      }

      const dr = await fetch(`${base}/api/devices/?project=${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (cancelled) return;
      if (!dr.ok) {
        let hint = `devices HTTP ${dr.status}`;
        if (dr.status === 401) {
          hint +=
            " — sign out and sign in again so your JWT is refreshed.";
        } else if (dr.status === 502) {
          hint +=
            " — Next could not reach Django; start the API or set DJANGO_API_PROXY_TARGET.";
        }
        setChartFailureHint(hint);
        setChartFetchError(true);
        setSpecs([]);
        setDeviceCount(0);
        return;
      }
      const ddata = (await dr.json()) as Paginated<ApiDeviceWithPresentation>;
      const devices = ddata.results ?? [];
      setDeviceCount(devices.length);
      const slots = collectChartSlotSpecs(devices, OVERVIEW_CHART_SLOTS);
      setSpecs(slots);
      setChartFetchError(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    base,
    token,
    live,
    programReady,
    selectedProjectId,
    projects,
    chartRetryNonce,
  ]);

  const cells = useMemo(() => {
    if (chartFetchError) {
      return (
        <WidgetShell
          title="Live charts unavailable"
          subtitle="Could not load devices for this program"
          className="md:col-span-2 xl:col-span-3 2xl:col-span-4"
        >
          <p className="text-sm text-muted-foreground">
            Fix the connection or session, then retry. Sample demo charts are
            shown only when you are not signed in with a live API.
          </p>
          {chartFailureHint ? (
            <p className="mt-2 text-xs text-muted-foreground">{chartFailureHint}</p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={retryCharts}
          >
            Retry
          </Button>
        </WidgetShell>
      );
    }
    if (specs === null) {
      return overviewDemoKinds.map((kind) => (
        <WidgetShell key={kind} title={kind.replace(/_/g, " ")} span={1}>
          <div className="flex h-32 items-center justify-center rounded-sm bg-surface-muted text-xs text-muted-foreground">
            Loading…
          </div>
        </WidgetShell>
      ));
    }
    if (specs.length === 0) {
      const noDevices = deviceCount === 0;
      return (
        <WidgetShell
          title={noDevices ? "No devices in this program" : "No chart slots yet"}
          subtitle={
            noDevices
              ? "Add field devices to see live modules here"
              : "Devices are enrolled but no telemetry series map to overview slots"
          }
          className="md:col-span-2 xl:col-span-3 2xl:col-span-4"
        >
          <p className="text-sm text-muted-foreground">
            {noDevices
              ? "This program has no devices. Enroll hardware or pick another program in the header switcher."
              : "Overview shows up to eight series from device type presentation. You can still inspect raw readings and pick series in the data explorer."}
          </p>
          <Link
            href="/dashboard/data"
            className="mt-4 inline-block text-sm font-medium text-accent hover:text-foreground"
          >
            Open data explorer →
          </Link>
        </WidgetShell>
      );
    }
    return specs.map(({ deviceId, deviceSerial, series }, idx) => {
      const kind = inferChartKindFromMeasurementKey(series.measurement_key);
      const title = series.title || series.measurement_key;
      const subtitle = `${deviceSerial} · ${series.measurement_key}`;
      return (
        <WidgetShell
          key={`${deviceId}-${series.measurement_key}-${idx}`}
          title={title}
          subtitle={subtitle}
          span={1}
        >
          <LiveSensorChart
            kind={kind}
            deviceId={deviceId}
            height={185}
            showRangeSelector
            seriesDescriptor={{
              measurement_key: series.measurement_key,
              title: series.title,
              y_axis_label: series.y_axis_label,
              color_rgb: series.color_rgb,
            }}
          />
        </WidgetShell>
      );
    });
  }, [specs, chartFetchError, chartFailureHint, deviceCount, retryCharts]);

  return <>{cells}</>;
}

/** Chart cells for overview `WidgetGrid` — scoped to active program when Django + JWT available. */
export function OverviewLiveChartCells() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canFetch =
    status === "authenticated" && !!token && !!base && !!djangoApiBase();

  if (!canFetch || !base || !token) {
    return <OverviewDemoChartCells />;
  }

  return <OverviewFetchedCharts base={base} token={token} />;
}
