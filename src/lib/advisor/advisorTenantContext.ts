import type { DashboardInsights } from "@/lib/api/dashboardInsights";

const INSIGHTS_TIMEOUT_MS = 3500;
const ASSISTANT_TIMEOUT_MS = 5000;

export type AdvisorTenantSources = {
  djangoInsights: boolean;
  djangoAssistant: boolean;
};

export function formatInsightsFacts(insights: DashboardInsights): string {
  const lines = [
    `Open anomalies: ${insights.open_anomalies}`,
    `Predictions at risk: ${insights.predictions_at_risk}`,
    `Devices needing attention: ${insights.devices_needing_attention}`,
  ];
  if (insights.latest_summary_text?.trim()) {
    const t = insights.latest_summary_text.trim();
    lines.push(
      `Latest monitoring summary (excerpt): ${t.length > 600 ? `${t.slice(0, 600)}…` : t}`,
    );
  }
  return lines.join("\n");
}

async function fetchJsonWithTimeout<T>(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<{ ok: true; data: T } | { ok: false }> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal });
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(t);
  }
}

export async function fetchAdvisorTenantContext(
  base: string,
  token: string,
  projectId: string | null | undefined,
  lastUserQuestion: string,
  options: { includeAssistant: boolean },
): Promise<{
  augmentText: string | null;
  sources: AdvisorTenantSources;
}> {
  const q =
    projectId != null && projectId !== ""
      ? `?project_id=${encodeURIComponent(String(projectId))}`
      : "";
  const insightsUrl = `${base}/api/dashboard/insights/${q}`;

  const sources: AdvisorTenantSources = {
    djangoInsights: false,
    djangoAssistant: false,
  };
  const blocks: string[] = [];

  const ins = await fetchJsonWithTimeout<DashboardInsights>(
    insightsUrl,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
    INSIGHTS_TIMEOUT_MS,
  );
  if (ins.ok) {
    sources.djangoInsights = true;
    blocks.push(
      `DASHBOARD INSIGHTS (from tenant API):\n${formatInsightsFacts(ins.data)}`,
    );
  }

  if (
    options.includeAssistant &&
    lastUserQuestion.trim() &&
    projectId != null &&
    projectId !== "" &&
    /^\d+$/.test(String(projectId))
  ) {
    const body = {
      question: lastUserQuestion.trim().slice(0, 2000),
      project: Number(projectId),
    };
    const asst = await fetchJsonWithTimeout<{
      answer?: string;
      note?: string;
    }>(
      `${base}/api/ai/assistant/query/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
      },
      ASSISTANT_TIMEOUT_MS,
    );
    if (asst.ok && asst.data.answer?.trim()) {
      sources.djangoAssistant = true;
      let slice = asst.data.answer.trim();
      if (slice.length > 1200) slice = `${slice.slice(0, 1200)}…`;
      blocks.push(
        `PLATFORM ASSISTANT (structured slice; same backend as dashboard dock):\n${slice}`,
      );
      if (asst.data.note) {
        blocks.push(`(Assistant note: ${asst.data.note})`);
      }
    }
  }

  if (blocks.length === 0) {
    return { augmentText: null, sources };
  }
  return {
    augmentText: blocks.join("\n\n"),
    sources,
  };
}
