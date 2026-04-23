import type { Paginated } from "@/lib/api/django";
import type {
  AiAlertExplainResponse,
  AiAnalyzeReadingsResponse,
  AiReportDraftResponse,
  AiSummaryGenerateResponse,
  AnomalyEventDto,
  AssistantQueryResponse,
  MonitoringSummaryDto,
  PredictiveInsightDto,
} from "@/lib/types/aiMonitoring";
import type { StructuredAnalysisResult } from "@/lib/iot/types";

/** Turn DRF / proxy JSON error bodies into a single line for UI. */
export function formatDrfErrorResponse(status: number, body: unknown): string {
  if (body && typeof body === "object") {
    const o = body as Record<string, unknown>;
    const d = o.detail;
    if (typeof d === "string" && d.trim()) return d.trim();
    if (Array.isArray(d) && d.length) {
      return d
        .map((item) =>
          typeof item === "string" ? item : JSON.stringify(item),
        )
        .join("; ");
    }
    const fieldParts: string[] = [];
    for (const [k, v] of Object.entries(o)) {
      if (k === "detail") continue;
      if (Array.isArray(v) && v.every((x) => typeof x === "string")) {
        fieldParts.push(`${k}: ${(v as string[]).join(", ")}`);
      } else if (typeof v === "string") {
        fieldParts.push(`${k}: ${v}`);
      }
    }
    if (fieldParts.length) return fieldParts.join(" ");
  }
  return `Request failed (HTTP ${status}).`;
}

const emptyReportDraftError = (
  error: string,
): AiReportDraftResponse => ({
  executive_summary: "",
  notable_observations: [],
  alerts_and_deviations: "",
  operational_concerns: [],
  recommended_follow_up: [],
  error,
});

export async function fetchAnomalies(
  base: string,
  token: string,
  params: Record<string, string | undefined> = {},
): Promise<AnomalyEventDto[]> {
  try {
    const q = new URLSearchParams();
    if (!params.page_size) q.set("page_size", "50");
    for (const [k, v] of Object.entries(params)) {
      if (v) q.set(k, v);
    }
    const url = `${base}/api/anomalies/?${q}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Paginated<AnomalyEventDto>;
    return data.results ?? [];
  } catch {
    return [];
  }
}

export async function fetchPredictions(
  base: string,
  token: string,
  params: Record<string, string | undefined> = {},
): Promise<PredictiveInsightDto[]> {
  try {
    const q = new URLSearchParams();
    if (!params.page_size) q.set("page_size", "50");
    for (const [k, v] of Object.entries(params)) {
      if (v) q.set(k, v);
    }
    const url = `${base}/api/predictions/?${q}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Paginated<PredictiveInsightDto>;
    return data.results ?? [];
  } catch {
    return [];
  }
}

export async function fetchSummaries(
  base: string,
  token: string,
  params: Record<string, string | undefined> = {},
): Promise<MonitoringSummaryDto[]> {
  try {
    const q = new URLSearchParams();
    if (!params.page_size) q.set("page_size", "20");
    for (const [k, v] of Object.entries(params)) {
      if (v) q.set(k, v);
    }
    const url = `${base}/api/summaries/?${q}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as Paginated<MonitoringSummaryDto>;
    return data.results ?? [];
  } catch {
    return [];
  }
}

export async function generateMonitoringSummary(
  base: string,
  token: string,
  body: {
    project: number;
    period_start: string;
    period_end: string;
    summary_type?: string;
    asset?: number | null;
    device?: number | null;
  },
): Promise<MonitoringSummaryDto | null> {
  try {
    const res = await fetch(`${base}/api/summaries/generate/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    return (await res.json()) as MonitoringSummaryDto;
  } catch {
    return null;
  }
}

export async function postAssistantQuery(
  base: string,
  token: string,
  body: { question: string; project?: number | null },
): Promise<AssistantQueryResponse> {
  try {
    const res = await fetch(`${base}/api/ai/assistant/query/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const raw = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!res.ok) {
      return {
        answer: "",
        citations: [],
        error: formatDrfErrorResponse(res.status, raw),
      };
    }
    return raw as AssistantQueryResponse;
  } catch {
    return {
      answer: "",
      citations: [],
      error:
        "Network error — could not reach the assistant service. Check connectivity and API URL.",
    };
  }
}

/** OpenAI-backed summary via Django only (`/api/ai/summaries/generate/`). */
export async function generateAiOpenAiSummary(
  base: string,
  token: string,
  body: {
    scope: string;
    project_id: number;
    start_date: string;
    end_date: string;
    asset_id?: number | null;
    device_id?: number | null;
    persist?: boolean;
  },
): Promise<AiSummaryGenerateResponse> {
  try {
    const res = await fetch(`${base}/api/ai/summaries/generate/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const raw = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!res.ok) {
      return {
        summary: null,
        model: null,
        error: formatDrfErrorResponse(res.status, raw),
        persisted: false,
      };
    }
    return raw as AiSummaryGenerateResponse;
  } catch {
    return {
      summary: null,
      model: null,
      error:
        "Network error — could not reach the AI summary service. Check that Django is running and the dev proxy can reach it.",
      persisted: false,
    };
  }
}

export async function explainAlertAi(
  base: string,
  token: string,
  alertId: number,
): Promise<AiAlertExplainResponse> {
  try {
    const res = await fetch(`${base}/api/ai/alerts/${alertId}/explain/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    const raw = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!res.ok) {
      return {
        explanation: null,
        model: null,
        error: formatDrfErrorResponse(res.status, raw),
      };
    }
    return raw as AiAlertExplainResponse;
  } catch {
    return {
      explanation: null,
      model: null,
      error:
        "Network error — could not reach the alert explanation service.",
    };
  }
}

/** OpenAI-backed reading analysis via Django (`/api/ai/analyze/`). */
export async function postAiAnalyzeReadings(
  base: string,
  token: string,
  body: { device_id: number; limit?: number },
): Promise<AiAnalyzeReadingsResponse> {
  try {
    const res = await fetch(`${base}/api/ai/analyze/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const raw = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!res.ok) {
      return {
        analysis: null,
        model: null,
        readings_used: 0,
        error: formatDrfErrorResponse(res.status, raw),
      };
    }
    return raw as AiAnalyzeReadingsResponse;
  } catch {
    return {
      analysis: null,
      model: null,
      readings_used: 0,
      error:
        "Network error — could not reach the AI analyze service. Check that Django is running and the dev proxy can reach it.",
    };
  }
}

const _emptyStructuredError = (error: string): StructuredAnalysisResult => ({
  summary: "",
  data_quality: { status: "poor", notes: "" },
  statistics: [],
  anomalies: [],
  alerts: [],
  trends: [],
  recommendations: [],
  model: "",
  readings_used: 0,
  error,
});

/** Structured JSON analysis via Django + OpenAI (`/api/ai/analyze-structured/`). */
export async function postAiAnalyzeStructured(
  base: string,
  token: string,
  body: { device_id: number; limit?: number; measurement_key?: string },
): Promise<StructuredAnalysisResult> {
  try {
    const res = await fetch(`${base}/api/ai/analyze-structured/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const raw = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return _emptyStructuredError(formatDrfErrorResponse(res.status, raw));
    }
    return raw as unknown as StructuredAnalysisResult;
  } catch {
    return _emptyStructuredError(
      "Network error — could not reach the structured analysis service.",
    );
  }
}

export async function postReportDraftAi(
  base: string,
  token: string,
  body: {
    project_id: number;
    date_from?: string | null;
    date_to?: string | null;
    asset_id?: number | null;
    device_id?: number | null;
    use_premium_model?: boolean;
  },
): Promise<AiReportDraftResponse> {
  try {
    const res = await fetch(`${base}/api/ai/reports/draft/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const raw = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!res.ok) {
      return emptyReportDraftError(formatDrfErrorResponse(res.status, raw));
    }
    return raw as AiReportDraftResponse;
  } catch {
    return emptyReportDraftError(
      "Network error — could not reach the narrative draft service.",
    );
  }
}
