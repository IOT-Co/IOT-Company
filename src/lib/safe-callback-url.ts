/**
 * Only allow same-origin relative paths (prevents open redirects like //evil.com or https://...).
 */
export function getSafeInternalPath(
  value: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (value == null || typeof value !== "string") return fallback;
  const t = value.trim();
  if (!t.startsWith("/") || t.startsWith("//")) return fallback;
  if (t.includes("://") || t.includes("\\")) return fallback;
  return t;
}
