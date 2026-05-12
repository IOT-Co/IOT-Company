"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "ew-hide-data-plane-banner";

/**
 * When the user is signed in without a Django access token (e.g. Prisma-only
 * registration), fleet and monitoring APIs do not load. One banner replaces
 * repeating per-page hints.
 */
export function JwtDataPlaneBanner() {
  const { data: session, status } = useSession();
  const [dismissed, setDismissed] = useState(true);
  const apiConfigured = useMemo(() => Boolean(djangoApiBase()), []);

  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  if (status !== "authenticated" || session?.accessToken) {
    return null;
  }
  if (!apiConfigured) {
    return null;
  }
  if (dismissed) {
    return null;
  }

  function dismiss() {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
  }

  return (
    <div
      className="border-b border-sky-500/25 bg-sky-500/[0.08] px-4 py-1.5 text-center text-xs text-sky-100/95 md:px-6 md:text-left"
      role="status"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 md:flex-row md:items-start md:justify-between md:gap-3">
        <p className="max-w-3xl leading-snug">
          <span className="font-semibold text-sky-100">Live monitoring data is not available.</span>{" "}
          Sign out and sign back in with full workspace access, or visit{" "}
          <Link href="/dashboard/settings" className="font-medium underline-offset-2 hover:underline">
            Settings
          </Link>
          {" "}to configure your connection.
        </p>
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
          <Button href="/sign-in" variant="outline" className="min-h-9 text-xs">
            Switch account
          </Button>
          <button
            type="button"
            className="rounded-sm px-2 py-1 text-xs font-medium text-sky-200/80 underline-offset-2 hover:text-sky-50 hover:underline"
            onClick={dismiss}
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
