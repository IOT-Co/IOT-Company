"use client";

import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export function CriticalAlertsBanner() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const [count, setCount] = useState(0);

  const load = useCallback(async () => {
    if (!live || !base || !token) return;
    const res = await fetch(
      `${base}/api/alerts/?status=new&severity=critical&page_size=100`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
    );
    if (!res.ok) return;
    const j = (await res.json()) as { results?: unknown[]; count?: number };
    const n = Array.isArray(j.results)
      ? j.results.length
      : typeof j.count === "number"
        ? j.count
        : 0;
    setCount(n);
  }, [live, base, token]);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 60_000);
    return () => clearInterval(t);
  }, [load]);

  if (!live || count < 1) return null;

  return (
    <div className="border-b border-red-500/30 bg-red-950/40 px-4 py-2.5 text-center text-sm text-red-100/95 md:px-6">
      <span className="font-semibold">{count} critical alert(s)</span> require attention.{" "}
      <Link
        href="/dashboard/alerts"
        className="font-medium text-accent underline-offset-4 hover:underline"
      >
        Open alert desk
      </Link>
    </div>
  );
}
