export type ReportsSessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";

export function toReportsSessionStatus(
  nextAuthStatus: string,
): ReportsSessionStatus {
  if (nextAuthStatus === "loading") return "loading";
  if (nextAuthStatus === "authenticated") return "authenticated";
  return "unauthenticated";
}

export function computeReportsExportGate(input: {
  sessionStatus: ReportsSessionStatus;
  base: string | null;
  token: string | undefined;
  role: string | undefined;
}): { live: boolean; exportBlockedReason: string | null } {
  const { sessionStatus, base, token, role } = input;
  const isViewer =
    typeof role === "string" && role.toLowerCase() === "viewer";

  if (sessionStatus !== "authenticated") {
    return { live: false, exportBlockedReason: null };
  }

  const live = !!base && !!token && !isViewer;
  if (live) {
    return { live: true, exportBlockedReason: null };
  }

  if (!base) {
    return {
      live: false,
      exportBlockedReason:
        "The Django API URL is not configured. Add NEXT_PUBLIC_DJANGO_API_URL (for example http://localhost:8000) to .env.local and restart the Next.js dev server. The export hub only works when the app can reach your Django backend.",
    };
  }
  if (!token) {
    return {
      live: false,
      exportBlockedReason:
        "You are signed in, but this session has no Django API token. Sign out, then sign in again with email and password so Next.js can call your backend’s login endpoint and store access/refresh tokens. Local-only (Prisma) accounts never receive a Django token.",
    };
  }
  if (isViewer) {
    return {
      live: false,
      exportBlockedReason:
        "Your account has the viewer role. Exports require engineer or owner access in Django.",
    };
  }
  return { live: false, exportBlockedReason: null };
}
