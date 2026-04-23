import { SignInForm } from "@/components/auth/SignInForm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the TESTOGAUGE client dashboard.",
};

export default function SignInPage() {
  return (
    <div className="tg-card p-8 backdrop-blur-sm sm:p-10">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
        Sign in
      </h1>
      <p className="mt-2 text-sm text-muted">
        Access monitoring programs, usage, and billing.
      </p>
      <Suspense fallback={<div className="mt-8 h-40 animate-pulse rounded-sm bg-surface-muted" />}>
        <SignInForm />
      </Suspense>
      <p className="mt-8 text-center text-sm text-muted">
        No account?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-accent underline-offset-4 hover:text-foreground hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
