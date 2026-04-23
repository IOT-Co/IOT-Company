"use client";

import { djangoWsBase } from "@/lib/api/ws";
import { useEffect, useRef } from "react";

/**
 * Subscribes to a Django Channels WebSocket. `path` must include query string
 * (e.g. `/ws/project/1/?token=...`). Pass `null` to skip connection.
 */
export function useDjangoWebSocket(
  path: string | null,
  options?: {
    onMessage?: (raw: string, parsed: unknown) => void;
    onOpen?: () => void;
    onClose?: () => void;
  },
) {
  const optsRef = useRef(options);
  useEffect(() => {
    optsRef.current = options;
  }, [options]);

  useEffect(() => {
    if (!path) return;
    const base = djangoWsBase();
    if (!base) return;
    const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
    const ws = new WebSocket(url);
    ws.onopen = () => optsRef.current?.onOpen?.();
    ws.onmessage = (ev) => {
      const raw = String(ev.data);
      let parsed: unknown = raw;
      try {
        parsed = JSON.parse(raw) as unknown;
      } catch {
        /* keep raw */
      }
      optsRef.current?.onMessage?.(raw, parsed);
    };
    ws.onclose = () => optsRef.current?.onClose?.();
    return () => {
      ws.close();
    };
  }, [path]);
}
