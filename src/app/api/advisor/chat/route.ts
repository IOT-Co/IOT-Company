import type {
  AdvisorContextSource,
  AdvisorStreamEvent,
  ChatMessage,
  ProjectState,
} from "@/lib/advisor/types";
import { fetchAdvisorTenantContext } from "@/lib/advisor/advisorTenantContext";
import { buildAnalytics } from "@/lib/advisor/analytics";
import { buildBOM, computeCostEstimate } from "@/lib/advisor/pricing";
import {
  computeConfidence,
  computeMissingFields,
  computeMonitoringDecision,
  computeNecessityScore,
  computeSystemArchitecture,
  generateClarificationQuestions,
  scoreRecommendations,
} from "@/lib/advisor/ruleEngine";
import { buildAdvisorySystemPrompt, buildExtractionPrompt } from "@/lib/advisor/systemPrompt";
import { auth } from "@/auth";
import { djangoServerBase } from "@/lib/django-api-url";

const OPENAI_API = "https://api.openai.com/v1/chat/completions";

// ---------------------------------------------------------------------------
// Keyword-based state extraction (no API key required)
// ---------------------------------------------------------------------------

function kw(text: string, ...words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function extractStateFromKeywords(messages: ChatMessage[]): Partial<ProjectState> {
  const c = messages.map((m) => m.content).join(" ").toLowerCase();

  let structure_type = "";
  if (kw(c, "embankment dam", "earth dam")) structure_type = "embankment dam";
  else if (kw(c, "dam")) structure_type = "dam";
  else if (kw(c, "retaining wall")) structure_type = "retaining wall";
  else if (kw(c, "bridge")) structure_type = "bridge";
  else if (kw(c, "tunnel")) structure_type = "tunnel";
  else if (kw(c, "building", "high-rise")) structure_type = "building";
  else if (kw(c, "wind turbine")) structure_type = "wind turbine";
  else if (kw(c, "tower")) structure_type = "tower";
  else if (kw(c, "chimney")) structure_type = "chimney";
  else if (kw(c, "pier")) structure_type = "pier";
  else if (kw(c, "slope")) structure_type = "slope";
  else if (kw(c, "foundation")) structure_type = "foundation";
  else if (kw(c, "offshore platform", "jacket")) structure_type = "offshore platform";
  else if (kw(c, "tailings")) structure_type = "tailings dam";
  else if (kw(c, "excavation")) structure_type = "deep excavation";

  let sector = "";
  if (kw(c, "dam", "embankment")) sector = "dam";
  else if (kw(c, "bridge")) sector = "bridges";
  else if (kw(c, "mining", "tailings", "open pit")) sector = "mining";
  else if (kw(c, "marine", "offshore", "port")) sector = "marine";
  else if (kw(c, "tunnel")) sector = "tunnels";
  else if (kw(c, "manufacturing", "factory")) sector = "manufacturing";
  else if (kw(c, "geotechnical", "geotechnic")) sector = "geotechnical";
  else if (kw(c, "infrastructure", "highway", "road")) sector = "infrastructure";

  let location_environment = "";
  if (kw(c, "coastal", "coast")) location_environment = "coastal";
  else if (kw(c, "offshore")) location_environment = "offshore";
  else if (kw(c, "urban", "city")) location_environment = "urban";
  else if (kw(c, "remote", "alpine", "mountain")) location_environment = "remote";
  else if (kw(c, "underground", "subsurface")) location_environment = "underground";
  else if (kw(c, "cold region", "cold climate", "canada", "winter")) location_environment = "cold region";
  else if (kw(c, "saturated", "waterlogged")) location_environment = "saturated ground";

  let project_phase = "";
  if (kw(c, "load test", "load testing")) project_phase = "load testing";
  else if (kw(c, "commission", "commissioning")) project_phase = "commissioning";
  else if (kw(c, "construction")) project_phase = "construction";
  else if (kw(c, "excavation")) project_phase = "excavation";
  else if (kw(c, "design")) project_phase = "design";
  else if (kw(c, "operation and maintenance", "maintenance phase")) project_phase = "operation and maintenance";
  else if (kw(c, "operation", "operational", "long-term")) project_phase = "long-term operation";

  const goals: string[] = [];
  if (kw(c, "pore pressure", "pore water")) goals.push("pore pressure monitoring");
  if (kw(c, "seepage")) goals.push("seepage monitoring");
  if (kw(c, "settlement")) goals.push("settlement monitoring");
  if (kw(c, "slope stability", "landslide")) goals.push("slope stability");
  if (kw(c, "structural health", "structural integrity")) goals.push("structural health monitoring");
  if (kw(c, "lateral displacement", "deflection")) goals.push("lateral displacement monitoring");
  if (kw(c, "strain", "stress", "load")) goals.push("strain / load monitoring");
  if (kw(c, "tilt", "rotation")) goals.push("tilt monitoring");
  if (kw(c, "scour")) goals.push("scour monitoring");
  if (kw(c, "foundation movement", "foundation settlement")) goals.push("foundation movement monitoring");
  const monitoring_goal = goals.join(", ");
  const monitoring_goals = [...goals];

  const primary_risks: string[] = [];
  if (kw(c, "slope failure", "landslide")) primary_risks.push("slope failure");
  if (kw(c, "seepage", "piping")) primary_risks.push("seepage / piping");
  if (kw(c, "uplift")) primary_risks.push("uplift pressure");
  if (kw(c, "overloading", "overload")) primary_risks.push("overloading");
  if (kw(c, "fatigue")) primary_risks.push("fatigue");
  if (kw(c, "subsidence", "settlement")) primary_risks.push("ground subsidence");
  if (kw(c, "flood")) primary_risks.push("flood risk");
  if (kw(c, "liquefaction")) primary_risks.push("liquefaction");
  if (kw(c, "scour")) primary_risks.push("scour");

  const environmental_conditions: string[] = [];
  if (kw(c, "seismic", "earthquake")) environmental_conditions.push("seismic zone");
  if (kw(c, "freeze", "frost", "freeze-thaw")) environmental_conditions.push("freeze-thaw");
  if (kw(c, "cold region", "cold climate", "canada", "winter conditions")) environmental_conditions.push("cold region");
  if (kw(c, "humid", "humidity")) environmental_conditions.push("high humidity");
  if (kw(c, "submerged", "underwater")) environmental_conditions.push("submerged");

  const real_time_required =
    kw(c, "near real time", "real-time", "real time", "continuous monitoring", "live alert", "instant alert")
      ? true
      : kw(c, "periodic", "manual reading", "monthly")
        ? false
        : null;

  const power_available =
    kw(c, "no power", "off-grid", "solar", "battery powered")
      ? false
      : kw(c, "grid power", "mains power", "power is available", "power available")
        ? true
        : kw(c, "power near some areas", "not everywhere", "some areas")
          ? null  // partial — leave as unknown
          : null;

  const connectivity_available =
    kw(c, "no wired", "wireless only", "lorawan", "lte", "nb-iot", "no connectivity", "no cable", "connectivity may be limited", "limited connectivity")
      ? false
      : kw(c, "wired", "ethernet", "fibre", "cable")
        ? true
        : null;

  // Wireless preference
  let wireless_preference = "";
  if (kw(c, "wireless preferred", "wireless technology preferred", "wireless is preferred")) wireless_preference = "preferred";
  else if (kw(c, "wireless required", "must be wireless")) wireless_preference = "required";
  else if (kw(c, "wired only", "wired preferred")) wireless_preference = "wired-only";
  else if (kw(c, "wireless")) wireless_preference = "preferred";

  let project_scale = "";
  if (kw(c, "large", "regional", "multi-site")) project_scale = "large (regional)";
  else if (kw(c, "medium", "site-wide", "campus")) project_scale = "medium (site-wide)";
  else if (kw(c, "small", "single structure", "single point")) project_scale = "small (single structure)";

  let duration = "";
  if (kw(c, "permanent")) duration = "permanent";
  else if (kw(c, "3 year", "three year", "multi-year", "long-term")) duration = "long-term (multi-year)";
  else if (kw(c, "years")) duration = "long-term (multi-year)";
  else if (kw(c, "months", "short-term")) duration = "short-term (months)";

  let budget_sensitivity = "";
  if (kw(c, "cost-sensitive", "tight budget", "low budget", "minimal cost")) budget_sensitivity = "cost-sensitive";
  else if (kw(c, "performance", "best sensor", "no budget")) budget_sensitivity = "performance-first";
  else if (kw(c, "standard budget", "typical budget")) budget_sensitivity = "standard budget";

  // Extract critical zone count
  const zonesMatch = c.match(/(\d+)\s*(?:main\s+)?(?:critical\s+)?(?:zone|section|location|point|monitoring point|span|abutment)/);
  const critical_zones_count = zonesMatch ? parseInt(zonesMatch[1], 10) : null;

  // Extract zones description from numbered lists or named zones
  const zones_description: string[] = [];
  const zoneNamePattern = /(?:zone\s*\d+[\.:]\s*|^\d+\.\s*)(.+?)(?:\n|$)/gim;
  let zm: RegExpExecArray | null;
  const fullText = messages.map((m) => m.content).join("\n");
  while ((zm = zoneNamePattern.exec(fullText)) !== null) {
    const name = zm[1].trim();
    if (name.length > 0 && name.length < 80) zones_description.push(name);
  }

  return {
    structure_type,
    sector,
    location_environment,
    project_phase,
    monitoring_goal,
    monitoring_goals,
    primary_risks,
    environmental_conditions,
    real_time_required,
    power_available,
    connectivity_available,
    wireless_preference,
    project_scale,
    duration,
    budget_sensitivity,
    critical_zones_count,
    zones_description,
  };
}

// ---------------------------------------------------------------------------
// Rule-engine-only response generator (no API key required)
// ---------------------------------------------------------------------------

function buildRuleEngineResponse(
  state: Partial<ProjectState>,
  messages: ChatMessage[],
): string {
  const recs = scoreRecommendations(state);
  const missing = computeMissingFields(state);
  const conf = computeConfidence(state);
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const isFollowUp = messages.filter((m) => m.role === "user").length > 1;

  const contextParts: string[] = [];
  if (state.structure_type) contextParts.push(state.structure_type);
  if (state.sector) contextParts.push(`${state.sector} sector`);
  if (state.project_phase) contextParts.push(`${state.project_phase} phase`);
  if (state.location_environment) contextParts.push(state.location_environment);
  const contextSummary = contextParts.length > 0 ? contextParts.join(", ") : "your project";

  const topSensors = recs.filter((r) => r.score >= 4).sort((a, b) => b.score - a.score);
  const highSensors = recs.filter((r) => r.score >= 7).sort((a, b) => b.score - a.score);
  const q = lastUserMsg.toLowerCase();

  if (q.includes("how many") || q.includes("sensor count") || q.includes("quantity")) {
    if (topSensors.length === 0) {
      return "I need more project details before I can estimate quantities — in particular the structure type, sector, and number of critical monitoring zones. Could you provide those?";
    }
    const zones = state.critical_zones_count ?? 3;
    let response = `Based on ${zones} critical zone${zones !== 1 ? "s" : ""} for ${contextSummary}:\n\n`;
    for (const r of topSensors) {
      response += `${r.sensor}: ${r.quantities.min}–${r.quantities.recommended} units recommended (up to ${r.quantities.advanced} for an advanced program)\n`;
    }
    response += `\nThese are indicative ranges. Final counts depend on zone geometry, spacing requirements, and redundancy policy.`;
    return response;
  }

  if (q.includes("wireless") || q.includes("wired")) {
    const arch = computeSystemArchitecture(state);
    if (state.power_available === false || state.connectivity_available === false) {
      return `For ${contextSummary}, the recommended architecture is ${arch}. LoRaWAN is well-suited for long-range, low-power sensor networks. LTE or NB-IoT provides higher bandwidth where cellular coverage is available. The TESTOGAUGE Web Platform supports all three protocols.`;
    }
    return `For ${contextSummary}, the recommended architecture is ${arch}. Wired (RS-485 / SDI-12) is preferred where power and data quality are paramount — typical in permanent installations. Wireless (LoRaWAN, LTE) suits remote zones or where cabling is impractical.`;
  }

  if (q.includes("missing") || q.includes("what do you need") || q.includes("what else")) {
    if (missing.length === 0) {
      return `All key fields for ${contextSummary} have been captured. The recommendation confidence is ${conf}. You can now ask for a proposal summary or sensor count estimates.`;
    }
    return `To refine recommendations for ${contextSummary}, I still need:\n\n${missing.map((f) => `— ${f}`).join("\n")}\n\nProviding these will improve recommendation confidence from "${conf}" to a higher tier.`;
  }

  if (q.includes("proposal") || q.includes("summary") || q.includes("report")) {
    if (topSensors.length === 0) {
      return "I don't yet have enough project information to generate a proposal summary. Please describe the structure type, sector, monitoring goals, and site conditions first.";
    }
    const zones = state.critical_zones_count ?? 3;
    const decision = computeMonitoringDecision(state);
    const arch = computeSystemArchitecture(state);
    let response = `MONITORING PROGRAM SUMMARY — ${contextSummary.toUpperCase()}\n\n`;
    response += `MONITORING DECISION: ${decision.priority.toUpperCase()} — ${decision.rationale}\n\n`;
    response += `SCOPE: ${state.monitoring_goal || "General structural and geotechnical monitoring"} program covering ${zones} critical zone${zones !== 1 ? "s" : ""}.\n\n`;
    response += `RECOMMENDED INSTRUMENTATION:\n`;
    for (const r of topSensors) {
      response += `  • ${r.sensor} (${r.quantities.recommended} units recommended) — ${r.reason}\n`;
    }
    response += `\nSYSTEM ARCHITECTURE: ${arch}`;
    if (state.real_time_required) {
      response += ` with real-time telemetry via TESTOGAUGE Web Platform.\n`;
    } else {
      response += `.\n`;
    }
    if (missing.length > 0) {
      response += `\nOUTSTANDING INFORMATION: ${missing.join(", ")}.\n`;
    }
    response += `\nCONFIDENCE: ${conf.toUpperCase()}. ${conf === "high" ? "Sufficient project context for a proposal." : "Additional details will improve accuracy."}`;
    return response;
  }

  // General assessment
  if (topSensors.length === 0) {
    const questions: string[] = [];
    if (!state.structure_type) questions.push("What type of structure or geotechnical feature is being monitored?");
    if (!state.project_phase) questions.push("What phase is the project in (construction, commissioning, long-term operation)?");
    if (!state.monitoring_goal) questions.push("What are the primary monitoring objectives or risks?");

    let response = isFollowUp
      ? `Thanks for the additional context. `
      : `To start building your monitoring program recommendation, I have a few questions:\n\n`;

    if (questions.length > 0) {
      response += questions.slice(0, 2).map((qItem, i) => `${i + 1}. ${qItem}`).join("\n");
    } else {
      response += "Could you share more about the site conditions, environmental risks, or specific parameters you need to measure?";
    }
    return response;
  }

  // Main recommendation
  let response = "";
  if (isFollowUp) response += `Thanks — I've updated the analysis with your additional details.\n\n`;

  const decision = computeMonitoringDecision(state);
  response += `MONITORING DECISION: ${decision.priority.toUpperCase()} — ${decision.rationale}\n\n`;

  response += `PROJECT UNDERSTANDING: For ${contextSummary}, the monitoring program should focus on `;
  response += highSensors.length > 0
    ? highSensors.map((r) => r.sensor.toLowerCase()).join(" and ")
    : topSensors.slice(0, 2).map((r) => r.sensor.toLowerCase()).join(" and ");
  if (state.monitoring_goal) response += ` to address ${state.monitoring_goal}`;
  response += ".\n\n";

  response += `RECOMMENDED SENSORS:\n`;
  for (const r of topSensors) {
    response += `${r.sensor} — ${r.reason}.\n`;
  }

  const zones = state.critical_zones_count ?? 3;
  response += `\nQUANTITY GUIDANCE: Based on ${zones} critical zone${zones !== 1 ? "s" : ""}, minimum deployments are `;
  response += topSensors.map((r) => `${r.quantities.min}–${r.quantities.recommended} ${r.sensor.toLowerCase()}${r.quantities.recommended !== 1 ? "s" : ""}`).join(", ");
  response += ". See the panel on the right for the full breakdown.\n";

  const arch = computeSystemArchitecture(state);
  response += `\nSYSTEM ARCHITECTURE: ${arch}.\n`;

  if (missing.length > 0) {
    response += `\nMISSING INFORMATION: To refine this recommendation, please provide — ${missing.slice(0, 4).join(", ")}.`;
  }

  return response;
}

// ---------------------------------------------------------------------------
// OpenAI extraction (gpt-4o-mini)
// ---------------------------------------------------------------------------

async function runExtraction(
  apiKey: string,
  messages: ChatMessage[],
): Promise<Partial<ProjectState>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);
  try {
    const res = await fetch(OPENAI_API, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        max_tokens: 1600,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: buildExtractionPrompt(messages) }],
      }),
    });
    if (!res.ok) return {};
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content ?? "";
    return JSON.parse(raw) as Partial<ProjectState>;
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// OpenAI advisory stream (gpt-4o)
// ---------------------------------------------------------------------------

async function runAdvisoryStream(
  apiKey: string,
  messages: ChatMessage[],
  tenantAugment: string | null,
  signal?: AbortSignal,
): Promise<Response> {
  const system =
    tenantAugment && tenantAugment.trim().length > 0
      ? `${buildAdvisorySystemPrompt()}

---
TENANT LIVE CONTEXT (from the user's dashboard API; supplemental only — prefer the chat and do not contradict explicit user statements):
${tenantAugment.trim()}`
      : buildAdvisorySystemPrompt();
  return fetch(OPENAI_API, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o",
      temperature: 0.1,
      max_tokens: 4000,       // full 15-section response with zone-based design + scenario comparison
      frequency_penalty: 0.1,
      presence_penalty: 0.05,
      stream: true,
      messages: [
        { role: "system", content: system },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });
}

// ---------------------------------------------------------------------------
// SSE helpers
// ---------------------------------------------------------------------------

function makeSseStream(
  fn: (send: (ev: AdvisorStreamEvent) => void) => Promise<void>,
): Response {
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (ev: AdvisorStreamEvent) =>
        controller.enqueue(enc.encode(`data: ${JSON.stringify(ev)}\n\n`));
      try {
        await fn(send);
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : "Unknown error" });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

function advisorMetaSources(
  hasOpenAI: boolean,
  tenant: { djangoInsights: boolean; djangoAssistant: boolean },
): AdvisorContextSource[] {
  const out: AdvisorContextSource[] = hasOpenAI ? ["openai"] : ["rules"];
  if (tenant.djangoInsights) out.push("django_insights");
  if (tenant.djangoAssistant) out.push("django_assistant");
  return out;
}

export async function POST(req: Request): Promise<Response> {
  const session = await auth();
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  let body: {
    messages?: ChatMessage[];
    projectState?: Partial<ProjectState>;
    projectId?: string | number | null;
  };
  try {
    body = (await req.json()) as {
      messages?: ChatMessage[];
      projectState?: Partial<ProjectState>;
      projectId?: string | number | null;
    };
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { messages, projectState: existingState = {}, projectId } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: "messages must be a non-empty array" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const djangoToken = session?.accessToken;
  const djangoBase = djangoServerBase();
  const lastUserMsg =
    [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  let tenantAugment: string | null = null;
  const tenantSources = {
    djangoInsights: false,
    djangoAssistant: false,
  };
  if (djangoBase && djangoToken) {
    const ctx = await fetchAdvisorTenantContext(
      djangoBase,
      djangoToken,
      projectId != null && projectId !== ""
        ? String(projectId)
        : undefined,
      lastUserMsg,
      { includeAssistant: Boolean(apiKey) },
    );
    tenantAugment = ctx.augmentText;
    tenantSources.djangoInsights = ctx.sources.djangoInsights;
    tenantSources.djangoAssistant = ctx.sources.djangoAssistant;
  }

  // ---------------------------------------------------------------------------
  // No API key → rule-engine-only mode
  // ---------------------------------------------------------------------------
  if (!apiKey) {
    return makeSseStream(async (send) => {
      send({
        type: "meta",
        sources: advisorMetaSources(false, tenantSources),
      });
      // Layer 1: Extract
      const extracted = extractStateFromKeywords(messages);
      const merged: Partial<ProjectState> = { ...existingState, ...extracted };

      // Layer 3: Rule engine
      const recommendations = scoreRecommendations(merged);
      const confidence = computeConfidence(merged);
      const missingFields = computeMissingFields(merged);

      // Layer 2: Clarification (before advisory text)
      const clarificationQuestions = generateClarificationQuestions(merged, confidence);
      if (clarificationQuestions.length > 0) {
        send({ type: "clarification", questions: clarificationQuestions });
      }

      // Layer 4: Analytics + monitoring decision
      const analytics = buildAnalytics(merged, recommendations);
      const monitoringDecision = computeMonitoringDecision(merged);
      const systemArchitecture = computeSystemArchitecture(merged);

      // Layer 5: Advisory text (stream word-by-word)
      let responseText = buildRuleEngineResponse(merged, messages);
      if (tenantAugment?.trim()) {
        responseText = `From your current dashboard data:\n${tenantAugment.trim()}\n\n---\n\n${responseText}`;
      }
      const words = responseText.split(" ");
      for (let i = 0; i < words.length; i++) {
        const chunk = (i === 0 ? "" : " ") + words[i];
        send({ type: "delta", text: chunk });
        await new Promise((r) => setTimeout(r, 18));
      }

      // Pricing + BOM
      const bom = buildBOM(recommendations);
      const costEstimate = computeCostEstimate(recommendations);
      const necessityScore = computeNecessityScore(merged);

      send({ type: "bom", necessityScore, bom, costEstimate });
      send({ type: "analytics", analytics, monitoringDecision, systemArchitecture });
      send({ type: "state", projectState: merged, recommendations, confidence, missingFields });
      send({ type: "done" });
    });
  }

  // ---------------------------------------------------------------------------
  // Full AI mode (OpenAI key present)
  // ---------------------------------------------------------------------------
  return makeSseStream(async (send) => {
    send({
      type: "meta",
      sources: advisorMetaSources(true, tenantSources),
    });
    // Layer 1: Extract (LLM) + stream advisory in parallel (60 s hard timeout on stream)
    const streamController = new AbortController();
    const streamTimer = setTimeout(() => streamController.abort(), 45_000);
    let advisoryRes: Response;
    let extractedState: Partial<ProjectState>;
    try {
      [extractedState, advisoryRes] = await Promise.all([
        runExtraction(apiKey, messages),
        runAdvisoryStream(apiKey, messages, tenantAugment, streamController.signal),
      ]);
    } finally {
      clearTimeout(streamTimer);
    }

    // Layer 3: Rule engine on merged state
    const merged: Partial<ProjectState> = { ...existingState, ...extractedState };
    const recommendations = scoreRecommendations(merged);
    const confidence = computeConfidence(merged);
    const missingFields = computeMissingFields(merged);

    // Layer 2: Clarification (emit before advisory text reaches client)
    const clarificationQuestions = generateClarificationQuestions(merged, confidence);
    if (clarificationQuestions.length > 0) {
      send({ type: "clarification", questions: clarificationQuestions });
    }

    // Layer 4: Analytics + decision (computed; emitted after text)
    const analytics = buildAnalytics(merged, recommendations);
    const monitoringDecision = computeMonitoringDecision(merged);
    const systemArchitecture = computeSystemArchitecture(merged);

    // Layer 5: Stream advisory text from OpenAI
    if (!advisoryRes.ok) {
      const errBody = await advisoryRes.text().catch(() => "");
      const userMsg =
        advisoryRes.status === 429
          ? "AI service rate-limited — showing local rule-engine analysis below."
          : advisoryRes.status === 401
            ? "AI service authentication failed (check OPENAI_API_KEY) — showing local rule-engine analysis below."
            : `AI service error (${advisoryRes.status}${errBody ? `: ${errBody.slice(0, 120)}` : ""}) — showing local rule-engine analysis below.`;
      send({ type: "error", message: userMsg });

      // Fallback: stream the rule-engine response so the user gets a useful answer
      const fallback = buildRuleEngineResponse(merged, messages);
      const words = fallback.split(" ");
      for (let i = 0; i < words.length; i++) {
        send({ type: "delta", text: (i === 0 ? "" : " ") + words[i] });
        await new Promise((r) => setTimeout(r, 18));
      }

      const bom = buildBOM(recommendations);
      const costEstimate = computeCostEstimate(recommendations);
      const necessityScore = computeNecessityScore(merged);
      send({ type: "bom", necessityScore, bom, costEstimate });
      send({ type: "analytics", analytics, monitoringDecision, systemArchitecture });
      send({ type: "state", projectState: merged, recommendations, confidence, missingFields });
      send({ type: "done" });
      return;
    }

    const reader = advisoryRes.body?.getReader();
    const decoder = new TextDecoder();
    let lineBuffer = "";

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split("\n");
        lineBuffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload) as {
              choices?: Array<{ delta?: { content?: string } }>;
            };
            const text = parsed.choices?.[0]?.delta?.content;
            if (text) send({ type: "delta", text });
          } catch {
            // skip malformed chunks
          }
        }
      }
    }

    // Pricing + BOM
    const bom = buildBOM(recommendations);
    const costEstimate = computeCostEstimate(recommendations);
    const necessityScore = computeNecessityScore(merged);

    send({ type: "bom", necessityScore, bom, costEstimate });
    send({ type: "analytics", analytics, monitoringDecision, systemArchitecture });
    send({ type: "state", projectState: merged, recommendations, confidence, missingFields });
    send({ type: "done" });
  });
}
