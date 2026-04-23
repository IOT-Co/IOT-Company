import { djangoServerBase } from "@/lib/django-api-url";

/** POST /api/auth/refresh/ — SimpleJWT TokenRefreshView. */
export async function refreshDjangoAccessToken(
  refreshToken: string,
): Promise<{ access: string; refresh?: string } | null> {
  const base = djangoServerBase();
  if (!base) return null;
  try {
    const res = await fetch(`${base}/api/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: refreshToken }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { access?: string; refresh?: string };
    if (!data.access) return null;
    return { access: data.access, refresh: data.refresh };
  } catch {
    return null;
  }
}
