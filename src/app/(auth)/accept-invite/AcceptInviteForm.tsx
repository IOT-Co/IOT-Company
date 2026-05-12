"use client";

import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { authFieldClass, authLabelClass } from "@/components/auth/authFieldStyles";
import { djangoApiBase } from "@/lib/api/django";
import { passwordStrengthLabel, passwordStrengthScore } from "@/lib/auth/passwordStrength";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";

type InviteMeta = {
  email: string;
  role: string;
  company_name: string;
};

function AcceptInviteFormInner() {
  const base = djangoApiBase();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";

  const [meta, setMeta] = useState<InviteMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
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

  useEffect(() => {
    if (!token || !base) return;
    (async () => {
      try {
        const res = await fetch(`${base}/api/auth/accept-invite/?token=${encodeURIComponent(token)}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setMetaError((data as { detail?: string }).detail ?? "Invalid invitation.");
          return;
        }
        setMeta(data as InviteMeta);
      } catch {
        setMetaError("Network error. Please check your connection and try again.");
      }
    })();
  }, [token, base]);

  if (!token) {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Invalid invitation
        </h1>
        <p className="mt-3 text-sm text-muted">This link is missing an invitation token.</p>
      </div>
    );
  }

  if (metaError) {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Invitation unavailable
        </h1>
        <p className="mt-3 text-sm text-muted">{metaError}</p>
        <div className="mt-6">
          <Button href="/sign-in" variant="outline">Back to sign in</Button>
        </div>
      </div>
    );
  }

  if (!meta) {
    return <p className="mt-10 text-sm text-muted">Loading invitation…</p>;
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
      const res = await fetch(`${base}/api/auth/accept-invite/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password,
          first_name: firstName,
          last_name: lastName,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { detail?: string }).detail ?? "Could not accept invitation.");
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
          Account created
        </h1>
        <p className="mt-3 text-sm text-muted">
          Welcome to {meta.company_name}! Redirecting to sign in…
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
        Accept invitation
      </h1>
      <p className="mt-3 text-sm text-muted">
        You have been invited to join <strong>{meta.company_name}</strong> as a{" "}
        <strong>{meta.role}</strong>.
      </p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="first-name" className={authLabelClass}>
              First name
            </label>
            <input
              id="first-name"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className={authFieldClass}
            />
          </div>
          <div>
            <label htmlFor="last-name" className={authLabelClass}>
              Last name
            </label>
            <input
              id="last-name"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={authFieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="invite-email" className={authLabelClass}>
            Email
          </label>
          <input
            id="invite-email"
            type="email"
            value={meta.email}
            readOnly
            className={`${authFieldClass} cursor-not-allowed opacity-60`}
          />
        </div>
        <PasswordInput
          label="Password"
          inputId="password"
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
            {pending ? "Creating account…" : "Create account"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function AcceptInviteForm() {
  return (
    <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading invitation…</p>}>
      <AcceptInviteFormInner />
    </Suspense>
  );
}
