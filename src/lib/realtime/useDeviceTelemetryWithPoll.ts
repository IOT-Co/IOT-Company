"use client";

import { djangoApiBase } from "@/lib/api/django";
import { djangoWsBase } from "@/lib/api/ws";
import { useDjangoWebSocket } from "@/lib/realtime/useDjangoWebSocket";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const POLL_MS = 8000;

function formatHint(parsed: unknown): string {
  if (parsed && typeof parsed === "object") {
    const o = parsed as Record<string, unknown>;
    const du = o.device_update;
    if (du && typeof du === "object") {
      const inner = (du as { data?: unknown }).data;
      const s = JSON.stringify(inner ?? du);
      return s.length > 140 ? `${s.slice(0, 140)}…` : s;
    }
    const s = JSON.stringify(parsed);
    return s.length > 140 ? `${s.slice(0, 140)}…` : s;
  }
  const s = String(parsed);
  return s.length > 140 ? `${s.slice(0, 140)}…` : s;
}

/**
 * WebSocket subscription to ``/ws/device/{id}/`` with JWT, plus polling
 * ``GET /api/devices/{id}/latest/`` when the socket closes or when WS base URL is unset.
 */
export function useDeviceTelemetryWithPoll(
  deviceId: number,
  accessToken: string | undefined,
  authed: boolean,
  onTelemetry?: (parsed: unknown) => void,
) {
  const [hint, setHint] = useState<string | null>(null);
  const [viaPoll, setViaPoll] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTelemetryRef = useRef(onTelemetry);
  useLayoutEffect(() => {
    onTelemetryRef.current = onTelemetry;
  });

  const stopPoll = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    setViaPoll(false);
  }, []);

  const pollOnce = useCallback(async () => {
    const base = djangoApiBase();
    const token = accessToken;
    if (!base || !token || deviceId <= 0) return;
    try {
      const r = await fetch(`${base}/api/devices/${deviceId}/latest/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!r.ok) return;
      const j = (await r.json()) as unknown;
      setHint(formatHint(j));
      onTelemetryRef.current?.(j);
    } catch {
      /* ignore */
    }
  }, [accessToken, deviceId]);

  const startPoll = useCallback(() => {
    if (pollRef.current) return;
    setViaPoll(true);
    void pollOnce();
    pollRef.current = setInterval(() => void pollOnce(), POLL_MS);
  }, [pollOnce]);

  const onMessage = useCallback((_raw: string, parsed: unknown) => {
    setHint(formatHint(parsed));
    onTelemetry?.(parsed);
  }, [onTelemetry]);

  const path =
    authed &&
    accessToken &&
    djangoWsBase() &&
    deviceId > 0
      ? `/ws/device/${deviceId}/?token=${encodeURIComponent(accessToken)}`
      : null;

  useDjangoWebSocket(path, {
    onMessage,
    onOpen: () => {
      stopPoll();
    },
    onClose: () => {
      if (djangoApiBase() && accessToken && deviceId > 0) {
        startPoll();
      }
    },
  });

  useEffect(() => {
    if (
      path == null &&
      authed &&
      accessToken &&
      djangoApiBase() &&
      deviceId > 0
    ) {
      startPoll();
      return () => {
        stopPoll();
      };
    }
    return () => {
      stopPoll();
    };
  }, [path, authed, accessToken, deviceId, startPoll, stopPoll]);

  return { hint, viaPoll };
}
