"use client";

import {
  CreateDeviceDialog,
  DeleteConfirmDialog,
  EditDeviceDialog,
} from "@/components/dashboard/ProvisioningDialogs";
import { DeviceLiveSocket } from "@/components/dashboard/DeviceLiveSocket";
import { DeviceTable } from "@/components/dashboard/DeviceTable";
import { Button } from "@/components/ui/Button";
import {
  apiDeviceToIoT,
  type ApiAssetRow,
  type ApiDeviceRow,
} from "@/lib/api/fleet";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type { IoTDevice } from "@/lib/iot/types";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type ApiProject = { id: number; name: string };

function DeviceTableSkeleton() {
  return (
    <div className="mt-10 overflow-hidden rounded-xl border border-border animate-pulse">
      <div className="grid grid-cols-[1fr_1fr_1fr_80px] gap-4 border-b border-border bg-surface-muted px-4 py-3">
        {["Device", "Project", "Status", ""].map((h) => (
          <div key={h} className="h-3 w-16 rounded bg-border/60" />
        ))}
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_1fr_80px] gap-4 border-b border-border/50 px-4 py-4 last:border-0">
          <div className="space-y-1.5">
            <div className="h-3 w-28 rounded bg-border/50" />
            <div className="h-2.5 w-20 rounded bg-border/30" />
          </div>
          <div className="h-3 w-24 self-center rounded bg-border/40" />
          <div className="h-5 w-16 self-center rounded-full bg-border/40" />
          <div className="h-3 w-10 self-center rounded bg-border/30" />
        </div>
      ))}
    </div>
  );
}

function DevicesFleetLive({
  base,
  token,
  liveDeviceId,
  canMutate,
  staffUser,
}: {
  base: string;
  token: string;
  liveDeviceId: number;
  canMutate: boolean;
  staffUser: boolean;
}) {
  const [devices, setDevices] = useState<IoTDevice[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<IoTDevice | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IoTDevice | null>(null);

  const refetch = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [pr, dr, ar] = await Promise.all([
          fetch(`${base}/api/projects/`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/devices/`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          fetch(`${base}/api/assets/`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
        ]);
        if (cancelled) return;
        if (!pr.ok || !dr.ok || !ar.ok) {
          setFailed(true);
          setDevices(null);
          return;
        }
        const projects = (await pr.json()) as Paginated<ApiProject>;
        const devs = (await dr.json()) as Paginated<ApiDeviceRow>;
        const assets = (await ar.json()) as Paginated<ApiAssetRow>;
        const projectNames = new Map<number, string>();
        for (const p of projects.results ?? []) {
          projectNames.set(p.id, p.name);
        }
        const assetNames = new Map<number, string>();
        for (const a of assets.results ?? []) {
          assetNames.set(a.id, a.name);
        }
        const mapped = (devs.results ?? []).map((d) =>
          apiDeviceToIoT(d, projectNames, assetNames),
        );
        setFailed(false);
        setDevices(mapped);
      } catch {
        if (cancelled) return;
        setFailed(true);
        setDevices(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [base, token, refreshNonce]);

  const toolbar =
    canMutate && !failed ? (
      <>
        <div className="mt-8 flex flex-wrap justify-end gap-3">
          <Button
            type="button"
            variant="primary"
            onClick={() => setCreateOpen(true)}
          >
            Register device
          </Button>
        </div>
        <CreateDeviceDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          base={base}
          token={token}
          onCreated={refetch}
        />
      </>
    ) : null;

  if (failed) {
    if (staffUser) {
      return (
        <div className="mt-10 space-y-4">
          {liveDeviceId ? <DeviceLiveSocket deviceId={liveDeviceId} /> : null}
          <div className="tg-card border-red-500/25 bg-red-500/[0.06] px-6 py-8 text-sm">
            <p className="font-medium text-foreground">Could not load devices from the API.</p>
            <p className="mt-2 text-muted">
              Check that the Django API is running, CORS and JWT are configured, and you are
              signed in with a valid role.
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
    return (
      <div className="mt-10 space-y-4">
        {liveDeviceId ? <DeviceLiveSocket deviceId={liveDeviceId} /> : null}
        <div className="tg-card px-6 py-10 text-center text-sm text-muted">
          <p className="text-foreground">Devices could not be loaded from the API.</p>
          <p className="mt-2">Check your connection and try again.</p>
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

  if (devices === null) {
    return (
      <>
        {toolbar}
        <DeviceTableSkeleton />
      </>
    );
  }

  if (devices.length === 0) {
    return (
      <>
        {toolbar}
        <p className="mt-10 text-sm text-muted">
          No devices registered. Use Register device above (or the API / Django
          admin) after you have at least one project and device type.
        </p>
      </>
    );
  }

  return (
    <>
      {toolbar}
      <div className="mt-10">
        {liveDeviceId ? <DeviceLiveSocket deviceId={liveDeviceId} /> : null}
        <DeviceTable
          devices={devices}
          canMutate={canMutate}
          onEdit={setEditTarget}
          onDelete={setDeleteTarget}
        />
      </div>

      <EditDeviceDialog
        open={editTarget !== null}
        onOpenChange={(v) => { if (!v) setEditTarget(null); }}
        device={editTarget ? {
          id: Number(editTarget.id),
          serial_number: editTarget.serial,
          display_name: editTarget.displayName,
          onboarding_state: editTarget.onboardingState,
        } : null}
        accessToken={token}
        apiBase={base}
        onSuccess={refetch}
      />

      <DeleteConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}
        title={`Delete "${deleteTarget?.displayName ?? deleteTarget?.serial ?? "device"}"`}
        description="This will permanently delete the device and all its telemetry readings. This action cannot be undone."
        onConfirm={async () => {
          const res = await fetch(`${base}/api/devices/${deleteTarget!.id}/`, {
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

export function DevicesFleetClient() {
  const searchParams = useSearchParams();
  const liveDeviceParam = searchParams.get("liveDevice");
  const liveDeviceId =
    liveDeviceParam && /^\d+$/.test(liveDeviceParam)
      ? Number(liveDeviceParam)
      : 0;

  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canMutate = session?.user?.role !== "viewer";
  const staffUser =
    Boolean(session?.user?.isStaff) || Boolean(session?.user?.isSuperuser);
  const shouldFetch =
    status === "authenticated" && !!base && !!token;

  if (!shouldFetch) {
    return (
      <div className="mt-10">
        {liveDeviceId ? <DeviceLiveSocket deviceId={liveDeviceId} /> : null}
        <div className="tg-card px-6 py-10 text-center text-sm text-muted">
          <p className="text-foreground">Sign in to view your device fleet.</p>
          <p className="mt-2">
            <Link href="/sign-in" className="font-medium text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <DevicesFleetLive
      base={base}
      token={token}
      liveDeviceId={liveDeviceId}
      canMutate={canMutate}
      staffUser={staffUser}
    />
  );
}
