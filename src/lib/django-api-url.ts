/**
 * Base URL for server-side calls to Django (sign-in, JWT refresh).
 * Must match the API the Next.js server can reach (not necessarily the browser origin).
 */
export function djangoServerBase(): string | null {
  const a = process.env.DJANGO_API_URL?.trim();
  const b = process.env.NEXT_PUBLIC_DJANGO_API_URL?.trim();
  const raw = a || b;
  if (raw) return raw.replace(/\/$/, "");
  if (process.env.NODE_ENV === "development") {
    return "http://127.0.0.1:8000";
  }
  return null;
}
