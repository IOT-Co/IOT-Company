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
import { CheckCircle2, ChevronDown, ChevronRight, Info } from "lucide-react";
import { useState } from "react";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function scoreColor(s: number): string {
  if (s >= 7) return "text-emerald-400";
  if (s >= 4) return "text-amber-400";
  return "text-muted";
}

function barColor(s: number): string {
  if (s >= 7) return "bg-emerald-500/70";
  if (s >= 4) return "bg-amber-400/70";
  return "bg-muted/30";
}

const SCORE_WIDTH: Record<number, string> = {
  0: "w-0", 1: "w-[10%]", 2: "w-[20%]", 3: "w-[30%]",
  4: "w-[40%]", 5: "w-1/2", 6: "w-[60%]", 7: "w-[70%]",
  8: "w-[80%]", 9: "w-[90%]", 10: "w-full",
};

function confidenceStyle(level: "high" | "medium" | "low"): string {
  if (level === "high") return "border-emerald-500/30 bg-emerald-500/15 text-emerald-400 font-bold";
  if (level === "medium") return "border-amber-400/30 bg-amber-400/15 text-amber-400 font-bold";
  return "border-border/50 bg-surface/80 text-muted-foreground font-semibold";
}

function ConfidenceBadge({ level }: { level: "high" | "medium" | "low" }) {
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide ${confidenceStyle(level)}`}>
      {level}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Shared card shell
// ---------------------------------------------------------------------------

function PanelCard({
  eyebrow,
  title,
  children,
  accent,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-xl border transition-all duration-200 ${
      accent 
        ? "border-amber-400/25 bg-gradient-to-br from-amber-400/8 via-surface to-surface shadow-md shadow-amber-400/5" 
        : "border-border/40 bg-gradient-to-br from-surface/80 to-elevated/40 shadow-sm hover:shadow-md hover:border-border/60"
    }`}>
      <div className="border-b border-border/30 px-5 py-4 bg-gradient-to-b from-surface/60 to-transparent">
        <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/70">
          {eyebrow}
        </p>
        <h3 className="mt-2 font-display text-sm font-bold text-foreground">
          {title}
        </h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Collapsible section within a card
// ---------------------------------------------------------------------------

function CollapsibleSection({
  label,
  children,
  defaultOpen = false,
}: {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-border/30 pt-4 mt-4 first:border-0 first:pt-0 first:mt-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left transition-all duration-200 hover:text-foreground"
      >
        <span className="text-sm font-bold text-foreground/90">{label}</span>
        <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-accent/5 transition-all duration-300">
          {open
            ? <ChevronDown className="h-4 w-4 text-accent/70" />
            : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        </div>
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Monitoring decision card
// ---------------------------------------------------------------------------

function monitoringDecisionStyle(priority: MonitoringDecision["priority"]) {
  if (priority === "strongly recommended") return "border-emerald-500/30 bg-emerald-500/15 text-emerald-400";
  if (priority === "recommended") return "border-accent/30 bg-accent/15 text-accent";
  return "border-border/30 bg-surface/80 text-muted";
}

function MonitoringDecisionCard({
  decision,
  architecture,
}: {
  decision: MonitoringDecision;
  architecture: string | null;
}) {
  return (
    <PanelCard eyebrow="Engineering Assessment" title="Monitoring Decision">
      <div className={`rounded-lg border px-4 py-3 font-medium transition-all ${monitoringDecisionStyle(decision.priority)}`}>
        <p className="text-[8px] font-bold uppercase tracking-widest opacity-70">Priority</p>
        <p className="mt-1.5 text-sm font-bold capitalize">{decision.priority}</p>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{decision.rationale}</p>
      {architecture && (
        <div className="mt-4 rounded-lg border border-border/30 bg-surface/60 px-4 py-3">
          <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Recommended Architecture</p>
          <p className="text-xs text-foreground font-medium">{architecture}</p>
        </div>
      )}
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Clarification questions card
// ---------------------------------------------------------------------------

function ClarificationCard({ questions }: { questions: ClarificationQuestion[] }) {
  if (questions.length === 0) return null;
  return (
    <PanelCard eyebrow="Additional Information" title="Questions Needed" accent>
      <p className="mb-4 text-xs text-muted-foreground font-medium">
        Answering these questions will unlock higher-confidence recommendations.
      </p>
      <ol className="space-y-3">
        {questions.map((q, i) => (
          <li key={q.id} className="flex gap-3">
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8px] font-bold font-mono ${q.priority === "critical" ? "bg-amber-400/25 text-amber-400" : "bg-muted/20 text-muted-foreground"}`}>
              {i + 1}
            </span>
            <p className="text-xs leading-relaxed text-foreground mt-px">{q.question}</p>
          </li>
        ))}
      </ol>
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Analytics card
// ---------------------------------------------------------------------------

function severityStyle(s: "low" | "medium" | "high"): string {
  if (s === "high") return "border-red-500/30 bg-red-500/15 text-red-400 font-bold";
  if (s === "medium") return "border-amber-400/30 bg-amber-400/15 text-amber-400 font-bold";
  return "border-emerald-500/30 bg-emerald-500/15 text-emerald-400 font-bold";
}

function AnalyticsCard({ analytics }: { analytics: AnalyticsResult }) {
  return (
    <PanelCard eyebrow="Advisory Intelligence" title="Analytics">
      {/* Risk analysis */}
      <CollapsibleSection label="🚨 Risk Analysis" defaultOpen>
        <ul className="space-y-3">
          {analytics.risk.map((r, i) => (
            <li key={i} className="space-y-1">
              <div className="flex items-start gap-2.5">
                <span className={`mt-0.5 shrink-0 rounded text-[7px] font-bold uppercase px-2 py-1 ${severityStyle(r.severity)}`}>
                  {r.severity}
                </span>
                <p className="text-xs font-semibold text-foreground mt-px">{r.scenario}</p>
              </div>
              <p className="ml-9 text-[11px] leading-relaxed text-muted-foreground">{r.consequence}</p>
            </li>
          ))}
        </ul>
      </CollapsibleSection>

      {/* ROI */}
      <CollapsibleSection label="💰 ROI Justification">
        <ul className="space-y-2">
          {analytics.roi.map((r, i) => (
            <li key={i} className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/60" />
              {r.point}
            </li>
          ))}
        </ul>
      </CollapsibleSection>

      {/* Deployment strategy */}
      <CollapsibleSection label="📋 Deployment Strategy">
        <div className="space-y-3">
          {analytics.deployment.map((d) => (
            <div key={d.phase} className="flex gap-3">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/15 text-[9px] font-bold text-accent">
                {d.phase}
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-foreground">{d.title}</p>
                <ul className="mt-1.5 space-y-1">
                  {d.actions.map((a, i) => (
                    <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-muted/50" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      {/* Data strategy */}
      <CollapsibleSection label="📊 Data Strategy">
        <div className="space-y-2.5">
          <div className="rounded-lg border border-border/30 bg-surface/50 px-3 py-2.5">
            <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Sampling Frequency</p>
            <p className="text-xs text-foreground font-medium">{analytics.data_strategy.sampling_frequency}</p>
          </div>
          <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground mt-2">Alert Thresholds</p>
          <ul className="space-y-1.5">
            {analytics.data_strategy.alert_concepts.map((a, i) => (
              <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-muted/50" />
                {a}
              </li>
            ))}
          </ul>
        </div>
      </CollapsibleSection>

      {/* Failure points */}
      <CollapsibleSection label="⚠️ Critical Failure Points">
        <ul className="space-y-2">
          {analytics.failure_points.map((f, i) => (
            <li key={i} className="flex gap-2.5 text-[11px] leading-relaxed text-muted-foreground">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400/50" />
              {f}
            </li>
          ))}
        </ul>
      </CollapsibleSection>
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Necessity score card
// ---------------------------------------------------------------------------

const SCORE_LABEL_STYLE: Record<NecessityScore["label"], string> = {
  "not needed":           "border-border/30 bg-surface/60 text-muted-foreground font-bold",
  "optional":             "border-amber-400/30 bg-amber-400/15 text-amber-400 font-bold",
  "recommended":          "border-accent/30 bg-accent/15 text-accent font-bold",
  "strongly recommended": "border-emerald-500/30 bg-emerald-500/15 text-emerald-400 font-bold",
};

// 0–10 bucket index → Tailwind width class (maps 0–100 score in steps of 10)
const NECESSITY_WIDTH: Record<number, string> = {
  0: "w-0", 1: "w-[10%]", 2: "w-[20%]", 3: "w-[30%]",
  4: "w-[40%]", 5: "w-1/2", 6: "w-[60%]", 7: "w-[70%]",
  8: "w-[80%]", 9: "w-[90%]", 10: "w-full",
};

function NecessityScoreCard({ score }: { score: NecessityScore }) {
  const pct = score.total;
  const barColor = pct >= 80 ? "bg-emerald-500/70" : pct >= 60 ? "bg-accent/70" : pct >= 30 ? "bg-amber-400/70" : "bg-muted/20";
  return (
    <PanelCard eyebrow="Scoring Engine" title="Monitoring Necessity Score">
      {/* Score gauge */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-5xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-accent via-blue-500 to-accent">{pct}</span>
          <span className="ml-2 text-xs text-muted-foreground font-bold">/100</span>
        </div>
        <span className={`rounded-full border px-3 py-1.5 text-[8px] font-bold uppercase tracking-wide ${SCORE_LABEL_STYLE[score.label]}`}>
          {score.label}
        </span>
      </div>
      {/* Progress bar — width bucketed to nearest 10 to avoid inline styles */}
      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-border/40">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${barColor} ${NECESSITY_WIDTH[Math.min(10, Math.round(pct / 10))]}`}
        />
      </div>
      {/* Breakdown */}
      <div className="mt-4 space-y-2">
        {[
          ["Critical infrastructure", score.breakdown.criticalInfrastructure, 30],
          ["Long-term monitoring",    score.breakdown.longTermMonitoring,    20],
          ["Structural risks",        score.breakdown.structuralRisks,       20],
          ["Real-time required",      score.breakdown.realTimeRequired,      10],
          ["Harsh environment",       score.breakdown.harshEnvironment,      10],
          ["Multiple critical zones", score.breakdown.multipleCriticalZones, 10],
        ].map(([label, earned, max]) => (
          <div key={label as string} className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-muted-foreground font-medium">{label as string}</span>
            <span className={`font-bold tabular-nums ${(earned as number) > 0 ? "text-accent" : "text-muted/30"}`}>
              +{earned as number}<span className="font-normal text-muted/50">/{max as number}</span>
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">{score.explanation}</p>
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Cost estimate card
// ---------------------------------------------------------------------------

function CostEstimateCard({ estimate }: { estimate: CostEstimate }) {
  return (
    <PanelCard eyebrow="Pricing Engine" title="System Cost Estimate">
      <div className="grid grid-cols-3 gap-2.5">
        {(
          [
            ["Minimum", estimate.min,         false],
            ["Recommended", estimate.recommended, true],
            ["Advanced",  estimate.advanced,    false],
          ] as [string, number, boolean][]
        ).map(([label, val, highlight]) => (
          <div
            key={label}
            className={`rounded-lg border p-3.5 text-center transition-all ${highlight 
              ? "border-accent/30 bg-accent/15 shadow-md shadow-accent/10" 
              : "border-border/40 bg-surface/60 hover:border-border/60"}`}
          >
            <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
            <p className={`mt-1.5 text-lg font-black tabular-nums ${highlight ? "text-accent" : "text-foreground"}`}>
              {formatUSD(val)}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">{estimate.note}</p>
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// BOM table card
// ---------------------------------------------------------------------------

function BOMCard({ items }: { items: BomItem[] }) {
  if (items.length === 0) return null;
  return (
    <PanelCard eyebrow="Procurement" title="Bill of Materials">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border/40">
              <th className="pb-2.5 text-left text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Sensor</th>
              <th className="pb-2.5 text-center text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Qty</th>
              <th className="pb-2.5 text-right text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Unit Price</th>
              <th className="pb-2.5 text-right text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.sensor} className="border-b border-border/20 last:border-0 hover:bg-surface/60">
                <td className="py-2.5 text-foreground font-semibold">{item.sensor}</td>
                <td className="py-2.5 text-center tabular-nums text-foreground font-bold">{item.quantity}</td>
                <td className="py-2.5 text-right tabular-nums text-muted-foreground text-[10px]">
                  {formatUSD(item.unitPrice.min)}–{formatUSD(item.unitPrice.max)}
                </td>
                <td className="py-2.5 text-right tabular-nums text-accent font-bold">
                  {formatUSD(item.totalPrice.min)}–{formatUSD(item.totalPrice.max)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">
        Recommended quantities — Unit prices are industry estimates. Request a formal quote for project-specific pricing.
      </p>
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Project summary
// ---------------------------------------------------------------------------

const SUMMARY_FIELDS: Array<[keyof ProjectState, string]> = [
  ["project_type", "Type"],
  ["structure_type", "Structure"],
  ["sector", "Sector"],
  ["location_environment", "Location"],
  ["project_phase", "Phase"],
  ["project_scale", "Scale"],
  ["duration", "Duration"],
  ["wireless_preference", "Wireless"],
  ["budget_range", "Budget"],
];

function ProjectSummaryCard({ state }: { state: Partial<ProjectState> }) {
  const filled = SUMMARY_FIELDS.filter(
    ([key]) => typeof state[key] === "string" && (state[key] as string).trim() !== "",
  );

  return (
    <PanelCard eyebrow="Project Context" title="Summary">
      {filled.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Start chatting — the advisor will extract project details automatically.
        </p>
      ) : (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
          {filled.map(([key, label]) => (
            <div key={key} className="space-y-1">
              <dt className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">
                {label}
              </dt>
              <dd className="text-xs text-foreground font-medium">{state[key] as string}</dd>
            </div>
          ))}
          {typeof state.critical_zones_count === "number" ? (
            <div className="space-y-1">
              <dt className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Zones</dt>
              <dd className="text-xs text-foreground font-bold">{state.critical_zones_count}</dd>
            </div>
          ) : null}
          {(state.zones_description ?? []).length > 0 ? (
            <div className="col-span-2 space-y-1">
              <dt className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">Zone Names</dt>
              <dd className="text-xs text-foreground leading-relaxed font-medium">
                {(state.zones_description ?? []).join(" · ")}
              </dd>
            </div>
          ) : null}
        </dl>
      )}
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Sensor recommendations
// ---------------------------------------------------------------------------

function RecommendationsCard({ recommendations }: { recommendations: SensorRecommendation[] }) {
  const ranked = [...recommendations]
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  return (
    <PanelCard eyebrow="Rule Engine" title="Sensor Recommendations">
      {ranked.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Recommendations appear as you describe your project.
        </p>
      ) : (
        <ul className="space-y-5">
          {ranked.map((r) => (
            <li key={r.sensor} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-foreground">{r.sensor}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-black tabular-nums ${scoreColor(r.score)}`}>
                    {r.score}/10
                  </span>
                  <ConfidenceBadge level={r.confidence} />
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/40">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${barColor(r.score)} ${SCORE_WIDTH[r.score] ?? "w-0"}`}
                />
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground pt-0.5">{r.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Quantity estimates
// ---------------------------------------------------------------------------

function QuantityCard({ recommendations }: { recommendations: SensorRecommendation[] }) {
  const relevant = [...recommendations]
    .filter((r) => r.score >= 4)
    .sort((a, b) => b.score - a.score);

  if (relevant.length === 0) return null;

  return (
    <PanelCard eyebrow="Instrumentation Design" title="Quantity Estimates">
      <div className="space-y-5">
        {relevant.map((r) => (
          <div key={r.sensor} className="space-y-2">
            <p className="text-xs font-bold text-foreground">{r.sensor}</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["Min", r.quantities.min, false],
                  ["Recommended", r.quantities.recommended, true],
                  ["Advanced", r.quantities.advanced, false],
                ] as [string, number, boolean][]
              ).map(([label, qty, highlight]) => (
                <div
                  key={label}
                  className={`rounded-lg border p-3 text-center transition-all ${
                    highlight
                      ? "border-accent/30 bg-accent/15 shadow-md shadow-accent/10"
                      : "border-border/40 bg-surface/60"
                  }`}
                >
                  <p className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">
                    {label}
                  </p>
                  <p className={`mt-1.5 text-xl font-black tabular-nums ${highlight ? "text-accent" : "text-foreground"}`}>
                    {qty}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[10px] text-muted-foreground">
        Based on {recommendations.find((r) => r.score >= 4) ? "detected" : "estimated"} zone count · Recommended tier highlighted
      </p>
    </PanelCard>
  );
}

// ---------------------------------------------------------------------------
// Missing inputs
// ---------------------------------------------------------------------------

function MissingInputsCard({
  missingFields,
  confidence,
}: {
  missingFields: string[];
  confidence: "high" | "medium" | "low" | null;
}) {
  if (missingFields.length === 0 && confidence === "high") {
    return (
      <PanelCard eyebrow="Data Quality" title="Missing Inputs">
        <div className="flex items-center gap-3 text-sm text-emerald-400 font-bold">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
          All key fields captured! ✓
        </div>
      </PanelCard>
    );
  }
  if (missingFields.length === 0) return null;

  return (
    <PanelCard eyebrow="Data Quality" title="Missing Inputs">
      <ul className="space-y-2.5">
        {missingFields.map((f) => (
          <li key={f} className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400/60" />
            {f}
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400/60" aria-hidden />
        Provide these details in chat to improve recommendation accuracy.
      </p>
    </PanelCard>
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
  return (
    <div className="space-y-6">
      {/* Assessment quality header */}
      <div className="flex items-center justify-between px-2">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Assessment Quality
        </p>
        {confidence ? (
          <ConfidenceBadge level={confidence} />
        ) : (
          <span className="text-xs font-medium text-muted-foreground">Awaiting input</span>
        )}
      </div>

      {/* Top row: Necessity score, Monitoring decision */}
      <div className="grid gap-6 md:grid-cols-2">
        {necessityScore && <NecessityScoreCard score={necessityScore} />}
        {monitoringDecision && (
          <MonitoringDecisionCard decision={monitoringDecision} architecture={systemArchitecture} />
        )}
      </div>

      {/* Clarification questions (full width if shown) */}
      <ClarificationCard questions={clarificationQuestions} />

      {/* Project context and Recommendations row */}
      <div className="grid gap-6 md:grid-cols-2">
        <ProjectSummaryCard state={projectState} />
        <RecommendationsCard recommendations={recommendations} />
      </div>

      {/* Quantity estimates and Cost estimate row */}
      <div className="grid gap-6 md:grid-cols-2">
        <QuantityCard recommendations={recommendations} />
        {costEstimate && costEstimate.recommended > 0 && (
          <CostEstimateCard estimate={costEstimate} />
        )}
      </div>

      {/* BOM (full width) */}
      <BOMCard items={bom} />

      {/* Analytics (full width) */}
      {analytics && <AnalyticsCard analytics={analytics} />}

      {/* Missing inputs (full width) */}
      <MissingInputsCard missingFields={missingFields} confidence={confidence} />
    </div>
  );
}
