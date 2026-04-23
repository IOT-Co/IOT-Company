"use client";

import { useOverviewProgram } from "@/app/dashboard/OverviewProgramContext";
import { MonitoringInsightCard } from "@/components/dashboard/ai/MonitoringInsightCard";
import { RiskOutlookCard } from "@/components/dashboard/ai/RiskOutlookCard";
import { SummaryPanel } from "@/components/dashboard/ai/SummaryPanel";
import {
  fetchAnomalies,
  fetchPredictions,
  fetchSummaries,
  generateAiOpenAiSummary,
} from "@/lib/api/aiMonitoring";
import { Button } from "@/components/ui/Button";
import { fetchDashboardInsights } from "@/lib/api/dashboardInsights";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { anomalyTypeLabel } from "@/lib/iot/deviceTypeAIConfig";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

type ApiDevice = { device_type_slug?: string };

export function OverviewAiSection() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;
  const sessionLive =
    status === "authenticated" && !!base && !!token;

  const {
    selectedProjectId,
    ready: programReady,
    live: programLive,
    projects,
  } = useOverviewProgram();

  const [anomalies, setAnomalies] = useState<Awaited<
    ReturnType<typeof fetchAnomalies>
  > | null>(null);
  const [predictions, setPredictions] = useState<Awaited<
    ReturnType<typeof fetchPredictions>
  > | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [deviceTypeSlugs, setDeviceTypeSlugs] = useState<string[]>([]);
  const [insightSnap, setInsightSnap] = useState<{
    open_anomalies: number;
    predictions_at_risk: number;
    devices_needing_attention: number;
  } | null>(null);
  const [openAiBusy, setOpenAiBusy] = useState(false);
  const [openAiErr, setOpenAiErr] = useState<string | null>(null);
  const [openAiPreview, setOpenAiPreview] = useState<{
    text: string;
    model?: string | null;
  } | null>(null);

  useEffect(() => {
    if (!sessionLive || !base || !token || !programLive) return;
    if (!programReady || selectedProjectId == null) return;

    let c = false;
    (async () => {
      const [a, p, s, ins] = await Promise.all([
        fetchAnomalies(base, token, {
          project: String(selectedProjectId),
          page_size: "12",
        }),
        fetchPredictions(base, token, {
          project: String(selectedProjectId),
          page_size: "8",
        }),
        fetchSummaries(base, token, {
          project: String(selectedProjectId),
          page_size: "1",
        }),
        fetchDashboardInsights(base, token, String(selectedProjectId)),
      ]);
      if (c) return;
      setAnomalies(a);
      setPredictions(p);
      setSummary(s[0]?.generated_text ?? null);
      if (ins) {
        setInsightSnap({
          open_anomalies: ins.open_anomalies,
          predictions_at_risk: ins.predictions_at_risk,
          devices_needing_attention: ins.devices_needing_attention,
        });
      }
    })();
    return () => {
      c = true;
    };
  }, [
    sessionLive,
    base,
    token,
    programLive,
    programReady,
    selectedProjectId,
  ]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!sessionLive || !base || !token || selectedProjectId == null) {
        await Promise.resolve();
        if (!cancelled) setDeviceTypeSlugs([]);
        return;
      }
      const res = await fetch(
        `${base}/api/devices/?project=${selectedProjectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      );
      if (cancelled || !res.ok) return;
      const data = (await res.json()) as Paginated<ApiDevice>;
      const slugs = new Set<string>();
      for (const d of data.results ?? []) {
        const s = d.device_type_slug?.trim();
        if (s) slugs.add(s.replace(/_/g, " "));
      }
      if (!cancelled) setDeviceTypeSlugs([...slugs].sort());
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionLive, base, token, selectedProjectId]);

  if (!sessionLive || !programLive) return null;

  if (!programReady) {
    return (
      <section className="tg-card bg-elevated/85 p-6 backdrop-blur-sm">
        <p className="text-sm text-muted">Loading program context…</p>
      </section>
    );
  }

  if (!projects.length || selectedProjectId == null) {
    return (
      <section className="tg-card bg-elevated/85 p-6 backdrop-blur-sm">
        <h2 className="font-display text-lg font-semibold text-foreground">
          AI monitoring overview
        </h2>
        <p className="mt-2 text-sm text-muted">
          Select or create a program to see anomaly events, outlooks, and
          summaries scoped to that site.
        </p>
        <Link
          href="/dashboard/projects"
          className="mt-4 inline-block text-sm font-medium text-accent hover:text-foreground"
        >
          Browse programs →
        </Link>
      </section>
    );
  }

  return (
    <section className="tg-card bg-elevated/85 p-6 backdrop-blur-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent/90">
            TESTOGAUGE
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-foreground">
            AI monitoring overview
          </h2>
          <p className="mt-1 text-sm text-muted">
            Scoped to your active program — anomaly detection, trend outlooks,
            and summaries for this site.
          </p>
          {deviceTypeSlugs.length > 0 ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              <span className="font-semibold uppercase tracking-wide text-muted-foreground/90">
                Instrumentation
              </span>
              <span className="ml-2">
                {deviceTypeSlugs.join(" · ")}
              </span>
            </p>
          ) : null}
        </div>
        <Link
          href="/dashboard/alerts"
          className="text-sm font-medium text-accent hover:text-foreground"
        >
          Alert desk →
        </Link>
      </div>

      {insightSnap ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border/80 bg-surface/30 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Open anomalies
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">
              {insightSnap.open_anomalies}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-surface/30 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              At-risk outlooks
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">
              {insightSnap.predictions_at_risk}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-surface/30 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Devices need attention
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-foreground">
              {insightSnap.devices_needing_attention}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <MonitoringInsightCard eyebrow="Snapshot" title="Recent anomaly events">
          {anomalies === null ? (
            <p>Loading…</p>
          ) : anomalies.length === 0 ? (
            <p>No anomalies for this program. Statistical checks run on ingest.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {anomalies.map((e) => (
                <li key={e.id}>
                  <span className="font-medium text-foreground">
                    {anomalyTypeLabel(e.anomaly_type)}
                  </span>
                  <span className="text-muted-foreground">
                    {" "}
                    · project {e.project} · {e.device_serial}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </MonitoringInsightCard>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Trend outlook
          </p>
          <div className="mt-3 space-y-3">
            {predictions === null ? (
              <p className="text-sm text-muted">Loading…</p>
            ) : predictions.length === 0 ? (
              <p className="text-sm text-muted">No stored outlooks for this program.</p>
            ) : (
              predictions.map((ins) => <RiskOutlookCard key={ins.id} insight={ins} />)
            )}
          </div>
        </div>

        <div>
          <SummaryPanel
            title="Summary"
            text={
              openAiPreview?.text ??
              summary ??
              "No summary on file for this program. Generate one under Reports to capture period statistics, alerts, and anomalies."
            }
            footer={
              openAiPreview?.model
                ? `OpenAI model ${openAiPreview.model}. Operational estimate — not a substitute for engineering sign-off.`
                : "Operational estimate — not a substitute for engineering sign-off."
            }
          />
          {sessionLive && base && token && selectedProjectId != null ? (
            <div className="mt-3 space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full text-xs"
                disabled={openAiBusy}
                onClick={() => {
                  if (!base || !token || selectedProjectId == null) return;
                  setOpenAiBusy(true);
                  setOpenAiErr(null);
                  const end = new Date();
                  const start = new Date();
                  start.setDate(start.getDate() - 14);
                  const startStr = start.toISOString().slice(0, 10);
                  const endStr = end.toISOString().slice(0, 10);
                  void (async () => {
                    const res = await generateAiOpenAiSummary(base, token, {
                      scope: "project",
                      project_id: selectedProjectId,
                      start_date: startStr,
                      end_date: endStr,
                      persist: role !== "viewer",
                    });
                    setOpenAiBusy(false);
                    if (res.error || !res.summary) {
                      setOpenAiErr(res.error ?? "Summary unavailable.");
                      return;
                    }
                    setOpenAiPreview({ text: res.summary, model: res.model });
                    setOpenAiErr(null);
                  })();
                }}
              >
                {openAiBusy ? "Generating…" : "Generate AI summary (14d, OpenAI)"}
              </Button>
              {openAiErr ? (
                <p className="text-xs text-amber-300/90">{openAiErr}</p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
