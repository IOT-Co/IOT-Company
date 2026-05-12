"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { djangoApiBase } from "@/lib/api/django";
import { X } from "lucide-react";

type NewDevice = {
  id: number;
  serial_number: string;
  display_name: string;
  location: string;
  first_seen_at: string;
};

const POLL_MS = 8_000;

export function NewDeviceToast() {
  const { data: session, status } = useSession();
  const base  = djangoApiBase();
  const token = session?.accessToken;
  const live  = status === "authenticated" && !!base && !!token;

  const [queue, setQueue]   = useState<NewDevice[]>([]);
  const seenIds             = useRef<Set<number>>(new Set());
  const pollRef             = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!live || !base || !token) return;

    async function poll() {
      try {
        // Fetch devices registered in the last 2 minutes
        const since = new Date(Date.now() - 2 * 60 * 1000).toISOString();
        const r = await fetch(
          `${base}/api/devices/?ordering=-first_seen_at&page_size=10&first_seen_after=${encodeURIComponent(since)}`,
          { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
        );
        if (!r.ok) return;
        const data = (await r.json()) as { results?: NewDevice[] };
        const fresh = (data.results ?? []).filter(
          (d) => d.first_seen_at && !seenIds.current.has(d.id),
        );
        if (fresh.length) {
          for (const d of fresh) seenIds.current.add(d.id);
          setQueue((q) => [...q, ...fresh]);
        }
      } catch {
        // ignore
      }
    }

    void poll();
    pollRef.current = setInterval(poll, POLL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [live, base, token]);

  if (!queue.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full">
      {queue.map((d) => (
        <div
          key={d.id}
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-lg ring-1 ring-emerald-100"
        >
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg">
            📡
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-[#0f172a]">New device connected</p>
            <p className="mt-0.5 text-xs text-[#64748b] truncate">
              {d.display_name || d.serial_number}
              {d.location ? ` · ${d.location}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQueue((q) => q.filter((x) => x.id !== d.id))}
            className="shrink-0 rounded-md p-1 text-[#94a3b8] hover:text-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
