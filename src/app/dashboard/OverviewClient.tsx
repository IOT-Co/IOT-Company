"use client";

import { OverviewAiSection } from "./OverviewAiSection";
import { OverviewDevicesAttention } from "@/components/dashboard/OverviewDevicesAttention";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { OverviewLiveChartCells } from "@/components/dashboard/OverviewLiveCharts";
import { ProgramMapWidget } from "@/components/dashboard/ProgramMapWidget";
import { ProjectSwitcher } from "@/components/dashboard/ProjectSwitcher";
import { StatCard } from "@/components/dashboard/StatCard";
import { WidgetGrid, WidgetShell } from "@/components/dashboard/WidgetGrid";
import { Button } from "@/components/ui/Button";
import { useDashboardLayout } from "@/lib/dashboard/useDashboardLayout";
import { useOverviewLiveData } from "@/lib/dashboard/useOverviewLiveData";
import type { DashboardWidgetId } from "@/lib/dashboard/layoutStorage";
import Link from "next/link";
import { Fragment, useMemo } from "react";

type OverviewData = ReturnType<typeof useOverviewLiveData>;

function OverviewAlertsActivity({ data }: { data: OverviewData }) {
  if (data.overviewLoading) {
    return (
      <div className="tg-card px-6 py-10 text-center text-sm text-muted">
        Loading alerts and activity…
      </div>
    );
  }
  if (data.overviewFailed) {
    return (
      <div className="tg-card px-6 py-10 text-center">
        <p className="text-sm text-foreground">
          Could not load alerts or activity. Check the API and your session.
        </p>
        {data.overviewFailureHint ? (
          <p className="mt-3 text-left text-xs leading-relaxed text-muted-foreground">
            {data.overviewFailureHint}
          </p>
        ) : null}
        <Button
          type="button"
          variant="primary"
          className="mt-4"
          onClick={() => data.refreshOverview()}
        >
          Retry
        </Button>
      </div>
    );
  }
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Recent alerts
          </h2>
          <Link
            href="/dashboard/alerts"
            className="text-sm font-medium text-accent hover:text-foreground"
          >
            View all →
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {data.openAlerts.length === 0 ? (
            <li className="tg-card px-4 py-6 text-sm text-muted">
              No open alerts.
            </li>
          ) : (
            data.openAlerts.map((a) => (
              <li key={a.id} className="tg-card px-4 py-3 text-sm">
                <span className="text-xs font-semibold uppercase text-muted-foreground">
                  {a.severity}
                </span>
                <p className="mt-1 text-foreground">{a.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {a.createdAtLabel} · {a.workflowStatus}
                </p>
              </li>
            ))
          )}
        </ul>
      </section>
      <section>
        <h2 className="font-display text-lg font-semibold text-foreground">
          Activity
        </h2>
        <div className="mt-4">
          {data.activityForFeed.length === 0 ? (
            <p className="text-sm text-muted">
              No recent activity from open alerts. Audit events appear on each
              program page.
            </p>
          ) : (
            <ActivityFeed items={data.activityForFeed} limit={5} />
          )}
        </div>
      </section>
    </div>
  );
}

function renderSection(id: DashboardWidgetId, data: OverviewData) {
  const kpis = data.kpis;
  const pointsSublabel = data.live
    ? "Recorded readings (company)"
    : data.overviewLoading
      ? "Loading company data…"
      : data.overviewFailed
        ? "Could not load metrics"
        : data.isDemo
          ? "Sample reading count — demo mode"
          : data.canFetchOverview
            ? "Sign in session active — waiting for data"
            : "Sign in with Django JWT for live totals";

  const dash = "—";
  const kpiLoading = data.overviewLoading;
  const kpiFailed = data.overviewFailed;
  const isDemo = data.isDemo;

  switch (id) {
    case "project_switcher":
      return <ProjectSwitcher />;
    case "ai_insights":
      return <OverviewAiSection />;
    case "kpi_strip":
      return (
        <div className="space-y-4">
          {isDemo ? (
            <div className="tg-card flex flex-wrap items-center gap-3 border-accent/20 bg-accent/[0.04] px-4 py-3 text-sm">
              <span className="rounded-full border border-accent/30 bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
                Demo
              </span>
              <span className="text-muted">
                Sample data — connect your Django API and sign in for live readings from your fleet.
              </span>
            </div>
          ) : null}
          {kpiFailed ? (
            <div className="tg-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="text-muted">
                Overview metrics could not be loaded.
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => data.refreshOverview()}
              >
                Retry
              </Button>
            </div>
          ) : null}
          {data.live && !kpiLoading && !kpiFailed ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
              <span>
                Last updated{" "}
                {data.lastRefreshedAt
                  ? data.lastRefreshedAt.toLocaleString()
                  : "—"}
              </span>
              <Button
                type="button"
                variant="ghost"
                className="h-auto px-2 py-1 text-xs font-medium text-accent hover:text-foreground"
                onClick={() => data.refreshOverview()}
              >
                Refresh metrics
              </Button>
            </div>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Active projects"
              value={kpiLoading ? dash : String(kpis.activeProjects)}
              sublabel="Programs online"
            />
            <StatCard
              label="Online devices"
              value={
                kpiLoading
                  ? dash
                  : `${kpis.onlineDevices} / ${kpis.totalDevices}`
              }
              sublabel="Field connectivity"
              trend={{ text: "Rolling health check", positive: true }}
            />
            <StatCard
              label="Critical alerts"
              value={kpiLoading ? dash : String(kpis.criticalAlerts)}
              sublabel="Unresolved critical"
              trend={
                kpiLoading || kpiFailed
                  ? { text: "—", positive: true }
                  : kpis.criticalAlerts > 0
                    ? { text: "Review alert desk", positive: false }
                    : { text: "Within policy", positive: true }
              }
            />
            <StatCard
              label="Data points captured"
              value={kpiLoading ? dash : kpis.dataPointsCaptured}
              sublabel={pointsSublabel}
            />
          </div>
        </div>
      );
    case "sensor_charts":
      return (
        <section>
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Live sensor modules
              </h2>
              <p className="mt-1 text-sm text-muted">
                By device type — reorder in Settings.
                {data.live
                  ? " Charts use your program's devices when connected."
                  : " Sample charts when not signed in or without chart slots."}
              </p>
            </div>
            <Link
              href="/dashboard/data"
              className="text-sm font-medium text-accent hover:text-foreground"
            >
              Open data explorer →
            </Link>
          </div>
          <WidgetGrid>
            <OverviewLiveChartCells />
          </WidgetGrid>
        </section>
      );
    case "fleet_metrics":
      return (
        <section aria-label="Fleet metrics">
          <WidgetGrid>
            <WidgetShell
              title="Battery health"
              subtitle={isDemo ? "Fleet average · demo" : "Fleet average"}
            >
              <p className="font-display text-3xl font-semibold text-foreground">
                {data.overviewLoading || data.overviewFailed ? "—" : data.avgBattery}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Replace cells below 40% per SOP.
              </p>
            </WidgetShell>
            <WidgetShell
              title="Signal quality"
              subtitle={isDemo ? "Uplink composite · demo" : "Uplink composite"}
            >
              <p className="font-display text-3xl font-semibold text-foreground">
                {data.overviewLoading || data.overviewFailed ? "—" : data.avgSignal}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                LoRaWAN / LTE / NB-IoT handoff aware.
              </p>
            </WidgetShell>
            <WidgetShell title="Program map" subtitle="Sites and assets">
              <ProgramMapWidget />
            </WidgetShell>
          </WidgetGrid>
        </section>
      );
    case "alerts_activity":
      return <OverviewAlertsActivity data={data} />;
    default:
      return null;
  }
}

export function OverviewClient() {
  const { layout, ready } = useDashboardLayout();
  const data = useOverviewLiveData();

  const hidden = useMemo(() => new Set(layout.hidden), [layout.hidden]);
  const orderedVisible = useMemo(
    () => layout.order.filter((id) => !hidden.has(id)),
    [layout.order, hidden],
  );

  if (!ready) {
    return (
      <div className="tg-card px-6 py-12 text-center text-sm text-muted">
        Loading dashboard layout…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <OverviewDevicesAttention />
      {orderedVisible.map((id) => (
        <Fragment key={id}>{renderSection(id, data)}</Fragment>
      ))}
    </div>
  );
}
