"use client";

import { useAiAssistant } from "@/app/dashboard/AiAssistantContext";
import { MonitoringInsightCard } from "@/components/dashboard/ai/MonitoringInsightCard";
import { RiskOutlookCard } from "@/components/dashboard/ai/RiskOutlookCard";
import { SummaryPanel } from "@/components/dashboard/ai/SummaryPanel";
import { Button } from "@/components/ui/Button";
import {
  fetchAnomalies,
  fetchPredictions,
  fetchSummaries,
  generateAiOpenAiSummary,
} from "@/lib/api/aiMonitoring";
import { djangoApiBase } from "@/lib/api/django";
import { anomalyTypeLabel } from "@/lib/iot/deviceTypeAIConfig";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function ProjectAiSection({ projectId }: { projectId: number }) {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const role = session?.user?.role;
  const { setAssistantProjectId, openAssistant } = useAiAssistant();

  const [anomalies, setAnomalies] = useState<Awaited<
    ReturnType<typeof fetchAnomalies>
  > | null>(null);
  const [predictions, setPredictions] = useState<Awaited<
    ReturnType<typeof fetchPredictions>
  > | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [openAiBusy, setOpenAiBusy] = useState(false);
  const [openAiErr, setOpenAiErr] = useState<string | null>(null);
  const [openAiPreview, setOpenAiPreview] = useState<{
    text: string;
    model?: string | null;
  } | null>(null);

  useEffect(() => {
    if (!live || !base || !token) return;
    let c = false;
    (async () => {
      const [a, p, s] = await Promise.all([
        fetchAnomalies(base, token, { project: String(projectId), page_size: "12" }),
        fetchPredictions(base, token, { project: String(projectId), page_size: "8" }),
        fetchSummaries(base, token, { project: String(projectId), page_size: "1" }),
      ]);
      if (c) return;
      setAnomalies(a);
      setPredictions(p);
      setSummary(s[0]?.generated_text ?? null);
    })();
    return () => {
      c = true;
    };
  }, [live, base, token, projectId]);

  if (!live) return null;

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">
            Monitoring intelligence
          </h2>
          <p className="mt-1 text-sm text-muted">
            Anomaly events, trend outlooks, and generated summaries for this program.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setAssistantProjectId(projectId);
            openAssistant();
          }}
        >
          Ask assistant (this project)
        </Button>
      </div>

      {anomalies != null && predictions != null ? (
        (() => {
          const openA = anomalies.filter((x) => x.status === "open").length;
          const atRisk = predictions.filter((x) => x.risk_level === "at_risk").length;
          if (openA < 1 && atRisk < 1) return null;
          return (
            <div className="mt-6 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-5 py-4 text-sm">
              <p className="font-semibold text-foreground">Attention recommended</p>
              <p className="mt-1 text-muted">
                {openA > 0
                  ? `${openA} open anomaly pattern(s). `
                  : ""}
                {atRisk > 0
                  ? `${atRisk} at-risk trend outlook(s). `
                  : ""}
                Review the timeline and outlook columns below.
              </p>
            </div>
          );
        })()
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <MonitoringInsightCard eyebrow="Anomaly timeline" title="Recent detections">
          {anomalies === null ? (
            <p>Loading…</p>
          ) : anomalies.length === 0 ? (
            <p>No anomaly events recorded yet. Events appear after telemetry analysis runs.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {anomalies.slice(0, 6).map((e) => (
                <li key={e.id} className="border-b border-border/60 pb-2 last:border-0">
                  <span className="font-medium text-foreground">
                    {anomalyTypeLabel(e.anomaly_type)}
                  </span>
                  <span className="text-muted-foreground">
                    {" "}
                    · {e.device_serial} · {e.measurement_key}
                  </span>
                  <p className="mt-1 text-muted-foreground">{e.summary}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {new Date(e.detected_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </MonitoringInsightCard>

        <div className="space-y-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Risk outlook
          </p>
          {predictions === null ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : predictions.length === 0 ? (
            <p className="text-sm text-muted">
              No projections stored yet. Ingest telemetry to refresh trend outlooks.
            </p>
          ) : (
            predictions.slice(0, 4).map((ins) => (
              <RiskOutlookCard key={ins.id} insight={ins} />
            ))
          )}
        </div>

        <div>
          {summary || openAiPreview ? (
            <SummaryPanel
              title={openAiPreview ? "AI summary (preview)" : "Latest generated summary"}
              text={openAiPreview?.text ?? summary ?? ""}
              footer={
                openAiPreview?.model
                  ? `OpenAI (${openAiPreview.model}). Generate updated narratives from Reports.`
                  : "Generate updated narratives from Reports → monitoring summary."
              }
            />
          ) : (
            <SummaryPanel
              title="Project summary"
              text="No stored summary for this project yet. Use Reports to generate a deterministic monitoring narrative from alerts, readings, and anomalies."
            />
          )}
          {live && base && token ? (
            <div className="mt-3 space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full text-xs"
                disabled={openAiBusy}
                onClick={() => {
                  setOpenAiBusy(true);
                  setOpenAiErr(null);
                  const end = new Date();
                  const start = new Date();
                  start.setDate(start.getDate() - 30);
                  void (async () => {
                    const res = await generateAiOpenAiSummary(base, token, {
                      scope: "project",
                      project_id: projectId,
                      start_date: start.toISOString().slice(0, 10),
                      end_date: end.toISOString().slice(0, 10),
                      persist: role !== "viewer",
                    });
                    setOpenAiBusy(false);
                    if (res.error || !res.summary) {
                      setOpenAiErr(res.error ?? "Summary unavailable.");
                      return;
                    }
                    setOpenAiPreview({ text: res.summary, model: res.model });
                    if (res.persisted) {
                      const s = await fetchSummaries(base, token, {
                        project: String(projectId),
                        page_size: "1",
                      });
                      setSummary(s[0]?.generated_text ?? null);
                    }
                    setOpenAiErr(null);
                  })();
                }}
              >
                {openAiBusy ? "Generating…" : "AI summary (30d, OpenAI)"}
              </Button>
              {openAiErr ? (
                <p className="text-xs text-amber-300/90">{openAiErr}</p>
              ) : null}
            </div>
          ) : null}
          <Link
            href="/dashboard/data"
            className="mt-3 inline-block text-sm font-medium text-accent hover:text-foreground"
          >
            Open data explorer →
          </Link>
        </div>
      </div>
    </section>
  );
}
