"use client";

import { CreateAssetDialog } from "@/components/dashboard/ProvisioningDialogs";
import { AssetStatusCard } from "@/components/dashboard/AssetStatusCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Button } from "@/components/ui/Button";
import { apiAssetToIoT, type ApiAssetRow } from "@/lib/api/fleet";
import { fetchAnomalies } from "@/lib/api/aiMonitoring";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type { IoTAsset } from "@/lib/iot/types";
import { FolderKanban } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

type ApiProject = { id: number; name: string };

function AssetsFleetLive({
  base,
  token,
  canMutate,
}: {
  base: string;
  token: string;
  canMutate: boolean;
}) {
  const [rows, setRows] = useState<IoTAsset[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [anomalyByAsset, setAnomalyByAsset] = useState<Record<string, number>>(
    {},
  );
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  const refetch = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [pr, ar, anomalies] = await Promise.all([
        fetch(`${base}/api/projects/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${base}/api/assets/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetchAnomalies(base, token, { page_size: "400", status: "open" }),
      ]);
      if (cancelled) return;
      if (!pr.ok || !ar.ok) {
        setFailed(true);
        setRows(null);
        return;
      }
      const projects = (await pr.json()) as Paginated<ApiProject>;
      const assets = (await ar.json()) as Paginated<ApiAssetRow>;
      const nameMap = new Map<number, string>();
      for (const p of projects.results ?? []) {
        nameMap.set(p.id, p.name);
      }
      const mapped = (assets.results ?? []).map((a) =>
        apiAssetToIoT(a, nameMap),
      );
      const byAsset: Record<string, number> = {};
      for (const e of anomalies) {
        if (e.asset == null) continue;
        const k = String(e.asset);
        byAsset[k] = (byAsset[k] ?? 0) + 1;
      }
      setAnomalyByAsset(byAsset);
      setFailed(false);
      setRows(mapped);
    })();
    return () => {
      cancelled = true;
    };
  }, [base, token, refreshNonce]);

  if (failed) {
    return (
      <div className="mt-10 space-y-4">
        <div className="tg-card border-amber-500/20 bg-amber-500/[0.06] px-6 py-8 text-sm">
          <p className="font-medium text-foreground">Could not load assets from the API.</p>
          <p className="mt-2 text-muted">
            Check that Django is running, you are signed in, and CORS/API URL are correct.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => setRefreshNonce((n) => n + 1)}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (rows === null) {
    return (
      <div className="mt-10 tg-card px-6 py-12 text-center text-sm text-muted">
        Loading assets…
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <>
        {canMutate ? (
          <>
            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="primary"
                onClick={() => setCreateOpen(true)}
              >
                New asset
              </Button>
            </div>
            <CreateAssetDialog
              open={createOpen}
              onOpenChange={setCreateOpen}
              base={base}
              token={token}
              onCreated={refetch}
            />
          </>
        ) : null}
        <div className="mt-10">
          <EmptyState
            icon={FolderKanban}
            title="No assets yet"
            description="Create a monitoring project first, then add assets (structures, zones, or equipment) to attach devices and telemetry."
            primaryLabel={canMutate ? "New asset" : "Support"}
            onPrimary={canMutate ? () => setCreateOpen(true) : undefined}
            primaryHref={!canMutate ? "/dashboard/support" : undefined}
            secondaryHref="/dashboard/projects"
            secondaryLabel="Go to projects"
          />
        </div>
      </>
    );
  }

  return (
    <>
      {canMutate ? (
        <>
          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="primary"
              onClick={() => setCreateOpen(true)}
            >
              New asset
            </Button>
          </div>
          <CreateAssetDialog
            open={createOpen}
            onOpenChange={setCreateOpen}
            base={base}
            token={token}
            onCreated={refetch}
          />
        </>
      ) : null}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((a) => (
          <AssetStatusCard
            key={a.id}
            asset={a}
            openAnomalyCount={anomalyByAsset[a.id] ?? 0}
          />
        ))}
      </div>
    </>
  );
}

export function AssetsFleetClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canMutate = session?.user?.role !== "viewer";
  const shouldFetch =
    status === "authenticated" && !!base && !!token;

  if (!shouldFetch) {
    return (
      <div className="mt-10 tg-card px-6 py-10 text-center text-sm text-muted">
        <p className="text-foreground">Sign in to load assets from the API.</p>
        <p className="mt-2">
          <Link href="/sign-in" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <AssetsFleetLive base={base} token={token} canMutate={canMutate} />
  );
}
