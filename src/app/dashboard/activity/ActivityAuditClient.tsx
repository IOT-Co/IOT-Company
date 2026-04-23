"use client";

import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type AuditRow = {
  id: number;
  user: number | null;
  user_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export function ActivityAuditClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live =
    status === "authenticated" && !!base && !!token;

  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(`${base}/api/audit-logs/?page_size=100`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (cancelled) return;
      if (!res.ok) {
        setFailed(true);
        setRows(null);
        return;
      }
      const data = (await res.json()) as Paginated<AuditRow>;
      setFailed(false);
      setRows(data.results ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [live, base, token]);

  if (!live) {
    return (
      <p className="mt-10 text-sm text-muted">
        Activity feed requires Django JWT. Overview “activity” still uses
        alerts and demo data when the API is offline.
      </p>
    );
  }

  if (failed || rows === null) {
    return (
      <p className="mt-10 text-sm text-muted">
        {failed
          ? "Could not load audit log."
          : "Loading activity…"}
      </p>
    );
  }

  if (rows.length === 0) {
    return (
      <p className="mt-10 text-sm text-muted">
        No audit entries yet. The backend records actions when integrations write
        to <code className="text-xs">AuditLog</code>.
      </p>
    );
  }

  return (
    <div className="mt-10 overflow-x-auto rounded-sm border border-border">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-surface-muted">
            <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
              Time
            </th>
            <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
              Action
            </th>
            <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
              User
            </th>
            <th className="px-4 py-3 text-xs uppercase text-muted-foreground">
              Entity
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 text-xs text-muted-foreground">
                {new Date(r.created_at).toLocaleString()}
              </td>
              <td className="px-4 py-3 font-medium text-foreground">
                {r.action}
              </td>
              <td className="px-4 py-3 text-xs">
                {r.user_email ?? (r.user != null ? `User #${r.user}` : "—")}
              </td>
              <td className="px-4 py-3 text-xs text-muted">
                {r.entity_type || "—"} {r.entity_id ? `#${r.entity_id}` : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
