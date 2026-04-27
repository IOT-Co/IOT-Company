"use client";

import type {
  AnalyticsResult,
  BomItem,
  ClarificationQuestion,
  CostEstimate,
  MonitoringDecision,
  NecessityScore,
  ProjectState,
  SensorRecommendation,
} from "@/lib/advisor/types";
import { formatUSD } from "@/lib/advisor/pricing";
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Info } from "lucide-react";
import { useState } from "react";

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

function scoreBarColor(s: number): string {
  if (s >= 7) return "bg-emerald-500/70";
  if (s >= 4) return "bg-amber-400/70";
  return "bg-muted/30";
}

function scoreTextColor(s: number): string {
  if (s >= 7) return "text-emerald-700";
  if (s >= 4) return "text-amber-700";
  return "text-muted";
}

const SCORE_WIDTH: Record<number, string> = {
  0: "w-0", 1: "w-[10%]", 2: "w-[20%]", 3: "w-[30%]",
  4: "w-[40%]", 5: "w-1/2", 6: "w-[60%]", 7: "w-[70%]",
  8: "w-[80%]", 9: "w-[90%]", 10: "w-full",
};

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-border/40 bg-surface/80 ${className}`}>
      {children}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/70">
      {children}
    </p>
  );
}

function Collapsible({
  label,
  defaultOpen = false,
  children,
}: {
  label: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-foreground/90 hover:text-foreground transition-colors"
      >
        <span>{label}</span>
        {open
          ? <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          : <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1. DECISION SUMMARY — top card, visible always
// ---------------------------------------------------------------------------

const DECISION_STYLES: Record<MonitoringDecision["priority"], string> = {
  "strongly recommended": "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  "recommended":          "border-accent/40      bg-accent/15      text-accent",
  "optional":             "border-border/40      bg-surface/60     text-muted-foreground",
};

const SCORE_LABEL_COLORS: Record<NecessityScore["label"], string> = {
  "strongly recommended": "text-emerald-700",
  "recommended":          "text-accent",
  "optional":             "text-amber-700",
  "not needed":           "text-muted-foreground",
};

const NECESSITY_WIDTH: Record<number, string> = {
  0: "w-0", 1: "w-[10%]", 2: "w-[20%]", 3: "w-[30%]",
  4: "w-[40%]", 5: "w-1/2", 6: "w-[60%]", 7: "w-[70%]",
  8: "w-[80%]", 9: "w-[90%]", 10: "w-full",
};

function DecisionSummaryCard({
  decision,
  necessityScore,
  architecture,
  analytics,
}: {
  decision: MonitoringDecision;
  necessityScore: NecessityScore | null;
  architecture: string | null;
  analytics: AnalyticsResult | null;
}) {
  const pct = necessityScore?.total ?? 0;
  const barFill =
    pct >= 80 ? "bg-emerald-500/70" : pct >= 60 ? "bg-accent/70" : pct >= 30 ? "bg-amber-400/70" : "bg-muted/30";

  // Top 3 risks sorted by severity
  const topRisks = analytics?.risk
    .slice()
    .sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a.severity] - order[b.severity];
    })
    .slice(0, 3) ?? [];

  const severityColor = (s: "low" | "medium" | "high") =>
    s === "high" ? "text-red-600" : s === "medium" ? "text-amber-700" : "text-emerald-700";

  return (
    <Card className="overflow-hidden">
      {/* Decision badge */}
      <div className="px-4 pt-4 pb-3">
        <SectionLabel>Monitoring Decision</SectionLabel>
        <div className={`mt-2 inline-flex items-center rounded-lg border px-3 py-1.5 ${DECISION_STYLES[decision.priority]}`}>
          <span className="text-sm font-bold capitalize">{decision.priority}</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{decision.rationale}</p>
      </div>

      {/* Necessity score */}
      {necessityScore && (
        <div className="border-t border-border/30 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <SectionLabel>Necessity Score</SectionLabel>
            <span className={`text-xs font-bold capitalize ${SCORE_LABEL_COLORS[necessityScore.label]}`}>
              {necessityScore.label}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-3xl font-black tabular-nums text-foreground">{pct}</span>
            <div className="flex-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/40">
                <div className={`h-full rounded-full transition-all duration-700 ${barFill} ${NECESSITY_WIDTH[Math.min(10, Math.round(pct / 10))]}`} />
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">{necessityScore.explanation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Key risks */}
      {topRisks.length > 0 && (
        <div className="border-t border-border/30 px-4 py-3">
          <SectionLabel>Key Risks</SectionLabel>
          <ul className="mt-2 space-y-1.5">
            {topRisks.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-xs">
                <span className={`mt-0.5 shrink-0 font-bold uppercase text-[8px] ${severityColor(r.severity)}`}>
                  {r.severity}
                </span>
                <span className="text-muted-foreground leading-snug">{r.scenario}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Architecture */}
      {architecture && (
        <div className="border-t border-border/30 px-4 py-3">
          <SectionLabel>Recommended Architecture</SectionLabel>
          <p className="mt-1.5 text-xs font-medium text-foreground leading-snug">{architecture}</p>
        </div>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// 2. SENSOR RECOMMENDATIONS
// ---------------------------------------------------------------------------

function SensorCard({ r }: { r: SensorRecommendation }) {
  const confLabel: Record<string, string> = {
    high: "bg-emerald-500/15 text-emerald-800 border-emerald-500/30",
    medium: "bg-amber-500/15 text-amber-900 border-amber-500/30",
    low: "bg-surface text-muted-foreground border-border/40",
  };
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-foreground">{r.sensor}</span>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-sm font-black tabular-nums ${scoreTextColor(r.score)}`}>
            {r.score}/10
          </span>
          <span className={`rounded-full border px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide ${confLabel[r.confidence]}`}>
            {r.confidence}
          </span>
        </div>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-border/30">
        <div className={`h-full rounded-full transition-all duration-700 ${scoreBarColor(r.score)} ${SCORE_WIDTH[r.score] ?? "w-0"}`} />
      </div>
      <p className="text-[11px] leading-snug text-muted-foreground">{r.reason}</p>
    </div>
  );
}

function SensorRecommendationsCard({ recommendations }: { recommendations: SensorRecommendation[] }) {
  const ranked = [...recommendations].filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
  return (
    <Card>
      <div className="px-4 pt-4 pb-2">
        <SectionLabel>Sensor Recommendations</SectionLabel>
      </div>
      {ranked.length === 0 ? (
        <p className="px-4 pb-4 text-xs text-muted-foreground">Recommendations appear as you describe your project.</p>
      ) : (
        <div className="divide-y divide-border/20">
          {ranked.map((r) => (
            <div key={r.sensor} className="px-4 py-3">
              <SensorCard r={r} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// 3. QUANTITY ESTIMATES
// ---------------------------------------------------------------------------

function QuantityTier({
  label,
  qty,
  highlight,
}: {
  label: string;
  qty: number;
  highlight: boolean;
}) {
  return (
    <div
      className={`rounded-lg border p-2.5 text-center ${
        highlight
          ? "border-accent/35 bg-accent/12 ring-1 ring-accent/20"
          : "border-border/30 bg-surface/60"
      }`}
    >
      <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className={`mt-1 text-lg font-black tabular-nums ${highlight ? "text-accent" : "text-foreground"}`}>
        {qty}
      </p>
    </div>
  );
}

function QuantityCard({
  recommendations,
  zoneCount,
}: {
  recommendations: SensorRecommendation[];
  zoneCount: number | null;
}) {
  const relevant = [...recommendations].filter((r) => r.score >= 4).sort((a, b) => b.score - a.score);
  if (relevant.length === 0) return null;

  return (
    <Card>
      <div className="px-4 pt-4 pb-2">
        <SectionLabel>Quantity Estimates</SectionLabel>
        {zoneCount != null && (
          <p className="mt-0.5 text-[10px] text-muted-foreground">
            Based on {zoneCount} zone{zoneCount !== 1 ? "s" : ""} · Recommended tier highlighted
          </p>
        )}
      </div>
      <div className="divide-y divide-border/20">
        {relevant.map((r) => (
          <div key={r.sensor} className="px-4 py-3">
            <p className="mb-2 text-xs font-semibold text-foreground">{r.sensor}</p>
            <div className="grid grid-cols-3 gap-2">
              <QuantityTier label="Min" qty={r.quantities.min} highlight={false} />
              <QuantityTier label="Recommended" qty={r.quantities.recommended} highlight={true} />
              <QuantityTier label="Advanced" qty={r.quantities.advanced} highlight={false} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// 4. COST ESTIMATE
// ---------------------------------------------------------------------------

function CostCard({ estimate }: { estimate: CostEstimate }) {
  return (
    <Card>
      <div className="px-4 pt-4 pb-2">
        <SectionLabel>Cost Estimate</SectionLabel>
      </div>
      <div className="grid grid-cols-3 gap-2 px-4 pb-4">
        {(
          [
            ["Min",         estimate.min,         false],
            ["Recommended", estimate.recommended, true ],
            ["Advanced",    estimate.advanced,    false],
          ] as [string, number, boolean][]
        ).map(([label, val, highlight]) => (
          <div
            key={label}
            className={`rounded-lg border p-3 text-center ${
              highlight
                ? "border-accent/35 bg-accent/12 ring-1 ring-accent/20"
                : "border-border/30 bg-surface/60"
            }`}
          >
            <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
            <p className={`mt-1 text-sm font-black tabular-nums ${highlight ? "text-accent" : "text-foreground"}`}>
              {formatUSD(val)}
            </p>
          </div>
        ))}
      </div>
      <div className="border-t border-border/20 px-4 py-3">
        <p className="text-[10px] leading-relaxed text-muted-foreground">{estimate.note}</p>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// 5. BOM — collapsible
// ---------------------------------------------------------------------------

function BOMSection({ items }: { items: BomItem[] }) {
  if (items.length === 0) return null;
  return (
    <Card className="overflow-hidden">
      <Collapsible label="Bill of Materials">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border/30 text-left">
                <th className="pb-2 text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Sensor</th>
                <th className="pb-2 text-center text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Qty</th>
                <th className="pb-2 text-right text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Unit</th>
                <th className="pb-2 text-right text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {items.map((item) => (
                <tr key={item.sensor}>
                  <td className="py-2 font-semibold text-foreground">{item.sensor}</td>
                  <td className="py-2 text-center tabular-nums font-bold text-foreground">{item.quantity}</td>
                  <td className="py-2 text-right tabular-nums text-muted-foreground text-[10px]">
                    {formatUSD(item.unitPrice.min)}–{formatUSD(item.unitPrice.max)}
                  </td>
                  <td className="py-2 text-right tabular-nums font-bold text-accent">
                    {formatUSD(item.totalPrice.min)}–{formatUSD(item.totalPrice.max)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          Industry price estimates · Recommended quantities. Request a formal quote for project pricing.
        </p>
      </Collapsible>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// 6. ENGINEERING ANALYSIS — collapsible
// ---------------------------------------------------------------------------

function RiskBadge({ severity }: { severity: "low" | "medium" | "high" }) {
  const styles = {
    high: "bg-red-500/15 text-red-700 border-red-500/30",
    medium: "bg-amber-500/15 text-amber-900 border-amber-500/30",
    low: "bg-emerald-500/15 text-emerald-800 border-emerald-500/30",
  };
  return (
    <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wide ${styles[severity]}`}>
      {severity}
    </span>
  );
}

function EngineeringAnalysisSection({ analytics }: { analytics: AnalyticsResult }) {
  return (
    <Card className="overflow-hidden divide-y divide-border/20">
      <div className="px-4 pt-4 pb-2">
        <SectionLabel>Engineering Analysis</SectionLabel>
      </div>

      {/* Risk Analysis */}
      <Collapsible label="Risk Analysis" defaultOpen>
        <ul className="space-y-3">
          {analytics.risk.map((r, i) => (
            <li key={i} className="space-y-1">
              <div className="flex items-start gap-2">
                <RiskBadge severity={r.severity} />
                <p className="text-xs font-semibold text-foreground leading-snug">{r.scenario}</p>
              </div>
              <p className="ml-[38px] text-[11px] leading-relaxed text-muted-foreground">{r.consequence}</p>
            </li>
          ))}
        </ul>
      </Collapsible>

      {/* Deployment Plan */}
      <Collapsible label="Deployment Plan">
        <div className="space-y-3">
          {analytics.deployment.map((d) => (
            <div key={d.phase} className="flex gap-3">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-[9px] font-bold text-accent">
                {d.phase}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-foreground">{d.title}</p>
                <ul className="mt-1 space-y-1">
                  {d.actions.map((a, i) => (
                    <li key={i} className="flex gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-muted/40" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Collapsible>

      {/* ROI */}
      <Collapsible label="ROI Justification">
        <ul className="space-y-2">
          {analytics.roi.map((r, i) => (
            <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/50" />
              {r.point}
            </li>
          ))}
        </ul>
      </Collapsible>

      {/* Data Strategy */}
      <Collapsible label="Data Strategy">
        <div className="space-y-2">
          <div className="rounded-lg border border-border/30 bg-surface/50 px-3 py-2">
            <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Sampling</p>
            <p className="mt-1 text-xs font-medium text-foreground">{analytics.data_strategy.sampling_frequency}</p>
          </div>
          <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Alert Thresholds</p>
          <ul className="space-y-1.5">
            {analytics.data_strategy.alert_concepts.map((a, i) => (
              <li key={i} className="flex gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-muted/40" />
                {a}
              </li>
            ))}
          </ul>
        </div>
      </Collapsible>

      {/* Failure Risks */}
      {analytics.failure_points.length > 0 && (
        <Collapsible label="Failure Risks">
          <ul className="space-y-1.5">
            {analytics.failure_points.map((f, i) => (
              <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-700/70" />
                {f}
              </li>
            ))}
          </ul>
        </Collapsible>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// 7. PROJECT CONTEXT — compact
// ---------------------------------------------------------------------------

const CONTEXT_FIELDS: Array<[keyof ProjectState, string]> = [
  ["structure_type",   "Structure"],
  ["sector",           "Sector"],
  ["project_phase",    "Phase"],
  ["location_environment", "Location"],
  ["duration",         "Duration"],
  ["budget_range",     "Budget"],
];

function ProjectContextCard({ state }: { state: Partial<ProjectState> }) {
  const filled = CONTEXT_FIELDS.filter(
    ([key]) => typeof state[key] === "string" && (state[key] as string).trim() !== "",
  );
  const risks = state.primary_risks ?? [];
  const goals = state.monitoring_goals ?? [];

  const hasContent = filled.length > 0 || risks.length > 0 || goals.length > 0 ||
    state.critical_zones_count != null;

  if (!hasContent) {
    return (
      <Card>
        <div className="px-4 py-4">
          <SectionLabel>Project Context</SectionLabel>
          <p className="mt-2 text-xs text-muted-foreground">
            Start chatting — the advisor will extract project details automatically.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <Collapsible label="Project Context">
        <div className="space-y-3">
          {filled.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {filled.map(([key, label]) => (
                <div key={key}>
                  <dt className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 text-xs font-medium text-foreground">{state[key] as string}</dd>
                </div>
              ))}
              {state.critical_zones_count != null && (
                <div>
                  <dt className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Zones</dt>
                  <dd className="mt-0.5 text-xs font-bold text-foreground">{state.critical_zones_count}</dd>
                </div>
              )}
            </dl>
          )}
          {risks.length > 0 && (
            <div>
              <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Identified Risks</p>
              <div className="flex flex-wrap gap-1.5">
                {risks.map((r) => (
                  <span key={r} className="rounded-full border border-red-500/20 bg-red-500/8 px-2 py-0.5 text-[10px] font-medium text-red-700">
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}
          {goals.length > 0 && (
            <div>
              <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Monitoring Goals</p>
              <div className="flex flex-wrap gap-1.5">
                {goals.map((g) => (
                  <span key={g} className="rounded-full border border-accent/20 bg-accent/8 px-2 py-0.5 text-[10px] font-medium text-accent">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </Collapsible>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// 8. MISSING INPUTS / CLARIFICATION
// ---------------------------------------------------------------------------

function MissingInputsCard({
  missingFields,
  confidence,
  clarificationQuestions,
}: {
  missingFields: string[];
  confidence: "high" | "medium" | "low" | null;
  clarificationQuestions: ClarificationQuestion[];
}) {
  const allDone = missingFields.length === 0 && confidence === "high" && clarificationQuestions.length === 0;

  if (allDone) {
    return (
      <Card>
        <div className="flex items-center gap-2.5 px-4 py-3">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <p className="text-xs font-semibold text-emerald-800">All key fields captured</p>
        </div>
      </Card>
    );
  }

  if (missingFields.length === 0 && clarificationQuestions.length === 0) return null;

  return (
    <Card>
      <div className="px-4 pt-4 pb-2">
        <SectionLabel>Missing Information</SectionLabel>
        {confidence && (
          <span className={`mt-1 inline-block text-[9px] font-bold uppercase tracking-wide ${
            confidence === "high" ? "text-emerald-700" : confidence === "medium" ? "text-amber-700" : "text-muted-foreground"
          }`}>
            Confidence: {confidence}
          </span>
        )}
      </div>

      {missingFields.length > 0 && (
        <ul className="px-4 pb-3 space-y-2">
          {missingFields.map((f) => (
            <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400/60" />
              {f}
            </li>
          ))}
        </ul>
      )}

      {clarificationQuestions.length > 0 && (
        <div className="border-t border-border/20 px-4 py-3">
          <p className="mb-2 text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Answer in chat to improve accuracy</p>
          <ol className="space-y-2">
            {clarificationQuestions.map((q, i) => (
              <li key={q.id} className="flex gap-2.5">
                <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-bold ${
                  q.priority === "critical" ? "bg-amber-500/20 text-amber-900" : "bg-muted/20 text-muted-foreground"
                }`}>
                  {i + 1}
                </span>
                <p className="text-[11px] leading-relaxed text-foreground">{q.question}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="border-t border-border/20 px-4 py-3">
        <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <Info className="h-3 w-3 shrink-0 text-amber-700/70" />
          Provide these details in chat to reach high-confidence recommendations.
        </p>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------

export function AdvisorSidePanel({
  projectState,
  recommendations,
  confidence,
  missingFields,
  analytics,
  monitoringDecision,
  systemArchitecture,
  clarificationQuestions,
  necessityScore,
  bom,
  costEstimate,
}: {
  projectState: Partial<ProjectState>;
  recommendations: SensorRecommendation[];
  confidence: "high" | "medium" | "low" | null;
  missingFields: string[];
  analytics: AnalyticsResult | null;
  monitoringDecision: MonitoringDecision | null;
  systemArchitecture: string | null;
  clarificationQuestions: ClarificationQuestion[];
  necessityScore: NecessityScore | null;
  bom: BomItem[];
  costEstimate: CostEstimate | null;
}) {
  const hasDecision = monitoringDecision !== null;
  const hasRecommendations = recommendations.some((r) => r.score > 0);
  const hasQuantities = recommendations.some((r) => r.score >= 4);
  const hasCost = costEstimate !== null && costEstimate.recommended > 0;
  const hasBom = bom.length > 0;
  const hasAnalytics = analytics !== null;

  // Empty state
  if (!hasDecision && !hasRecommendations) {
    return (
      <div className="space-y-4">
        <ProjectContextCard state={projectState} />
        <MissingInputsCard
          missingFields={missingFields}
          confidence={confidence}
          clarificationQuestions={clarificationQuestions}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. Decision Summary — always first */}
      {hasDecision && (
        <DecisionSummaryCard
          decision={monitoringDecision!}
          necessityScore={necessityScore}
          architecture={systemArchitecture}
          analytics={analytics}
        />
      )}

      {/* 2. Sensor Recommendations */}
      {hasRecommendations && (
        <SensorRecommendationsCard recommendations={recommendations} />
      )}

      {/* 3. Quantities */}
      {hasQuantities && (
        <QuantityCard
          recommendations={recommendations}
          zoneCount={projectState.critical_zones_count ?? null}
        />
      )}

      {/* 4. Cost */}
      {hasCost && <CostCard estimate={costEstimate!} />}

      {/* 5. BOM (collapsible) */}
      {hasBom && <BOMSection items={bom} />}

      {/* 6. Engineering Analysis (collapsible) */}
      {hasAnalytics && <EngineeringAnalysisSection analytics={analytics!} />}

      {/* 7. Project Context (collapsible) */}
      <ProjectContextCard state={projectState} />

      {/* 8. Missing Inputs */}
      <MissingInputsCard
        missingFields={missingFields}
        confidence={confidence}
        clarificationQuestions={clarificationQuestions}
      />
    </div>
  );
}
