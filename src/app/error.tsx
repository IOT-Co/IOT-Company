"use client";

import { Button } from "@/components/ui/Button";
import { SITE } from "@/lib/constants";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        Something went wrong
      </p>
      <h1 className="mt-4 text-center font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {SITE.name} hit an unexpected error
      </h1>
      <p className="mt-3 max-w-md text-center text-sm text-muted">
        Try again. If the problem continues, return home or contact support.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" variant="primary" onClick={() => reset()}>
          Try again
        </Button>
        <Button href="/" variant="outline">
          Marketing home
        </Button>
        <Button href="/contact" variant="ghost">
          Contact
        </Button>
      </div>
    </div>
  );
}
