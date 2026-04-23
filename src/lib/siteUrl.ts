const DEFAULT_SITE = "http://localhost:3000";

/**
 * Canonical site origin for sitemap, robots, and metadataBase.
 * Uses `FRONTEND_BASE_URL` when set (see `.env.example`); otherwise localhost.
 */
export function getSiteUrl(): URL {
  const raw = process.env.FRONTEND_BASE_URL?.trim();
  const base = (raw && raw.length > 0 ? raw : DEFAULT_SITE).replace(/\/+$/, "");
  try {
    return new URL(base);
  } catch {
    return new URL(DEFAULT_SITE);
  }
}
