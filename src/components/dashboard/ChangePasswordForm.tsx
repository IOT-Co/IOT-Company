"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { type FormEvent, useState } from "react";

export function ChangePasswordForm() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [pending, setPending] = useState(false);

  if (status !== "authenticated" || !base || !token) {
    return (
      <p className="mt-3 text-sm text-muted">
        Password change requires Django JWT. With Prisma-only auth, manage
        credentials through your deployment.
      </p>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(false);
    setPending(true);
    try {
      const res = await fetch(`${base}/api/auth/change-password/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        old_password?: string[];
        new_password?: string[];
      };
      if (!res.ok) {
        const parts = [
          data.error,
          ...(data.old_password ?? []),
          ...(data.new_password ?? []),
        ].filter(Boolean);
        setError(parts.join(" ") || "Could not update password.");
        setPending(false);
        return;
      }
      setOk(true);
      setOldPassword("");
      setNewPassword("");
    } catch {
      setError("Network error.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      <div>
        <label
          htmlFor="pwd-old"
          className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground"
        >
          Current password
        </label>
        <input
          id="pwd-old"
          type="password"
          autoComplete="current-password"
          required
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label
          htmlFor="pwd-new"
          className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground"
        >
          New password
        </label>
        <input
          id="pwd-new"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          At least 8 characters; Django password validators apply.
        </p>
      </div>
      {error ? (
        <p className="text-sm text-red-400/90" role="alert">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p className="text-sm text-emerald-400/90">Password updated.</p>
      ) : null}
      <Button type="submit" variant="primary" disabled={pending}>
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
