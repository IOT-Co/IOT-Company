import { AuthFormShell } from "@/components/auth/AuthFormShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Create account — EnviroWatch",
  description: "Create a EnviroWatch account to access the client dashboard.",
};

export default function SignUpPage() {
  return (
    <AuthFormShell
      variant="sign-up"
      eyebrow="Get started"
      title="Create account"
      subtitle="Secure, role-based access to your shared monitoring workspace."
    >
      <SignUpForm />

      <div className="mt-4 border-t border-[#0f172a]/[0.07] pt-4">
        <p className="text-center text-sm text-[#0f172a]/55">
          Already registered?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-[#2563eb] underline-offset-[3px] transition-colors hover:text-[#0f172a] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthFormShell>
  );
}
