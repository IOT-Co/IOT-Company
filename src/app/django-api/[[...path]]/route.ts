import type { NextRequest } from "next/server";

export const runtime = "nodejs";

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
]);

/** Max request body size the proxy will forward (10 MB). */
const MAX_BODY_BYTES = 10 * 1024 * 1024;

/** Upstream fetch timeout in milliseconds. */
const PROXY_TIMEOUT_MS = 30_000;

function upstreamBase(): string {
  const a =
    process.env.DJANGO_API_PROXY_TARGET?.trim() ||
    process.env.DJANGO_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_DJANGO_API_URL?.trim();
  if (a) return a.replace(/\/$/, "");
  return "http://127.0.0.1:8000";
}

function proxyAllowed(): boolean {
  return (
    process.env.NODE_ENV === "development" ||
    process.env.ALLOW_DJANGO_API_PROXY === "1"
  );
}

async function proxy(
  req: NextRequest,
  // Next.js passes route context; this handler ignores dynamic segments.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- context shape required by route adapter
  _ctx: { params: Promise<{ path?: string[] }> },
) {
  if (!proxyAllowed()) {
    return new Response(null, { status: 404 });
  }

  const u = new URL(req.url);
  let after = u.pathname.slice("/django-api".length);
  if (after === "") after = "/";
  if (!after.startsWith("/")) after = `/${after}`;
  // Next.js App Router normalises away trailing slashes before the handler runs.
  // Django's APPEND_SLASH middleware can't redirect POST/PATCH/DELETE, so we
  // restore the slash here for any path that has no file extension.
  if (!after.endsWith("/") && !after.includes(".")) after = `${after}/`;

  const base = upstreamBase();
  const dest = `${base}${after}${u.search}`;

  const headers = new Headers();
  req.headers.forEach((value, key) => {
    if (HOP_BY_HOP.has(key.toLowerCase())) return;
    headers.set(key, value);
  });
  try {
    const destHost = new URL(dest).host;
    headers.set("host", destHost);
  } catch {
    /* ignore */
  }

  // Enforce request body size limit
  if (req.method !== "GET" && req.method !== "HEAD") {
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_BODY_BYTES) {
      return new Response(
        JSON.stringify({ detail: "Request body too large (10 MB max)." }),
        { status: 413, headers: { "Content-Type": "application/json" } },
      );
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);

  const init: RequestInit = {
    method: req.method,
    headers,
    cache: "no-store",
    signal: controller.signal,
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = req.body;
    Object.assign(init, { duplex: "half" as const });
  }

  try {
    const response = await fetch(dest, init);
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    const isTimeout =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.includes("abort"));
    return new Response(
      JSON.stringify({
        detail: isTimeout
          ? "Upstream request timed out. The Django API did not respond within 30 seconds."
          : "Upstream unreachable. Start Django (port 8000) or set DJANGO_API_PROXY_TARGET.",
      }),
      {
        status: isTimeout ? 504 : 502,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
