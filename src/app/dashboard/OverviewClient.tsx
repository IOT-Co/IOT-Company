"use client";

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
import {
  fetchOnboardingStatus,
  postSeedSample,
  type OnboardingStatus,
} from "@/lib/api/onboarding";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  Activity,
  Bell,
  Check,
  Cpu,
  Database,
  FileText,
  FolderKanban,
  LineChart,
  Radio,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";

type OverviewData = ReturnType<typeof useOverviewLiveData>;

const QUICK_LINKS = [
  { href: "/dashboard/projects", label: "Locations", icon: FolderKanban },
  { href: "/dashboard/devices", label: "Devices", icon: Cpu },
  { href: "/dashboard/alerts", label: "Alerts", icon: Bell },
  { href: "/dashboard/data", label: "Data Explorer", icon: Database },
] as const;

const GUIDE_STEPS = [
  {
    id: "project",
    label: "Add a location",
    desc: "Create a location for each site, store, or building you want to monitor.",
    href: "/dashboard/projects",
    icon: FolderKanban,
  },
  {
    id: "asset",
    label: "Add an area",
    desc: "Group devices by area — walk-in fridge, server rack, warehouse zone.",
    href: "/dashboard/assets",
    icon: Activity,
  },
  {
    id: "device",
    label: "Register a device",
    desc: "Connect your EnviroSense or ConnectHub and generate a secure API key.",
    href: "/dashboard/devices",
    icon: Cpu,
  },
  {
    id: "first_data",
    label: "Confirm your first reading",
    desc: "Watch live temperature and humidity data appear in your dashboard.",
    href: "/dashboard/data",
    icon: LineChart,
  },
  {
    id: "threshold",
    label: "Set alert thresholds",
    desc: "Define safe temperature and humidity ranges and activate 24/7 alerts.",
    href: "/dashboard/thresholds",
    icon: SlidersHorizontal,
  },
  {
    id: "report",
    label: "Enable automated reports",
    desc: "Schedule daily and weekly environmental reports for your locations.",
    href: "/dashboard/reports",
    icon: FileText,
  },
] as const;

function SectionLabel({
  label,
  color = "#2563eb",
}: {
  label: string;
  color?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-3.5 w-0.5 rounded-full" style={{ background: color }} />
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0f172a]/40">
        {label}
      </span>
    </div>
  );
}

function StatCardSkeleton() {
  return (
    <div className="tg-card animate-pulse px-5 py-5">
      <div className="h-3 w-20 rounded bg-border/60" />
      <div className="mt-4 h-8 w-16 rounded bg-border/60" />
      <div className="mt-2 h-2.5 w-24 rounded bg-border/40" />
    </div>
  );
}

function OverviewIntroQuickLinks() {
  return (
    <section
      className="relative overflow-hidden rounded-xl"
      style={{ background: "linear-gradient(115deg, #0f172a 0%, #1e3a8a 55%, #1d4ed8 100%)" }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.9) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.9) 1px,transparent 1px)",
          backgroundSize: "24px 24px",
        }}
        aria-hidden
      />
      <div className="relative px-6 py-4 sm:px-8 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.32em] text-[#60a5fa]/55">
              ENVIROWATCH · MONITORING PLATFORM
            </p>
            <h1 className="mt-1 font-display text-[1.15rem] font-bold tracking-tight text-white">
              Operations Dashboard
            </h1>
          </div>
          <ul className="flex flex-wrap gap-1.5" aria-label="Quick links">
            {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.06] px-3 py-1.5 text-[12px] font-medium text-white/58 transition-all hover:bg-white/[0.12] hover:text-white"
                >
                  <Icon className="h-3 w-3 shrink-0 text-white/38" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function OverviewAlertsActivity({ data }: { data: OverviewData }) {
  if (data.overviewLoading) {
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_356px]">
        <div className="tg-card animate-pulse px-6 py-5">
          <div className="h-3 w-24 rounded bg-border/60" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-10 rounded-lg bg-border/40" />
            ))}
          </div>
        </div>
        <div className="tg-card animate-pulse px-5 py-5">
          <div className="h-3 w-20 rounded bg-border/60" />
          <div className="mt-4 space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-7 rounded bg-border/30" />
            ))}
          </div>
        </div>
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
    <div className="grid gap-5 lg:grid-cols-[1fr_356px]">
      {/* Alerts panel */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SectionLabel label="Active alerts" color="#ef4444" />
            {data.openAlerts.length > 0 && (
              <span className="rounded-full bg-danger/10 px-2 py-0.5 text-[10px] font-bold text-danger ring-1 ring-danger/20">
                {data.openAlerts.length}
              </span>
            )}
          </div>
          <Link
            href="/dashboard/alerts"
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:border-accent/35 hover:text-accent"
          >
            View all →
          </Link>
        </div>

        <div className="min-h-[120px] overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.05),0_2px_8px_rgba(15,23,42,0.04)]">
          {data.openAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-10">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-success/10 text-success text-base">
                ✓
              </span>
              <p className="mt-3 text-sm font-semibold text-foreground">All clear</p>
              <p className="mt-0.5 text-xs text-muted-foreground">No open alerts right now</p>
            </div>
          ) : (
            <ul className="divide-y divide-border/50">
              {data.openAlerts.map((a) => {
                const isCritical = a.severity === "critical";
                const isWarning = a.severity === "warning";
                const stripCls = isCritical
                  ? "bg-danger"
                  : isWarning
                    ? "bg-warning"
                    : "bg-border";
                const badgeCls = isCritical
                  ? "bg-danger/10 text-danger ring-1 ring-danger/20"
                  : isWarning
                    ? "bg-warning/10 text-warning ring-1 ring-warning/20"
                    : "bg-surface-muted text-muted-foreground";
                return (
                  <li key={a.id} className="flex min-h-[52px] items-stretch">
                    <div className={`w-[3px] shrink-0 ${stripCls}`} />
                    <div className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badgeCls}`}
                      >
                        {a.severity}
                      </span>
                      <p className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-foreground">
                        {a.title}
                      </p>
                      <div className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
                        <span>{a.createdAtLabel}</span>
                        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px]">
                          {a.workflowStatus}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Activity panel */}
      <section>
        <div className="mb-3">
          <SectionLabel label="Recent activity" />
        </div>
        {data.activityForFeed.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/60 bg-surface/40 px-5 py-8 text-center text-sm text-muted-foreground">
            No recent activity. Audit events appear on each program page.
          </div>
        ) : (
          <ActivityFeed items={data.activityForFeed} limit={5} />
        )}
      </section>
    </div>
  );
}

function SetupGuideline({ base, token }: { base: string; token: string }) {
  const [status, setStatus] = useState<OnboardingStatus | null>(null);
  const [seedBusy, setSeedBusy] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const s = await fetchOnboardingStatus(base, token);
    setStatus(s);
  }, [base, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const doneMap = useMemo(() => {
    const m: Record<string, boolean> = {};
    for (const s of status?.steps ?? []) m[s.id] = s.done;
    return m;
  }, [status]);

  const pct = status?.percent_complete ?? 0;

  async function seed() {
    setSeedBusy(true);
    setSeedMsg(null);
    const out = await postSeedSample(base, token);
    setSeedBusy(false);
    if (!out) { setSeedMsg("Could not load sample data."); return; }
    setSeedMsg(out.created ? "Sample project and readings are ready." : "Sample data already exists.");
    void load();
  }

  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="rounded-xl border border-accent/20 bg-surface px-6 py-8 text-center shadow-[0_1px_4px_rgba(15,23,42,0.06)]">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
          <Sparkles className="h-6 w-6 text-accent" aria-hidden />
        </span>
        <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-foreground">
          Welcome to EnviroWatch
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account is ready. Complete the steps below to start monitoring your first location.
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground/60">
          The full dashboard unlocks automatically once your first reading arrives.
        </p>
      </section>

      {/* Progress bar */}
      <div className="rounded-xl border border-border/70 bg-surface px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-foreground">Setup progress</p>
          <p className="text-xs tabular-nums text-muted-foreground">{pct}%</p>
        </div>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-border">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Steps */}
      <section>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#0f172a]/40">
          Setup checklist
        </p>
        <ol className="space-y-2">
          {GUIDE_STEPS.map(({ id, label, desc, href, icon: Icon }, i) => {
            const done = doneMap[id] ?? false;
            return (
              <li key={id}>
                <div
                  className={`flex items-center gap-4 rounded-xl border bg-surface px-5 py-4 transition-colors ${
                    done
                      ? "border-success/20 bg-success/[0.04]"
                      : "border-border hover:border-accent/40"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                      done
                        ? "border-success/40 bg-success/15 text-success"
                        : "border-accent/30 bg-accent/10 text-accent"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      done ? "border-success/20 bg-success/[0.06]" : "border-border bg-background/60"
                    }`}
                  >
                    <Icon
                      className={`h-4.5 w-4.5 ${done ? "text-success" : "text-accent"}`}
                      aria-hidden
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[13px] font-semibold leading-snug ${
                        done ? "text-muted-foreground line-through" : "text-foreground"
                      }`}
                    >
                      {label}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                  </div>
                  {done ? (
                    <span className="shrink-0 rounded-full bg-success/15 px-2.5 py-0.5 text-[10px] font-bold text-success ring-1 ring-success/25">
                      Done
                    </span>
                  ) : (
                    <Link
                      href={href}
                      className="flex shrink-0 items-center gap-1 rounded-lg border border-accent/30 bg-accent/5 px-3 py-1.5 text-[11px] font-semibold text-accent transition-colors hover:bg-accent/10"
                    >
                      Start
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Sample data shortcut */}
      <div className="rounded-xl border border-accent/25 bg-accent/[0.06] px-5 py-5">
        <div className="flex items-start gap-3">
          <Radio className="mt-0.5 h-4.5 w-4.5 shrink-0 text-accent" aria-hidden />
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">No hardware yet?</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Load a sample project with synthetic readings to explore charts and reports.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="text-xs"
                disabled={seedBusy}
                onClick={() => void seed()}
              >
                {seedBusy ? "Loading…" : "Load sample telemetry"}
              </Button>
              <Link
                href="/dashboard/welcome"
                className="text-xs font-medium text-accent hover:text-foreground"
              >
                Open full setup guide →
              </Link>
            </div>
            {seedMsg ? (
              <p className="mt-2 text-xs text-muted-foreground">{seedMsg}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function renderSection(id: DashboardWidgetId, data: OverviewData) {
  const kpis = data.kpis;
  const pointsSublabel = data.live
    ? "Recorded readings (company)"
    : data.overviewLoading
      ? "Loading…"
      : data.overviewFailed
        ? "Could not load metrics"
        : data.isDemo
          ? "Sample data"
          : data.canFetchOverview
            ? "Session active — awaiting data"
            : "Sign in for live totals";

  const dash = "—";
  const kpiLoading = data.overviewLoading;
  const kpiFailed = data.overviewFailed;
  const isDemo = data.isDemo;

  switch (id) {
    case "project_switcher":
      return <ProjectSwitcher />;

    case "kpi_strip":
      return (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionLabel label="At a glance" />
            <div className="flex items-center gap-2.5">
              {isDemo && (
                <span className="rounded-full border border-accent/20 bg-accent/[0.07] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                  Demo
                </span>
              )}
              {kpiFailed && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-7 px-3 text-[11px]"
                  onClick={() => data.refreshOverview()}
                >
                  Retry
                </Button>
              )}
              {data.live && !kpiLoading && !kpiFailed && (
                <>
                  <span className="hidden text-[11px] text-muted-foreground sm:block">
                    {data.lastRefreshedAt
                      ? `Updated ${data.lastRefreshedAt.toLocaleTimeString()}`
                      : "—"}
                  </span>
                  <button
                    type="button"
                    onClick={() => data.refreshOverview()}
                    className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-accent/30 hover:text-accent"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Refresh
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {kpiLoading ? (
              <>
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </>
            ) : (
              <>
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
                  accent={
                    kpiLoading || kpiFailed
                      ? "default"
                      : kpis.criticalAlerts > 0
                        ? "danger"
                        : "success"
                  }
                  trend={
                    kpiLoading || kpiFailed
                      ? { text: "—" }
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
              </>
            )}
          </div>
        </div>
      );

    case "sensor_charts":
      return (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <SectionLabel label="Live sensor modules" />
              <p className="pl-3 text-[11px] text-muted-foreground">
                {data.live
                  ? "Live readings from your program's devices."
                  : "Sample charts — connect your API for live data."}
              </p>
            </div>
            <Link
              href="/dashboard/data"
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:border-accent/35 hover:text-accent"
            >
              Data explorer →
            </Link>
          </div>
          <WidgetGrid>
            {data.overviewLoading ? (
              <>
                {Array.from({ length: 4 }).map((_, i) => (
                  <WidgetShell key={i} title="" span={1}>
                    <div className="h-[185px] animate-pulse rounded-sm bg-surface-muted" />
                  </WidgetShell>
                ))}
              </>
            ) : (
              <OverviewLiveChartCells />
            )}
          </WidgetGrid>
        </section>
      );

    case "fleet_metrics":
      return (
        <section aria-label="Fleet metrics">
          <div className="mb-4">
            <SectionLabel label="Fleet overview" />
          </div>
          <WidgetGrid>
            <WidgetShell
              title="Battery health"
              subtitle={isDemo ? "Fleet average · demo" : "Fleet average"}
            >
              <p className="font-display text-3xl font-semibold text-foreground">
                {data.overviewLoading || data.overviewFailed
                  ? "—"
                  : data.avgBattery}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Replace cells below 40% per SOP.
              </p>
            </WidgetShell>
            <WidgetShell
              title="Signal quality"
              subtitle={
                isDemo ? "Uplink composite · demo" : "Uplink composite"
              }
            >
              <p className="font-display text-3xl font-semibold text-foreground">
                {data.overviewLoading || data.overviewFailed
                  ? "—"
                  : data.avgSignal}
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
  const { data: session, status: authStatus } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canFetch = authStatus === "authenticated" && !!base && !!token;

  const hidden = useMemo(() => new Set(layout.hidden), [layout.hidden]);
  const orderedVisible = useMemo(
    () => layout.order.filter((id) => !hidden.has(id)),
    [layout.order, hidden],
  );

  // Still waiting for layout preferences
  if (!ready) {
    return (
      <div className="space-y-7">
        <OverviewIntroQuickLinks />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
    );
  }

  // Authenticated + live data fetched + zero readings → setup-only view
  if (canFetch && data.live && !data.hasReadings && !data.overviewFailed) {
    return (
      <div className="space-y-7">
        <OverviewIntroQuickLinks />
        <SetupGuideline base={base} token={token} />
      </div>
    );
  }

  // Full dashboard (has real data, loading in progress, or fetch failed with retry option)
  return (
    <div className="space-y-7">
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
