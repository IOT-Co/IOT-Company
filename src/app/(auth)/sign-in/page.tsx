import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { SignInForm } from "@/components/auth/SignInForm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Sign in — EnviroWatch",
  description: "Sign in to the EnviroWatch client dashboard.",
};

export default function SignInPage() {
  return (
    <AuthFormShell
      variant="sign-in"
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Access your monitoring workspace."
    >
      <Suspense
        fallback={
          <div className="mt-8 space-y-4">
            <div className="h-12 animate-pulse rounded-xl bg-[#dbeafe]/70" />
            <div className="h-12 animate-pulse rounded-xl bg-[#dbeafe]/50" />
            <div className="h-11 animate-pulse rounded-xl bg-[#0f172a]/10" />
          </div>
        }
      >
        <SignInForm />
      </Suspense>

      <div className="mt-5 border-t border-[#0f172a]/[0.07] pt-5">
        <p className="text-center text-sm text-[#0f172a]/55">
          No account?{" "}
          <Link
            href="/sign-up"
            className="font-semibold text-[#2563eb] underline-offset-[3px] transition-colors hover:text-[#0f172a] hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </AuthFormShell>
  );
}
