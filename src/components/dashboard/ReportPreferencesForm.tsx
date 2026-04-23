"use client";

import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

export function ReportPreferencesForm() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const [email, setEmail] = useState("");
  const [projectId, setProjectId] = useState("");
  const [projects, setProjects] = useState<{ id: number; name: string }[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!base || !token) return;
    const [me, pr] = await Promise.all([
      fetch(`${base}/api/auth/me/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      fetch(`${base}/api/projects/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
    ]);
    if (me.ok) {
      const u = (await me.json()) as {
        report_preferences?: {
          scheduled_report_email?: string;
          default_project_id?: number | null;
        };
      };
      const rp = u.report_preferences ?? {};
      setEmail(String(rp.scheduled_report_email ?? ""));
      setProjectId(
        rp.default_project_id != null ? String(rp.default_project_id) : "",
      );
    }
    if (pr.ok) {
      const j = (await pr.json()) as { results?: { id: number; name: string }[] };
      setProjects(j.results ?? []);
    }
  }, [base, token]);

  useEffect(() => {
    if (!live) return;
    void load();
  }, [live, load]);

  if (!live) {
    return (
      <p className="mt-2 text-sm text-muted">
        Report preferences sync when signed in with the Django API.
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Default project for reports
        </label>
        <select
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
        >
          <option value="">None</option>
          {projects.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Scheduled report email
        </label>
        <input
          type="email"
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="reports@company.com"
        />
      </div>
      <button
        type="button"
        className="rounded-sm border border-accent/40 bg-accent/15 px-4 py-2 text-sm font-medium text-foreground hover:bg-accent/25"
        onClick={async () => {
          if (!base || !token) return;
          setMsg(null);
          const res = await fetch(`${base}/api/auth/me/`, {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              report_preferences: {
                scheduled_report_email: email.trim(),
                default_project_id:
                  projectId === "" ? null : Number(projectId),
              },
            }),
          });
          setMsg(res.ok ? "Saved." : "Could not save.");
        }}
      >
        Save report preferences
      </button>
      {msg ? <p className="text-xs text-muted">{msg}</p> : null}
    </div>
  );
}
