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
        "The monitoring service is not configured for this environment. Contact your workspace administrator to enable report exports.",
    };
  }
  if (!token) {
    return {
      live: false,
      exportBlockedReason:
        "Your session does not have monitoring API access. Sign out and sign back in with your workspace credentials to enable report exports.",
    };
  }
  if (isViewer) {
    return {
      live: false,
      exportBlockedReason:
        "Your account has the viewer role. Exports require engineer or owner access.",
    };
  }
  return { live: false, exportBlockedReason: null };
}
