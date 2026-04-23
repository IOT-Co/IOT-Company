/**
 * WebSocket base derived from Django HTTP URL.
 * HTTP uses a dev same-origin proxy; WS still connects to the API host (default 127.0.0.1:8000 in dev).
 */
function httpToWs(http: string): string | null {
  const u = http.replace(/\/$/, "");
  if (u.startsWith("https://")) return `wss://${u.slice("https://".length)}`;
  if (u.startsWith("http://")) return `ws://${u.slice("http://".length)}`;
  return null;
}

export function djangoWsBase(): string | null {
  if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    const direct = process.env.NEXT_PUBLIC_DJANGO_API_URL?.trim();
    if (direct) return httpToWs(direct);
    return "ws://127.0.0.1:8000";
  }

  const a = process.env.DJANGO_API_URL?.trim();
  const b = process.env.NEXT_PUBLIC_DJANGO_API_URL?.trim();
  const raw = a || b;
  if (raw) return httpToWs(raw);
  if (process.env.NODE_ENV === "development") {
    return "ws://127.0.0.1:8000";
  }
  return null;
}
