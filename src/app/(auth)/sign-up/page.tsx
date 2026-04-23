import { SignUpForm } from "@/components/auth/SignUpForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Create a TESTOGAUGE account to access the client dashboard.",
};

export default function SignUpPage() {
  return (
    <div className="tg-card p-6 backdrop-blur-sm sm:p-8">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
        Create account
      </h1>
      <p className="mt-1.5 text-sm leading-snug text-muted">
        Dashboard access for engineers and owners.
      </p>
      <SignUpForm />
      <p className="mt-6 text-center text-sm text-muted">
        Already registered?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-accent underline-offset-4 hover:text-foreground hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
