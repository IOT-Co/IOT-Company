"use client";

import { Button } from "@/components/ui/Button";
import type { ApiDeviceRow } from "@/lib/api/fleet";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type ApiCompany = { id: number; name: string };

export function AdminDevicesClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;
  const [rows, setRows] = useState<ApiDeviceRow[]>([]);
  const [failed, setFailed] = useState(false);
  const [companies, setCompanies] = useState<ApiCompany[]>([]);
  const [companyFilter, setCompanyFilter] = useState<string>("");

  const loadCompanies = useCallback(async () => {
    if (!base || !token) return;
    const collected: ApiCompany[] = [];
    let url: string | null = `${base}/api/companies/`;
    for (let i = 0; i < 20 && url; i++) {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) break;
      const data = (await res.json()) as Paginated<ApiCompany>;
      collected.push(...(data.results ?? []));
      url = data.next;
    }
    setCompanies(collected);
  }, [base, token]);

  const load = useCallback(async () => {
    if (!base || !token) return;
    const q = new URLSearchParams();
    if (companyFilter && /^\d+$/.test(companyFilter)) {
      q.set("company", companyFilter);
    }
    const qs = q.toString();
    const collected: ApiDeviceRow[] = [];
    let url: string | null = `${base}/api/devices/${qs ? `?${qs}` : ""}`;
    for (let i = 0; i < 50 && url; i++) {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        if (i === 0) {
          setFailed(true);
          setRows([]);
        }
        return;
      }
      const data = (await res.json()) as Paginated<ApiDeviceRow>;
      collected.push(...(data.results ?? []));
      if (i === 0) setFailed(false);
      url = data.next;
    }
    setRows(collected);
  }, [base, token, companyFilter]);

  useEffect(() => {
    if (!live) return;
    void loadCompanies();
  }, [live, loadCompanies]);

  useEffect(() => {
    if (!live) return;
    void load();
  }, [live, load]);

  if (!live) return <p className="text-sm text-muted">Sign in with Django.</p>;
  if (failed)
    return (
      <p className="text-sm text-muted">
        Could not load devices (staff account required).
      </p>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Company
          </label>
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="mt-2 min-w-[200px] rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
          >
            <option value="">All companies</option>
            {companies.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <Button href="/dashboard/admin/devices/new" variant="primary">
          Add device
        </Button>
        <Button type="button" variant="outline" onClick={() => void load()}>
          Refresh
        </Button>
        <Button href="/dashboard/admin/device-types" variant="outline">
          Device types
        </Button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Serial
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Display
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Company
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Project
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Type
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Onboarding
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Last seen
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-mono text-xs">{d.serial_number}</td>
                <td className="px-4 py-3 text-muted">{d.display_name || "—"}</td>
                <td className="px-4 py-3 text-xs text-muted">
                  {d.company_name ?? (d.company_id != null ? `#${d.company_id}` : "—")}
                </td>
                <td className="px-4 py-3 text-muted">{d.project_name ?? d.project}</td>
                <td className="px-4 py-3 text-xs text-muted">{d.device_type_slug}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {(d.onboarding_state ?? "—").replace(/_/g, " ")}
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {d.last_seen ? new Date(d.last_seen).toLocaleString() : "—"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/devices/${d.id}`}
                      className="text-xs text-accent hover:underline"
                    >
                      View
                    </Link>
                    <Link
                      href={`/dashboard/admin/devices/${d.id}/connect`}
                      className="text-xs text-accent hover:underline"
                    >
                      Connect
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="p-6 text-sm text-muted">No devices.</p> : null}
      </div>
    </div>
  );
}
