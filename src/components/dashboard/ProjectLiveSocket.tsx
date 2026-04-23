"use client";

import { useDjangoWebSocket } from "@/lib/realtime/useDjangoWebSocket";
import { djangoWsBase } from "@/lib/api/ws";
import { useSession } from "next-auth/react";
import { useCallback, useState } from "react";

export function ProjectLiveSocket({ projectId }: { projectId: number }) {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const [hint, setHint] = useState<string | null>(null);

  const onMessage = useCallback((_raw: string, parsed: unknown) => {
    const s =
      parsed && typeof parsed === "object"
        ? JSON.stringify(parsed)
        : String(parsed);
    setHint(s.length > 120 ? `${s.slice(0, 120)}…` : s);
  }, []);

  const path =
    status === "authenticated" && token && djangoWsBase()
      ? `/ws/project/${projectId}/?token=${encodeURIComponent(token)}`
      : null;

  useDjangoWebSocket(path, { onMessage });

  if (!djangoWsBase()) return null;

  return (
    <div
      className="mb-4 rounded-sm border border-border/60 bg-surface/50 px-3 py-2 text-xs text-muted-foreground"
      aria-live="polite"
    >
      <span className="font-semibold text-foreground/80">Live stream</span>
      {hint ? (
        <span className="ml-1 font-mono text-[11px] text-foreground/70">
          {hint}
        </span>
      ) : (
        <span className="ml-1">
          — WebSocket connected; ingest and alerts push JSON events here.
        </span>
      )}
    </div>
  );
}
