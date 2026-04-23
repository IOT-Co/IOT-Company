/**
 * Django REST API base URL and typed fetch helpers.
 *
 * - **Production (browser):** `NEXT_PUBLIC_DJANGO_API_URL` (CORS must allow the app origin).
 * - **Development (browser):** same-origin `/django-api` (`app/django-api/[[...path]]/route.ts` proxy) so
 *   `localhost` vs `127.0.0.1` vs LAN IP never hits cross-origin CORS.
 * - **Server (RSC, Route Handlers, auth):** `DJANGO_API_URL` or `NEXT_PUBLIC_DJANGO_API_URL`,
 *   with a dev fallback to `http://127.0.0.1:8000` when unset.
 */
export function djangoApiBase(): string | null {
  if (typeof window !== "undefined") {
    if (process.env.NODE_ENV === "development") {
      return `${window.location.origin}/django-api`;
    }
    const b = process.env.NEXT_PUBLIC_DJANGO_API_URL?.trim();
    if (!b) return null;
    return b.replace(/\/$/, "");
  }

  const a = process.env.DJANGO_API_URL?.trim();
  const b = process.env.NEXT_PUBLIC_DJANGO_API_URL?.trim();
  const raw = a || b;
  if (raw) return raw.replace(/\/$/, "");
  if (process.env.NODE_ENV === "development") {
    return "http://127.0.0.1:8000";
  }
  return null;
}

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export async function djangoFetchJson<T>(
  path: string,
  accessToken: string,
  init?: RequestInit,
): Promise<T | null> {
  const base = djangoApiBase();
  if (!base) return null;
  const url = path.startsWith("http") ? path : `${base}${path.startsWith("/") ? "" : "/"}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json() as Promise<T>;
}
