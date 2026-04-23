"use client";

import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useMemo } from "react";
import {
  computeReportsExportGate,
  toReportsSessionStatus,
} from "./reports-export-gate";

/**
 * Renders above `ReportsApiProvider` on purpose: intro only needs the session
 * and env, and must not call `useReportsApi` (avoids client-boundary issues
 * where the provider context can be missing in some builds).
 */
export function ReportsIntroClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;

  const sessionStatus = toReportsSessionStatus(status);
  const { live, exportBlockedReason } = useMemo(
    () =>
      computeReportsExportGate({
        sessionStatus,
        base,
        token,
        role,
      }),
    [sessionStatus, base, token, role],
  );

  if (sessionStatus === "loading") {
    return (
      <p className="mt-2 max-w-2xl text-sm text-muted">Loading session…</p>
    );
  }

  if (sessionStatus !== "authenticated") {
    return (
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Generate formal PDF reports, schedule recurring deliverables, and obtain
        structured exports for engineering review and record-keeping. All outputs
        are produced by the API. To access the hub,{" "}
        <Link
          href="/sign-in"
          className="font-medium text-accent underline-offset-4 hover:text-foreground hover:underline"
        >
          sign in
        </Link>{" "}
        with an engineer or owner account (viewer role cannot queue exports or
        reports).
      </p>
    );
  }

  if (!live && exportBlockedReason) {
    return (
      <div className="mt-2 max-w-2xl space-y-3">
        <p className="text-sm text-muted">
          You are signed in, but the reporting service is not yet reachable.
          Resolve the issue below to generate reports and exports.
        </p>
        <p className="tg-card px-4 py-3 text-sm text-foreground">
          {exportBlockedReason}{" "}
          <span className="text-muted">
            Use <strong className="font-medium text-foreground">Sign out</strong>{" "}
            in the dashboard menu, then sign in again if you need a new Django
            session or a different role.
          </span>
        </p>
      </div>
    );
  }

  return (
    <p className="mt-2 max-w-2xl text-sm text-muted">
      Select a project below to queue PDF reports, request multi-sheet exports,
      download readings as CSV, and produce AI-assisted monitoring narratives.
      The catalog section lists typical deliverables; actions apply to the
      project currently selected in the hub.
    </p>
  );
}
