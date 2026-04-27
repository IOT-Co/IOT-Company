import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { SignInForm } from "@/components/auth/SignInForm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Sign in — Testogauge",
  description: "Sign in to the TESTOGAUGE client dashboard.",
};

export default function SignInPage() {
  return (
    <AuthFormShell
      variant="sign-in"
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Use your work email to open projects, alerts, and live device data."
    >
      <Suspense
        fallback={
          <div className="mt-8 space-y-4">
            <div className="h-12 animate-pulse rounded-xl bg-[#e1f5ee]/70" />
            <div className="h-12 animate-pulse rounded-xl bg-[#e1f5ee]/50" />
            <div className="h-11 animate-pulse rounded-xl bg-[#04342c]/10" />
          </div>
        }
      >
        <SignInForm />
      </Suspense>

      <div className="mt-8 border-t border-[#04342c]/[0.07] pt-7">
        <p className="text-center text-sm text-[#04342c]/55">
          No account?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-[#0f6e56] underline-offset-[3px] transition-colors hover:text-[#04342c] hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </AuthFormShell>
  );
}
