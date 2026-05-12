"use client";

import { Button } from "@/components/ui/Button";
import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        Dashboard error
      </p>
      <h1 className="mt-4 font-display text-xl font-semibold text-foreground">
        This section could not be loaded
      </h1>
      <p className="mt-3 text-sm text-muted">
        Refresh or return to the overview. Session or API issues sometimes cause
        this after an upgrade.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" variant="primary" onClick={() => reset()}>
          Try again
        </Button>
        <Button href="/dashboard" variant="outline">
          Overview
        </Button>
      </div>
    </div>
  );
}
