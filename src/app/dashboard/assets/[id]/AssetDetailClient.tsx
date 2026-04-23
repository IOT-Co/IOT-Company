"use client";

import { ProjectStatusBadge } from "@/components/dashboard/ProjectStatusBadge";
import { Button } from "@/components/ui/Button";
import { mapAssetStatusToHealth } from "@/lib/api/fleet";
import type { ApiAssetRow, ApiDeviceRow } from "@/lib/api/fleet";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { fetchAnomalies } from "@/lib/api/aiMonitoring";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type ApiProject = { id: number; name: string };

export function AssetDetailClient({ assetId }: { assetId: number }) {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;

  const [asset, setAsset] = useState<ApiAssetRow | null>(null);
  const [projectName, setProjectName] = useState("");
  const [devices, setDevices] = useState<ApiDeviceRow[]>([]);
  const [openAnomalies, setOpenAnomalies] = useState(0);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    if (!base || !token) return;
    const [ar, pr, dr, anomalies] = await Promise.all([
      fetch(`${base}/api/assets/${assetId}/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      fetch(`${base}/api/projects/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      fetch(
        `${base}/api/devices/?asset=${encodeURIComponent(String(assetId))}&page_size=200`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      ),
      fetchAnomalies(base, token, {
        page_size: "200",
        status: "open",
      }),
    ]);
    if (!ar.ok) {
      setFailed(true);
      setAsset(null);
      return;
    }
    const a = (await ar.json()) as ApiAssetRow;
    setAsset(a);
    setFailed(false);
    if (pr.ok) {
      const pj = (await pr.json()) as Paginated<ApiProject>;
      const p = (pj.results ?? []).find((x) => x.id === a.project);
      setProjectName(p?.name ?? `Project ${a.project}`);
    }
    if (dr.ok) {
      const dj = (await dr.json()) as Paginated<ApiDeviceRow>;
      setDevices(dj.results ?? []);
    } else {
      setDevices([]);
    }
    let n = 0;
    for (const e of anomalies) {
      if (e.asset === assetId) n += 1;
    }
    setOpenAnomalies(n);
  }, [base, token, assetId]);

  useEffect(() => {
    if (!live) return;
    void load();
  }, [live, load]);

  if (!live) {
    return (
      <p className="mt-6 text-sm text-muted">
        Sign in with Django JWT to view asset details.
      </p>
    );
  }

  if (failed || !asset) {
    return (
      <p className="mt-6 text-sm text-muted">
        {failed
          ? "Asset not found or not in your company."
          : "Loading asset…"}
      </p>
    );
  }

  const health = mapAssetStatusToHealth(asset.status);

  return (
    <div className="mt-8 space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Asset
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-foreground">
            {asset.name}
          </h2>
          <p className="mt-2 text-sm text-muted">
            Type: {asset.asset_type || "—"} · Status: {asset.status}
          </p>
          <p className="mt-1 text-sm text-muted">
            Program:{" "}
            <Link
              href={`/dashboard/projects/${asset.project}`}
              className="text-accent hover:text-foreground"
            >
              {projectName || asset.project}
            </Link>
          </p>
          <div className="mt-3">
            <ProjectStatusBadge status={health} />
          </div>
          {openAnomalies > 0 ? (
            <p className="mt-3 text-sm text-amber-300/90">
              {openAnomalies} open anomaly event
              {openAnomalies === 1 ? "" : "s"} linked to this asset.
            </p>
          ) : null}
        </div>
        <Button href="/dashboard/assets" variant="outline">
          Back to assets
        </Button>
      </div>

      <section>
        <h3 className="font-display text-lg font-semibold text-foreground">
          Linked devices
        </h3>
        {devices.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            No devices assigned to this asset yet. Register hardware from{" "}
            <Link href="/dashboard/devices" className="text-accent hover:underline">
              Devices
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {devices.map((d) => (
              <li key={d.id} className="tg-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <Link
                    href={`/dashboard/devices/${d.id}`}
                    className="font-medium text-foreground hover:text-accent"
                  >
                    {d.display_name?.trim() || d.serial_number}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {d.serial_number} · {d.device_type_slug} · {d.status}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  Last seen:{" "}
                  {d.last_seen
                    ? new Date(d.last_seen).toLocaleString()
                    : "—"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-sm border border-border bg-surface-muted/50 p-5">
        <p className="text-sm text-muted">
          Add operational context on the{" "}
          <Link href="/dashboard/notes" className="text-accent hover:underline">
            Notes
          </Link>{" "}
          page (optional asset scope).
        </p>
      </section>
    </div>
  );
}
