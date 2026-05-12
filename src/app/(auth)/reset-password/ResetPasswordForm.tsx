"use client";

import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { djangoApiBase } from "@/lib/api/django";
import { passwordStrengthLabel, passwordStrengthScore } from "@/lib/auth/passwordStrength";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";

function ResetPasswordFormInner() {
  const base = djangoApiBase();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debouncedPassword, setDebouncedPassword] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedPassword(password), 200);
    return () => window.clearTimeout(t);
  }, [password]);

  const strengthScore = passwordStrengthScore(debouncedPassword);
  const strengthText = passwordStrengthLabel(strengthScore);

  if (!token) {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Invalid reset link
        </h1>
        <p className="mt-3 text-sm text-muted">
          This link is missing a token. Request a new one from the{" "}
          <a href="/forgot-password" className="text-accent hover:underline">
            forgot password
          </a>{" "}
          page.
        </p>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!base) {
      setError("API not configured.");
      return;
    }
    setPending(true);
    try {
      const res = await fetch(`${base}/api/auth/password-reset/confirm/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { detail?: string }).detail ?? "Reset failed.");
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/sign-in"), 2500);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Password reset
        </h1>
        <p className="mt-3 text-sm text-muted">
          Your password has been updated. Redirecting to sign in…
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
        Reset password
      </h1>
      <p className="mt-3 text-sm text-muted">Enter and confirm your new password.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <PasswordInput
          label="New password"
          inputId="new-password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex max-w-[7rem] flex-1 gap-0.5" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 min-w-[14px] flex-1 rounded-full transition-colors duration-200 ${
                  i < strengthScore ? "bg-[#2563eb]" : "bg-[#0f172a]/12"
                }`}
              />
            ))}
          </div>
          <p className="text-[11px] text-[#0f172a]/50" aria-live="polite">
            8+ chars · {strengthText}
          </p>
        </div>
        <PasswordInput
          label="Confirm password"
          inputId="confirm-password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {error ? (
          <p role="alert" className="rounded-lg border border-red-200/90 bg-red-50/95 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <div className="pt-2">
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? "Resetting…" : "Reset password"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function ResetPasswordForm() {
  return (
    <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading…</p>}>
      <ResetPasswordFormInner />
    </Suspense>
  );
}
