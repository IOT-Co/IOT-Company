"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { OverviewProgramProvider } from "@/app/dashboard/OverviewProgramContext";
import { ProjectSwitcher } from "@/components/dashboard/ProjectSwitcher";
import type { AdvisorContextSource } from "@/lib/advisor/types";
import { AdvisorClient } from "./AdvisorClient";
import { AdvisorModelBadge } from "./AdvisorModelBadge";

export function AdvisorDashboardView({
  openAiConfigured,
}: {
  openAiConfigured: boolean;
}) {
  const [contextSources, setContextSources] = useState<AdvisorContextSource[]>(
    () => (openAiConfigured ? ["openai"] : ["rules"]),
  );

  const handleContextSources = useCallback((sources: AdvisorContextSource[]) => {
    setContextSources(sources);
  }, []);

  return (
    <OverviewProgramProvider>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            TESTOGAUGE
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-foreground">
            AI Advisor
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Describe your project and get sensor recommendations, quantity estimates, and
            proposal-ready guidance — powered by your project context.
          </p>
          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-muted">Different from the monitoring assistant:</span>{" "}
            use the{" "}
            <span className="font-medium text-foreground">TESTOGAUGE assistant</span>{" "}
            (floating button, bottom-right) for live alerts, device health, and program data.
            This page is for{" "}
            <span className="font-medium text-foreground">instrumentation planning</span>{" "}
            and monitoring scope.{" "}
            <Link href="/dashboard/data" className="text-accent hover:text-foreground">
              Data explorer
            </Link>{" "}
            includes AI reading analysis per device.
          </p>
        </div>
        <AdvisorModelBadge
          openAiConfigured={openAiConfigured}
          contextSources={contextSources}
        />
      </div>

      <div className="mt-6 max-w-lg">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Advisor program context
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Dashboard insights and the platform assistant use the program you select here (same
          storage as Overview).
        </p>
        <div className="mt-3">
          <ProjectSwitcher />
        </div>
      </div>

      <AdvisorClient onContextSources={handleContextSources} />
    </OverviewProgramProvider>
  );
}
