"use client";

import { EmptyState } from "@/components/dashboard/EmptyState";
import {
  CreateProjectDialog,
  DeleteConfirmDialog,
  EditProjectDialog,
} from "@/components/dashboard/ProvisioningDialogs";
import { ProjectStatusBadge } from "@/components/dashboard/ProjectStatusBadge";
import { Button } from "@/components/ui/Button";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type { ProjectHealth } from "@/lib/iot/types";
import { FolderKanban, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

type ApiProject = {
  id: number;
  name: string;
  location: string;
  status: string;
  asset_count: number;
  device_count: number;
  updated_at: string;
};

function mapStatus(s: string): ProjectHealth {
  if (s === "warning") return "warning";
  if (s === "degraded") return "degraded";
  return "healthy";
}

function formatUpdated(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function DjangoGrid({
  projects,
  canMutate,
  onEdit,
  onDelete,
}: {
  projects: ApiProject[];
  canMutate: boolean;
  onEdit: (p: ApiProject) => void;
  onDelete: (p: ApiProject) => void;
}) {
  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {projects.map((p) => (
        <div key={p.id} className="group tg-card p-6 relative">
          {canMutate && (
            <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                title="Edit project"
                onClick={(e) => { e.stopPropagation(); onEdit(p); }}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent/10 hover:text-accent transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden />
              </button>
              <button
                type="button"
                title="Delete project"
                onClick={(e) => { e.stopPropagation(); onDelete(p); }}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          )}
          <Link
            href={`/dashboard/projects/${p.id}`}
            className="block transition-[color] duration-200 hover:text-accent"
          >
            <div className="flex items-start justify-between gap-3 pr-16">
              <h2 className="font-display text-lg font-semibold text-foreground group-hover:text-accent">
                {p.name}
              </h2>
              <ProjectStatusBadge status={mapStatus(p.status)} />
            </div>
            <p className="mt-2 text-sm text-muted">{p.location}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Assets</dt>
                <dd className="font-medium text-foreground">{p.asset_count}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Devices</dt>
                <dd className="font-medium text-foreground">{p.device_count}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              Updated {formatUpdated(p.updated_at)}
            </p>
          </Link>
        </div>
      ))}
    </div>
  );
}

/** Remount when JWT presence changes so we never sync-reset state in an effect. */
function ProjectsListInner() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;
  const canMutate = role !== "viewer";
  const [djangoProjects, setDjangoProjects] = useState<ApiProject[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ApiProject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiProject | null>(null);

  const shouldFetch = status === "authenticated" && !!base && !!token;

  const refetchProjects = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!shouldFetch) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${base}/api/projects/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) {
          setFailed(true);
          setDjangoProjects(null);
          return;
        }
        const data = (await res.json()) as Paginated<ApiProject>;
        setFailed(false);
        setDjangoProjects(data.results);
      } catch {
        if (!cancelled) { setFailed(true); setDjangoProjects(null); }
      }
    })();
    return () => { cancelled = true; };
  }, [shouldFetch, base, token, refreshNonce]);

  if (!shouldFetch) {
    if (status !== "authenticated") {
      return (
        <div className="mt-10">
          <EmptyState
            icon={FolderKanban}
            title="Sign in to view programs"
            description="Sign in to open the dashboard. For live programs, configure the Django API and use a workspace login."
            primaryHref="/sign-in"
            primaryLabel="Sign in"
            secondaryHref="/dashboard/welcome"
            secondaryLabel="Setup guide"
          />
        </div>
      );
    }
    if (!token) {
      return (
        <div className="mt-10">
          <EmptyState
            icon={FolderKanban}
            title="API session required"
            description="Your session does not have monitoring API access. Please sign out and sign back in, or contact support if the issue persists."
            primaryHref="/sign-in"
            primaryLabel="Switch account"
            secondaryHref="/dashboard/settings"
            secondaryLabel="Settings"
          />
        </div>
      );
    }
    return (
      <div className="mt-10">
        <EmptyState
          icon={FolderKanban}
          title="API not configured"
          description="The monitoring service is not available in this environment. Use the setup guide to connect your workspace, or explore the welcome tour."
          primaryHref="/dashboard/welcome"
          primaryLabel="Setup guide"
          secondaryHref="/dashboard/settings"
          secondaryLabel="Settings"
        />
      </div>
    );
  }

  if (failed) {
    return (
      <div className="mt-10 tg-card px-6 py-10 text-center">
        <p className="text-sm text-foreground">
          Could not load projects. Check the API and your session.
        </p>
        <Button
          type="button"
          variant="primary"
          className="mt-4"
          onClick={() => { setFailed(false); refetchProjects(); }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (djangoProjects === null) {
    return (
      <div className="mt-10 tg-card px-6 py-12 text-center text-sm text-muted">
        Loading projects…
      </div>
    );
  }

  const createControls = canMutate ? (
    <>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="primary" onClick={() => setCreateOpen(true)}>
          New project
        </Button>
      </div>
      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        base={base!}
        token={token!}
        onCreated={refetchProjects}
      />
    </>
  ) : null;

  if (djangoProjects.length === 0) {
    return (
      <>
        {createControls}
        <div className="mt-8">
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create your first monitoring program to organize assets, devices, and alerts."
            primaryLabel={canMutate ? "Create your first project" : "Support"}
            onPrimary={canMutate ? () => setCreateOpen(true) : undefined}
            primaryHref={!canMutate ? "/dashboard/support" : undefined}
            secondaryHref="/dashboard/welcome"
            secondaryLabel="Setup guide"
          />
        </div>
      </>
    );
  }

  return (
    <>
      {createControls}
      <DjangoGrid
        projects={djangoProjects}
        canMutate={canMutate}
        onEdit={setEditTarget}
        onDelete={setDeleteTarget}
      />

      <EditProjectDialog
        open={editTarget !== null}
        onOpenChange={(v) => { if (!v) setEditTarget(null); }}
        project={editTarget}
        accessToken={token!}
        apiBase={base!}
        onSuccess={refetchProjects}
      />

      <DeleteConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}
        title={`Delete "${deleteTarget?.name ?? "project"}"`}
        description="This will permanently delete the project and all its assets, devices, and readings. This action cannot be undone."
        onConfirm={async () => {
          const res = await fetch(`${base}/api/projects/${deleteTarget!.id}/`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok && res.status !== 204) {
            const d = await res.json().catch(() => ({}));
            throw new Error(d.detail ?? `Error ${res.status}`);
          }
          refetchProjects();
        }}
      />
    </>
  );
}

export function ProjectsListClient() {
  const { data: session, status } = useSession();
  const remountKey = `${session?.user?.id ?? "anon"}-${session?.accessToken ? "jwt" : "nojwt"}-${status}`;

  return <ProjectsListInner key={remountKey} />;
}
