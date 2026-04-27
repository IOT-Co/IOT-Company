"use client";

import { DashboardPageIntro } from "@/components/marketing/DashboardPageIntro";
import { Button } from "@/components/ui/Button";
import {
  fetchOnboardingStatus,
  postSeedSample,
} from "@/lib/api/onboarding";
import { djangoApiBase } from "@/lib/api/django";
import { motion } from "framer-motion";
import {
  Activity,
  Cpu,
  FileText,
  FolderKanban,
  LineChart,
  Radio,
  SlidersHorizontal,
} from "lucide-react";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const STEPS = [
  { id: "project", label: "Create project", href: "/dashboard/projects", icon: FolderKanban },
  { id: "asset", label: "Add asset", href: "/dashboard/assets", icon: Activity },
  { id: "device", label: "Register device", href: "/dashboard/devices", icon: Cpu },
  { id: "first_data", label: "See telemetry", href: "/dashboard/data", icon: LineChart },
  { id: "threshold", label: "Set threshold", href: "/dashboard/thresholds", icon: SlidersHorizontal },
  { id: "report", label: "Report or summary", href: "/dashboard/reports", icon: FileText },
] as const;

export function WelcomeClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const search = useSearchParams();
  const isNew = search.get("new") === "1";
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const [pct, setPct] = useState(0);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);
  const [seedBusy, setSeedBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!live || !base || !token) return;
    const s = await fetchOnboardingStatus(base, token);
    if (!s) return;
    const m: Record<string, boolean> = {};
    for (const x of s.steps) m[x.id] = x.done;
    setDoneMap(m);
    setPct(s.percent_complete);
  }, [live, base, token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function seed() {
    if (!base || !token) return;
    setSeedBusy(true);
    setSeedMsg(null);
    const out = await postSeedSample(base, token);
    setSeedBusy(false);
    if (!out) {
      setSeedMsg("Could not load sample data.");
      return;
    }
    setSeedMsg(
      out.created
        ? "Sample project and readings are ready."
        : "Sample data already exists for your account.",
    );
    void refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <DashboardPageIntro
          eyebrow="Welcome"
          imageSrc={IOT_IMAGES.dataCenterThumb}
          imageAlt="Data center and telemetry pipelines"
          title={isNew ? "Your workspace is ready" : "Get productive with TESTOGAUGE"}
          description="Follow the steps below to connect instrumentation, validate telemetry, and configure alerting. You can load sample data instantly if hardware is not on site yet."
        />
      </motion.div>

      <div className="mt-10 rounded-xl border border-border/80 bg-surface/25 p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-foreground">Progress</p>
          <p className="text-xs text-muted-foreground">{pct}%</p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      <ol className="mt-10 space-y-4">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const done = doneMap[step.id] ?? false;
          return (
            <motion.li
              key={step.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 rounded-xl border border-border/60 bg-surface/20 px-4 py-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background/60">
                <Icon className="h-5 w-5 text-accent" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {i + 1}. {step.label}
                </p>
                {done ? (
                  <p className="text-xs text-emerald-800">Completed</p>
                ) : (
                  <Link
                    href={step.href}
                    className="text-xs font-medium text-accent hover:text-foreground"
                  >
                    Go →
                  </Link>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>

      <div className="mt-10 rounded-xl border border-accent/25 bg-accent/[0.06] p-6">
        <div className="flex items-start gap-3">
          <Radio className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-foreground">No hardware yet?</p>
            <p className="mt-1 text-sm text-muted">
              Create a sample project with synthetic readings to explore charts, health, and
              reports.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              disabled={!live || seedBusy}
              onClick={() => void seed()}
            >
              {seedBusy ? "Loading…" : "Load sample telemetry"}
            </Button>
            {seedMsg ? <p className="mt-2 text-xs text-muted">{seedMsg}</p> : null}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button href="/dashboard" variant="primary">
          Open overview
        </Button>
        <Button href="/docs" variant="outline">
          Connection guide
        </Button>
      </div>
    </div>
  );
}
