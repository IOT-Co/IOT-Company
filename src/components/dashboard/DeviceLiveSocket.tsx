"use client";

import { djangoWsBase } from "@/lib/api/ws";
import { useDeviceTelemetryWithPoll } from "@/lib/realtime/useDeviceTelemetryWithPoll";
import { useSession } from "next-auth/react";

/** Optional: append <code>?liveDevice=123</code> on the devices page to stream that device group. */
export function DeviceLiveSocket({
  deviceId,
  onTelemetry,
}: {
  deviceId: number;
  onTelemetry?: (payload: unknown) => void;
}) {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const live = status === "authenticated";
  const { hint, viaPoll } = useDeviceTelemetryWithPoll(
    deviceId,
    token,
    live,
    onTelemetry,
  );

  if (!deviceId) return null;

  return (
    <div
      className="mb-4 rounded-sm border border-border/60 bg-surface/50 px-3 py-2 text-xs text-muted-foreground"
      aria-live="polite"
    >
      <span className="font-semibold text-foreground/80">Device {deviceId}</span>
      {viaPoll ? (
        <span className="ml-2 rounded-sm bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-950/90">
          Polling fallback
        </span>
      ) : djangoWsBase() ? (
        <span className="ml-2 text-[10px] text-muted-foreground/80">
          WebSocket
        </span>
      ) : null}
      {hint ? (
        <span className="ml-1 block font-mono text-[11px] text-foreground/70">
          {hint}
        </span>
      ) : (
        <span className="ml-1">— listening for telemetry events.</span>
      )}
    </div>
  );
}
