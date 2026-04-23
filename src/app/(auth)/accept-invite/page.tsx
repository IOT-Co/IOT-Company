"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";

type InviteMeta = {
  email: string;
  role: string;
  company_name: string;
};

function AcceptInviteForm() {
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
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              First name
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Last name
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Email
          </label>
          <input
            type="email"
            value={meta.email}
            readOnly
            className="mt-1 w-full rounded-sm border border-border bg-surface-muted px-3 py-2 text-sm text-muted"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Password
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
            {pending ? "Creating account…" : "Create account"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading invitation…</p>}>
      <AcceptInviteForm />
    </Suspense>
  );
}
