"use client";

import type { AdvisorContextSource } from "@/lib/advisor/types";

function sourceLabel(s: AdvisorContextSource): string {
  switch (s) {
    case "openai":
      return "OpenAI";
    case "rules":
      return "Rules engine";
    case "django_insights":
      return "Dashboard insights";
    case "django_assistant":
      return "Platform assistant";
    default:
      return s;
  }
}

export function AdvisorModelBadge({
  openAiConfigured,
  contextSources,
}: {
  openAiConfigured: boolean;
  contextSources: AdvisorContextSource[];
}) {
  const primary = contextSources.includes("openai") ? "openai" : "rules";
  const tenantTags = contextSources.filter(
    (s) => s === "django_insights" || s === "django_assistant",
  );

  const title =
    primary === "openai"
      ? "OpenAI advisory · streaming"
      : openAiConfigured
        ? "Rule-based fallback · OpenAI unavailable for this request"
        : "Rule-based preview · set OPENAI_API_KEY for full LLM advisory";

  return (
    <div className="flex max-w-md flex-col items-end gap-2">
      <div className="flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/5 px-4 py-2.5">
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${primary === "openai" ? "bg-emerald-400/80" : "bg-amber-400/70"}`}
        />
        <span className="text-xs font-medium text-accent">{title}</span>
      </div>
      <div className="flex flex-wrap justify-end gap-1.5">
        {contextSources.map((s) => (
          <span
            key={s}
            className="rounded-full border border-border/60 bg-surface-muted px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            {sourceLabel(s)}
          </span>
        ))}
      </div>
      {tenantTags.length > 0 ? (
        <p className="text-right text-[10px] text-muted-foreground">
          Tenant data merged into this reply when Django JWT and API are reachable.
        </p>
      ) : (
        <p className="text-right text-[10px] text-muted-foreground">
          Sign in with Django JWT and pick a program to enrich answers with live insights.
        </p>
      )}
    </div>
  );
}
