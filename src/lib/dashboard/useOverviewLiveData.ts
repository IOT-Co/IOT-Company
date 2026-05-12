"use client";

import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type { PlatformAlert } from "@/lib/iot/types";
import type { ActivityItem as DemoActivity } from "@/components/dashboard/ActivityFeed";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

type ApiProject = { id: number; name: string };
type ApiDevice = {
  id: number;
  status: string;
  battery: number | null;
  signal_strength: number | null;
};
type ApiAlert = {
  id: number;
  severity: string;
  title: string;
  status: string;
  created_at: string;
};

export type OverviewKpis = {
  activeProjects: number;
  onlineDevices: number;
  totalDevices: number;
  criticalAlerts: number;
  dataPointsCaptured: string;
};

const EMPTY_KPIS: OverviewKpis = {
  activeProjects: 0,
  onlineDevices: 0,
  totalDevices: 0,
  criticalAlerts: 0,
  dataPointsCaptured: "—",
};

const DEMO_KPIS: OverviewKpis = {
  activeProjects: 4,
  onlineDevices: 18,
  totalDevices: 22,
  criticalAlerts: 1,
  dataPointsCaptured: "1,284,720",
};

const DEMO_ALERTS: PlatformAlert[] = [
  {
    id: "demo-1",
    severity: "critical",
    title: "Piezometer P-07 pore pressure threshold exceeded — Site Alpha",
    projectId: "demo",
    createdAtLabel: "2 min ago",
    workflowStatus: "new",
  },
  {
    id: "demo-2",
    severity: "warning",
    title: "Inclinometer INC-03 angular displacement rate above baseline — Retaining Wall B",
    projectId: "demo",
    createdAtLabel: "18 min ago",
    workflowStatus: "new",
  },
  {
    id: "demo-3",
    severity: "warning",
    title: "Strain gauge SG-12 strain exceeds design band — Bridge Span C",
    projectId: "demo",
    createdAtLabel: "1 hr ago",
    workflowStatus: "acknowledged",
  },
  {
    id: "demo-4",
    severity: "info",
    title: "Tiltmeter TLT-01 diurnal drift within normal range — Bridge Pier 4",
    projectId: "demo",
    createdAtLabel: "3 hr ago",
    workflowStatus: "acknowledged",
  },
];

const DEMO_ACTIVITY: DemoActivity[] = [
  {
    id: "demo-act-1",
    kind: "threshold",
    message: "Piezometer P-07 pore pressure threshold breached — Site Alpha",
    timeLabel: "2 min ago",
  },
  {
    id: "demo-act-2",
    kind: "threshold",
    message: "Inclinometer INC-03 movement rate alert triggered — Retaining Wall B",
    timeLabel: "18 min ago",
  },
  {
    id: "demo-act-3",
    kind: "device",
    message: "Strain gauge SG-12 came online — Bridge Span C",
    timeLabel: "1 hr ago",
  },
  {
    id: "demo-act-4",
    kind: "threshold",
    message: "Tiltmeter TLT-01 drift acknowledged by engineer",
    timeLabel: "3 hr ago",
  },
  {
    id: "demo-act-5",
    kind: "billing",
    message: "Monthly data export generated for Dam Foundation Monitor project",
    timeLabel: "Yesterday",
  },
  {
    id: "demo-act-6",
    kind: "team",
    message: "Engineer added to Project: Retaining Wall B",
    timeLabel: "2 days ago",
  },
];

function signalToDisplayPct(signal: number | null): number | null {
  if (signal == null) return null;
  if (signal >= 0 && signal <= 100) return signal;
  return Math.min(100, Math.max(0, Math.round((signal + 110) * (100 / 70))));
}

function mapApiAlert(a: ApiAlert): PlatformAlert {
  return {
    id: String(a.id),
    severity: (a.severity as PlatformAlert["severity"]) || "info",
    title: a.title,
    projectId: "",
    createdAtLabel: new Date(a.created_at).toLocaleString(),
    workflowStatus: a.status as PlatformAlert["workflowStatus"],
  };
}

function alertsToActivity(alerts: PlatformAlert[]): DemoActivity[] {
  return alerts.slice(0, 8).map((a) => ({
    id: `live-act-${a.id}`,
    kind:
      a.severity === "critical" || a.severity === "warning"
        ? ("threshold" as const)
        : ("device" as const),
    message: a.title,
    timeLabel: a.createdAtLabel,
  }));
}

type LiveState = {
  kpis: OverviewKpis;
  openAlerts: PlatformAlert[];
  activity: DemoActivity[];
  avgBattery: string;
  avgSignal: string;
  hasReadings: boolean;
};

export function useOverviewLiveData() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canFetchOverview =
    status === "authenticated" && !!base && !!token;

  const [liveState, setLiveState] = useState<LiveState | null>(null);
  const [failed, setFailed] = useState(false);
  const [failureHint, setFailureHint] = useState<string | null>(null);
  const [fetchNonce, setFetchNonce] = useState(0);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);

  const refreshOverview = useCallback(() => {
    setFetchNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!canFetchOverview || !base || !token) {
      setLiveState(null);
      setFailed(false);
      setFailureHint(null);
      setLastRefreshedAt(null);
      return;
    }
    let cancelled = false;
    setFailed(false);
    setFailureHint(null);
    (async () => {
      try {
        const [pr, dr, ar, rr] = await Promise.all([
          fetch(`${base}/api/projects/`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/devices/`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/alerts/`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/readings/?page=1&page_size=1`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
        ]);
        if (cancelled) return;
        if (!pr.ok || !dr.ok || !ar.ok) {
          const parts: string[] = [];
          if (!pr.ok) parts.push(`projects HTTP ${pr.status}`);
          if (!dr.ok) parts.push(`devices HTTP ${dr.status}`);
          if (!ar.ok) parts.push(`alerts HTTP ${ar.status}`);
          let hint = parts.join(" · ");
          if (pr.status === 401 || dr.status === 401 || ar.status === 401) {
            hint +=
              ". Sign out and sign in again so your JWT is refreshed.";
          } else if (pr.status === 502 || dr.status === 502 || ar.status === 502) {
            hint +=
              ". Next could not reach Django — start the API (e.g. port 8000) or set DJANGO_API_PROXY_TARGET.";
          }
          setFailureHint(hint);
          setFailed(true);
          setLiveState(null);
          return;
        }
        const pj = (await pr.json()) as Paginated<ApiProject>;
        const dj = (await dr.json()) as Paginated<ApiDevice>;
        const aj = (await ar.json()) as Paginated<ApiAlert>;
        const devices = dj.results ?? [];
        const alertsRaw = [...(aj.results ?? [])].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
        const sorted = alertsRaw.map(mapApiAlert);
        const open = sorted.filter((a) => a.workflowStatus !== "resolved");
        const critical = open.filter((a) => a.severity === "critical").length;
        const online = devices.filter((d) => d.status === "online").length;
        let readingCount = 0;
        if (rr.ok) {
          const rj = (await rr.json()) as { count?: number };
          if (typeof rj.count === "number") readingCount = rj.count;
        }
        const withBat = devices.filter((d) => d.battery != null);
        const avgBat =
          withBat.length > 0
            ? Math.round(
                withBat.reduce((s, d) => s + (d.battery as number), 0) /
                  withBat.length,
              )
            : null;
        const sigs = devices
          .map((d) => signalToDisplayPct(d.signal_strength))
          .filter((n): n is number => n != null);
        const avgSig =
          sigs.length > 0
            ? Math.round(sigs.reduce((a, b) => a + b, 0) / sigs.length)
            : null;

        const act = alertsToActivity(sorted);
        setFailed(false);
        setFailureHint(null);
        setLastRefreshedAt(new Date());
        setLiveState({
          kpis: {
            activeProjects: (pj.results ?? []).length,
            onlineDevices: online,
            totalDevices: devices.length,
            criticalAlerts: critical,
            dataPointsCaptured: readingCount.toLocaleString(),
          },
          openAlerts: open.slice(0, 4),
          activity: act,
          avgBattery: avgBat != null ? `${avgBat}%` : "—",
          avgSignal: avgSig != null ? `${avgSig}%` : "—",
          hasReadings: readingCount > 0,
        });
      } catch {
        if (!cancelled) {
          setFailureHint(
            "Network error while calling the API. If you use dev mode, ensure Django is running and try Retry.",
          );
          setFailed(true);
          setLiveState(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [canFetchOverview, base, token, fetchNonce]);

  const hasLiveData = liveState != null;
  const overviewLoading =
    canFetchOverview && !failed && liveState === null;
  const isDemo = !canFetchOverview;

  return {
    live: hasLiveData,
    isDemo,
    canFetchOverview,
    overviewLoading,
    overviewFailed: canFetchOverview && failed,
    overviewFailureHint: failureHint,
    lastRefreshedAt,
    refreshOverview,
    kpis: hasLiveData ? liveState.kpis : isDemo ? DEMO_KPIS : EMPTY_KPIS,
    openAlerts: hasLiveData ? liveState.openAlerts : isDemo ? DEMO_ALERTS : [],
    activityForFeed: hasLiveData ? liveState.activity : isDemo ? DEMO_ACTIVITY : [],
    avgBattery: hasLiveData ? liveState.avgBattery : isDemo ? "87%" : "—",
    avgSignal: hasLiveData ? liveState.avgSignal : isDemo ? "94%" : "—",
    hasReadings: hasLiveData ? liveState.hasReadings : false,
  };
}
