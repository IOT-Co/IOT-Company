"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

type Member = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
};

const ROLES = [
  { value: "engineer", label: "Engineer" },
  { value: "project_manager", label: "Project Manager" },
  { value: "consultant", label: "Consultant" },
  { value: "viewer", label: "Viewer" },
];

export function TeamClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const isOwner = session?.user?.role === "owner";

  const [members, setMembers] = useState<Member[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [nonce, setNonce] = useState(0);
  const refetch = useCallback(() => setNonce((n) => n + 1), []);

  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("engineer");
  const [invitePending, setInvitePending] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSent, setInviteSent] = useState(false);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${base}/api/company/users/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) { setFailed(true); setMembers(null); return; }
        const data = (await res.json()) as Member[];
        setFailed(false);
        setMembers(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) { setFailed(true); setMembers(null); }
      }
    })();
    return () => { cancelled = true; };
  }, [live, base, token, nonce]);

  async function sendInvite(e: FormEvent) {
    e.preventDefault();
    setInviteError(null);
    setInvitePending(true);
    try {
      const res = await fetch(`${base}/api/auth/invite/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: inviteEmail.trim().toLowerCase(), role: inviteRole }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setInviteError((data as { detail?: string }).detail ?? "Could not send invite.");
        return;
      }
      setInviteSent(true);
      setInviteEmail("");
      setShowInvite(false);
      refetch();
    } catch {
      setInviteError("Network error.");
    } finally {
      setInvitePending(false);
    }
  }

  if (!live) {
    return (
      <p className="mt-10 text-sm text-muted">
        Team directory loads from <code className="text-xs">GET /api/company/users/</code> when
        signed in with Django.
      </p>
    );
  }

  if (failed || members === null) {
    return (
      <p className="mt-10 text-sm text-muted">
        {failed ? "Could not load team." : "Loading team…"}
      </p>
    );
  }

  return (
    <>
      {inviteSent ? (
        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-4 py-3 text-sm text-[#2563eb]">
          Invitation sent.
        </div>
      ) : null}

      <section className="mt-10 tg-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-foreground">Invitations</h2>
          {isOwner ? (
            <Button
              type="button"
              variant="primary"
              onClick={() => { setShowInvite((v) => !v); setInviteError(null); setInviteSent(false); }}
            >
              {showInvite ? "Cancel" : "Invite member"}
            </Button>
          ) : null}
        </div>
        {!isOwner ? (
          <p className="mt-2 text-sm text-muted">
            Only account owners can invite new team members.
          </p>
        ) : null}
        {isOwner && showInvite ? (
          <form onSubmit={sendInvite} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Email address
              </label>
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Role</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            {inviteError ? <p className="text-sm text-danger">{inviteError}</p> : null}
            <div className="flex gap-2">
              <Button type="submit" variant="primary" disabled={invitePending}>
                {invitePending ? "Sending…" : "Send invite"}
              </Button>
            </div>
          </form>
        ) : null}
      </section>

      <div className="mt-8 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Email</th>
              <th className="px-4 py-3 text-xs uppercase text-muted-foreground">Role</th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-muted">
                  No users in company scope.
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    {[m.first_name, m.last_name].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td className="px-4 py-3">{m.email}</td>
                  <td className="px-4 py-3 text-muted">{m.role}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
