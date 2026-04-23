"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useState } from "react";

function ResetPasswordForm() {
  const base = djangoApiBase();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            New password
          </label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Confirm password
          </label>
          <input
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        {error ? <p className="text-sm text-red-400/90">{error}</p> : null}
        <div className="pt-2">
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? "Resetting…" : "Reset password"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading…</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
