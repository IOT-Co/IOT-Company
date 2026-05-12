"use client";

import { Button } from "@/components/ui/Button";
import { useEffect } from "react";

export default function AuthError({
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
    <div className="flex min-h-[60dvh] flex-col items-center justify-center px-4 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        Something went wrong
      </p>
      <h1 className="mt-4 text-center font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Unable to load this page
      </h1>
      <p className="mt-3 max-w-md text-center text-sm text-muted">
        An unexpected error occurred. Try again or return to sign in.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" variant="primary" onClick={() => reset()}>
          Try again
        </Button>
        <Button href="/sign-in" variant="outline">
          Sign in
        </Button>
      </div>
    </div>
  );
}
