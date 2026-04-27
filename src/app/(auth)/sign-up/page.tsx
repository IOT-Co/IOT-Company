import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Create account — Testogauge",
  description: "Create a TESTOGAUGE account to access the client dashboard.",
};

export default function SignUpPage() {
  return (
    <AuthFormShell
      variant="sign-up"
      eyebrow="Get started"
      title="Create account"
      subtitle="Role-based access, strong passwords, and the same monitoring workspace your engineers use every day."
    >
      <SignUpForm />

      <div className="mt-8 border-t border-[#04342c]/[0.07] pt-7">
        <p className="text-center text-sm text-[#04342c]/55">
          Already registered?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-[#0f6e56] underline-offset-[3px] transition-colors hover:text-[#04342c] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthFormShell>
  );
}
