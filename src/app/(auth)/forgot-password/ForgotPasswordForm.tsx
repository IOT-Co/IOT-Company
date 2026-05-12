"use client";

import { Button } from "@/components/ui/Button";
import { authFieldClass, authLabelClass } from "@/components/auth/authFieldStyles";
import { type FormEvent, useState } from "react";
import { djangoApiBase } from "@/lib/api/django";

export function ForgotPasswordForm() {
  const base = djangoApiBase();
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!base) {
      setError("API not configured.");
      return;
    }
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setPending(true);
    try {
      const res = await fetch(`${base}/api/auth/password-reset/request/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const detail = (data as { detail?: string }).detail;
        if (res.status === 429) {
          setError("Too many requests. Please wait a moment and try again.");
        } else {
          setError(detail ?? "Something went wrong. Please try again.");
        }
        return;
      }
      setSent(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Check your email
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          If an account exists for <strong>{email}</strong>, we sent a password
          reset link. Check your inbox (and spam folder).
        </p>
        <div className="mt-8">
          <Button href="/sign-in" variant="primary">
            Back to sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
        Forgot password
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Enter your email and we will send a reset link if an account exists.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className={authLabelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={authFieldClass}
          />
        </div>
        {error ? (
          <p role="alert" className="rounded-lg border border-red-200/90 bg-red-50/95 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? "Sending…" : "Send reset link"}
          </Button>
          <Button href="/sign-in" variant="outline">
            Back to sign in
          </Button>
        </div>
      </form>
    </div>
  );
}
