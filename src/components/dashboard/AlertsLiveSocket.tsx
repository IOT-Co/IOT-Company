"use client";

import { djangoWsBase } from "@/lib/api/ws";
import { useDjangoWebSocket } from "@/lib/realtime/useDjangoWebSocket";
import { useSession } from "next-auth/react";
import { useCallback, useState } from "react";

export function AlertsLiveSocket({ onEvent }: { onEvent?: () => void }) {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const [hint, setHint] = useState<string | null>(null);

  const onMessage = useCallback(
    (_raw: string, parsed: unknown) => {
      onEvent?.();
      const s =
        parsed && typeof parsed === "object"
          ? JSON.stringify(parsed)
          : String(parsed);
      setHint(s.length > 100 ? `${s.slice(0, 100)}…` : s);
    },
    [onEvent],
  );

  const path =
    status === "authenticated" && token && djangoWsBase()
      ? `/ws/alerts/?token=${encodeURIComponent(token)}`
      : null;

  useDjangoWebSocket(path, { onMessage });

  if (!djangoWsBase()) return null;

  return (
    <div
      className="mb-6 rounded-sm border border-border/60 bg-surface/50 px-3 py-2 text-xs text-muted-foreground"
      aria-live="polite"
    >
      <span className="font-semibold text-foreground/80">Alerts feed</span>
      {hint ? (
        <span className="ml-1 font-mono text-[11px] text-foreground/70">
          {hint}
        </span>
      ) : (
        <span className="ml-1">
          — WebSocket connected; new alerts will refresh the list.
        </span>
      )}
    </div>
  );
}
