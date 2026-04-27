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
import { AlertTriangle, Bell, Cpu, Database, FolderKanban } from "lucide-react";
import Link from "next/link";
import { Fragment, useMemo } from "react";

type OverviewData = ReturnType<typeof useOverviewLiveData>;

const QUICK_LINKS = [
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/devices", label: "Devices", icon: Cpu },
  { href: "/dashboard/alerts", label: "Alerts", icon: Bell },
  { href: "/dashboard/data", label: "Data Explorer", icon: Database },
  { href: "/dashboard/advisor", label: "AI Advisor", icon: AlertTriangle },
] as const;

function OverviewIntroQuickLinks() {
  return (
    <section
      className="relative overflow-hidden rounded-2xl px-6 py-6 sm:px-8"
      style={{
        background: "linear-gradient(135deg, #04342c 0%, #0f6e56 60%, #1a9070 100%)",
      }}
    >
      {/* Decorative circles */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/5" />
      <div className="pointer-events-none absolute -bottom-8 right-24 h-32 w-32 rounded-full bg-white/4" />

      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">
              TestoGauge Platform
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white">
              Monitoring Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-white/65 max-w-lg">
              Real-time health across your programs, devices, sensors, and alerts.
            </p>
          </div>
          <Link
            href="/dashboard/welcome"
            className="shrink-0 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/25"
          >
            Setup guide →
          </Link>
        </div>

        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Quick links">
          {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-center gap-2 rounded-xl bg-white/12 px-3.5 py-2 text-sm font-medium text-white ring-1 ring-white/15 transition-all hover:bg-white/20"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function OverviewAlertsActivity({ data }: { data: OverviewData }) {
  if (data.overviewLoading) {
    return (
      <div className="tg-card px-6 py-12 text-center text-sm text-muted-foreground">
        Loading alerts and activity…
      </div>
    );
  }
  if (data.overviewFailed) {
    return (
      <div className="tg-card px-6 py-12 text-center">
        <p className="text-base font-medium text-foreground">
          Could not load alerts or activity
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Check the API and your session, then try again.
        </p>
        {data.overviewFailureHint ? (
          <p className="mt-4 text-left text-xs leading-relaxed text-muted-foreground">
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
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-6 w-1 rounded-full bg-red-500" />
            <h2 className="font-display text-lg font-extrabold text-foreground">Recent alerts</h2>
          </div>
          <Link
            href="/dashboard/alerts"
            className="rounded-xl border border-accent/30 bg-accent/8 px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent/15"
          >
            View all →
          </Link>
        </div>
        <ul className="mt-4 space-y-2">
          {data.openAlerts.length === 0 ? (
            <li className="tg-card px-5 py-8 text-center text-sm text-muted-foreground">
              <span className="font-medium text-foreground">All clear</span>
              <span className="mt-1 block text-xs">No open alerts right now.</span>
            </li>
          ) : (
            data.openAlerts.map((a) => {
              const isCritical = a.severity === "critical";
              const isWarning = a.severity === "warning";
              const cardCls = isCritical
                ? "border-l-4 border-l-red-500 bg-red-50/60"
                : isWarning
                  ? "border-l-4 border-l-amber-400 bg-amber-50/50"
                  : "";
              const badgeCls = isCritical
                ? "bg-red-100 text-red-700 ring-1 ring-red-300/60"
                : isWarning
                  ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300/60"
                  : "bg-surface-muted text-muted-foreground";
              return (
                <li key={a.id} className={`tg-card px-4 py-3 text-sm ${cardCls}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeCls}`}>
                      {a.severity}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{a.createdAtLabel}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium bg-surface-muted text-muted-foreground`}>
                      {a.workflowStatus}
                    </span>
                  </div>
                  <p className="mt-1.5 font-medium text-foreground">{a.title}</p>
                </li>
              );
            })
          )}
        </ul>
      </section>
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="h-6 w-1 rounded-full bg-blue-500" />
          <h2 className="font-display text-lg font-extrabold text-foreground">Activity</h2>
        </div>
        <div className="mt-4">
          {data.activityForFeed.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border/80 bg-surface/50 px-4 py-6 text-center text-sm text-muted-foreground">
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
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-6 w-1 rounded-full bg-[#0f6e56]" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">At a glance</h2>
              <p className="text-xs text-muted">Key metrics across your monitoring program.</p>
            </div>
          </div>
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
              accent="success"
              icon={FolderKanban}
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
              accent="default"
              icon={Cpu}
            />
            <StatCard
              label="Critical alerts"
              value={kpiLoading ? dash : String(kpis.criticalAlerts)}
              sublabel="Unresolved critical"
              accent={kpiLoading || kpiFailed ? "default" : kpis.criticalAlerts > 0 ? "danger" : "success"}
              trend={
                kpiLoading || kpiFailed
                  ? { text: "—", positive: true }
                  : kpis.criticalAlerts > 0
                    ? { text: "Review alert desk", positive: false }
                    : { text: "Within policy", positive: true }
              }
              icon={Bell}
            />
            <StatCard
              label="Data points captured"
              value={kpiLoading ? dash : kpis.dataPointsCaptured}
              sublabel={pointsSublabel}
              accent="default"
              icon={Database}
            />
          </div>
        </div>
      );
    case "sensor_charts":
      return (
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-6 w-1 rounded-full bg-accent" />
              <div>
                <h2 className="font-display text-lg font-extrabold text-foreground">
                  Live sensor modules
                </h2>
                <p className="text-xs text-muted">
                  {data.live ? "Live readings from your program's devices." : "Sample charts — connect your API for live data."}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/data"
              className="rounded-xl border border-accent/30 bg-accent/8 px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent/15"
            >
              Data explorer →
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
      <OverviewIntroQuickLinks />
      <OverviewDevicesAttention />
      {orderedVisible.map((id) => (
        <Fragment key={id}>
          {renderSection(id, data)}
        </Fragment>
      ))}
    </div>
  );
}
