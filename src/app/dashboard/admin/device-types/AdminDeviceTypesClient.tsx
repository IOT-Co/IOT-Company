"use client";

import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Row = { id: number; slug: string; name: string; is_active?: boolean };

export function AdminDeviceTypesClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (status !== "authenticated" || !base || !token) return;
    (async () => {
      const res = await fetch(`${base}/api/device-types/?page_size=200`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const j = (await res.json()) as Paginated<Row>;
        setRows(j.results ?? []);
      }
    })();
  }, [status, base, token]);

  return (
    <div className="px-4 py-8 md:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-foreground">Device types</h1>
          <p className="mt-2 text-sm text-muted">Schema-backed definitions (edit in Django admin).</p>
        </div>
        <Link href="/dashboard/admin/devices" className="text-sm text-accent hover:underline">
          Provisioning
        </Link>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th className="px-4 py-3 text-xs font-semibold uppercase text-muted-foreground">Slug</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase text-muted-foreground">Active</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-mono text-xs">{r.slug}</td>
                <td className="px-4 py-3">{r.name}</td>
                <td className="px-4 py-3 text-xs">{r.is_active === false ? "no" : "yes"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
