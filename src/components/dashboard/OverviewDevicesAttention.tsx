"use client";

import { djangoApiBase } from "@/lib/api/django";
import { AlertTriangle } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Summary = {
  healthy: number;
  warning: number;
  critical: number;
  offline: number;
  needs_attention: number;
};

export function OverviewDevicesAttention() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const [s, setS] = useState<Summary | null>(null);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!base || !token) return;
    const res = await fetch(`${base}/api/devices/attention-summary/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) { setLoaded(true); return; }
    setS((await res.json()) as Summary);
    setLoaded(true);
  }, [base, token]);

  useEffect(() => {
    if (!live) return;
    void load();
  }, [live, load]);

  if (!live || !loaded) return null;
  if (!s || s.needs_attention < 1) return null;

  return (
    <section className="overflow-hidden rounded-xl border border-warning/30 bg-warning/[0.05] shadow-[0_1px_3px_rgba(217,119,6,0.06)]">
      <div className="flex items-stretch">
        <div className="w-[3px] shrink-0 bg-warning" />
        <div className="flex flex-1 flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">
                Devices needing attention
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {s.needs_attention} device{s.needs_attention !== 1 ? "s" : ""} with health issues
                <span className="ml-2 text-muted-foreground/60">
                  Offline {s.offline} · Warning {s.warning} · Critical {s.critical}
                </span>
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/devices"
            className="shrink-0 rounded-lg border border-warning/30 bg-warning/10 px-3 py-1.5 text-xs font-semibold text-warning transition-colors hover:bg-warning/20"
          >
            Review fleet →
          </Link>
        </div>
      </div>
    </section>
  );
}
