"use client";

import { djangoApiBase } from "@/lib/api/django";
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

  const load = useCallback(async () => {
    if (!base || !token) return;
    const res = await fetch(`${base}/api/devices/attention-summary/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return;
    setS((await res.json()) as Summary);
  }, [base, token]);

  useEffect(() => {
    if (!live) return;
    void load();
  }, [live, load]);

  if (!live || !s || s.needs_attention < 1) return null;

  return (
    <section className="tg-card border-amber-500/20 bg-amber-500/[0.04] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/80">
            Devices needing attention
          </p>
          <p className="mt-2 text-sm text-muted">
            {s.needs_attention} device(s) with warning, critical, or offline health.{" "}
            <span className="text-muted-foreground">
              Offline {s.offline} · Warning {s.warning} · Critical {s.critical}
            </span>
          </p>
        </div>
        <Link
          href="/dashboard/devices"
          className="shrink-0 text-sm font-medium text-accent hover:text-foreground"
        >
          Review fleet →
        </Link>
      </div>
    </section>
  );
}
