"use client";

import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export function ProjectDevicesAttention({ projectId }: { projectId: string }) {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const [needs, setNeeds] = useState(0);

  const load = useCallback(async () => {
    if (!base || !token) return;
    const res = await fetch(
      `${base}/api/devices/?project=${encodeURIComponent(projectId)}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
    if (!res.ok) return;
    const j = (await res.json()) as {
      results?: Array<{ health?: { state?: string } }>;
    };
    let n = 0;
    for (const d of j.results ?? []) {
      const st = d.health?.state ?? "healthy";
      if (st !== "healthy") n += 1;
    }
    setNeeds(n);
  }, [base, token, projectId]);

  useEffect(() => {
    if (!live) return;
    void load();
  }, [live, load]);

  if (!live || needs < 1) return null;

  return (
    <div className="mb-6 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3 text-sm text-amber-100/90">
      {needs} device(s) in this program need attention (connectivity or power).{" "}
      <Link
        href={`/dashboard/devices?project=${encodeURIComponent(projectId)}`}
        className="font-medium text-accent hover:text-foreground"
      >
        View devices
      </Link>
    </div>
  );
}
