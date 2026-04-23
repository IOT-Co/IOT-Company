"use client";

import { Button } from "@/components/ui/Button";
import {
  fetchOnboardingStatus,
  patchMeDismissOnboarding,
  type OnboardingStatus,
} from "@/lib/api/onboarding";
import { djangoApiBase } from "@/lib/api/django";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronRight, Sparkles, X } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const stepLinks: Record<string, string> = {
  project: "/dashboard/projects",
  asset: "/dashboard/assets",
  device: "/dashboard/devices",
  first_data: "/dashboard/data",
  threshold: "/dashboard/thresholds",
  report: "/dashboard/reports",
};

export function OnboardingChecklistWidget() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const [data, setData] = useState<OnboardingStatus | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  const load = useCallback(async () => {
    if (!live || !base || !token) return;
    const s = await fetchOnboardingStatus(base, token);
    setData(s);
  }, [live, base, token]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (pathname === "/dashboard/welcome") setCollapsed(true);
    else setCollapsed(false);
  }, [pathname]);

  if (!live || !data) return null;
  if (data.dismissed || data.all_done) return null;
  if (pathname?.startsWith("/dashboard/welcome")) return null;

  const next = data.steps.find((x) => !x.done);

  return (
    <AnimatePresence>
      {!collapsed ? (
        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="pointer-events-auto fixed bottom-6 right-4 z-50 w-[min(100vw-2rem,22rem)] rounded-xl border border-border/90 bg-panel/95 shadow-panel backdrop-blur-md md:right-8"
        >
          <div className="flex items-start justify-between gap-2 border-b border-border/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Setup
                </p>
                <p className="text-sm font-medium text-foreground">
                  {data.percent_complete}% complete
                </p>
              </div>
            </div>
            <button
              type="button"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-highlight hover:text-foreground"
              aria-label="Minimize checklist"
              onClick={() => setCollapsed(true)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ul className="max-h-52 space-y-1 overflow-y-auto px-3 py-2">
            {data.steps.map((s) => (
              <li key={s.id}>
                <Link
                  href={stepLinks[s.id] ?? "/dashboard"}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-surface-highlight"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      s.done
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {s.done ? <Check className="h-3 w-3" /> : null}
                  </span>
                  <span className={s.done ? "text-muted line-through" : "text-foreground"}>
                    {s.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 border-t border-border/60 px-3 py-3">
            {next ? (
              <Button
                href={stepLinks[next.id] ?? "/dashboard/welcome"}
                variant="primary"
                className="w-full justify-center gap-1"
              >
                Next: {next.label}
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : null}
            <button
              type="button"
              className="text-center text-xs text-muted-foreground hover:text-foreground"
              onClick={async () => {
                if (base && token) await patchMeDismissOnboarding(base, token);
                await load();
              }}
            >
              Dismiss checklist
            </button>
          </div>
        </motion.aside>
      ) : (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          type="button"
          className="fixed bottom-6 right-4 z-50 flex items-center gap-2 rounded-full border border-accent/30 bg-panel/95 px-4 py-2 text-xs font-medium text-accent shadow-panel backdrop-blur-md md:right-8"
          onClick={() => setCollapsed(false)}
        >
          <Sparkles className="h-4 w-4" />
          Setup {data.percent_complete}%
        </motion.button>
      )}
    </AnimatePresence>
  );
}
