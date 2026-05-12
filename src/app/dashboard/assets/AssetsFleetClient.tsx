"use client";

import {
  CreateAssetDialog,
  DeleteConfirmDialog,
} from "@/components/dashboard/ProvisioningDialogs";
import { AssetStatusCard } from "@/components/dashboard/AssetStatusCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Button } from "@/components/ui/Button";
import { apiAssetToIoT, type ApiAssetRow } from "@/lib/api/fleet";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type { IoTAsset } from "@/lib/iot/types";
import { FolderKanban, Trash2 } from "lucide-react";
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
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<IoTAsset | null>(null);

  const refetch = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [pr, ar] = await Promise.all([
        fetch(`${base}/api/projects/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${base}/api/assets/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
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
          <div key={a.id} className="group relative">
            <AssetStatusCard
              asset={a}
              openAnomalyCount={0}
            />
            {canMutate && (
              <button
                type="button"
                title="Delete asset"
                onClick={() => setDeleteTarget(a)}
                className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-500 transition-all"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
            )}
          </div>
        ))}
      </div>

      <DeleteConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}
        title={`Delete "${deleteTarget?.name ?? "asset"}"`}
        description="This will permanently delete the asset. Devices linked to this asset will be unlinked. This action cannot be undone."
        onConfirm={async () => {
          const res = await fetch(`${base}/api/assets/${deleteTarget!.id}/`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok && res.status !== 204) {
            const d = await res.json().catch(() => ({}));
            throw new Error(d.detail ?? `Error ${res.status}`);
          }
          refetch();
        }}
      />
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
