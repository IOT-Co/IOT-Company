"use client";

import { Button } from "@/components/ui/Button";
import type { Paginated } from "@/lib/api/django";
import { AlertTriangle } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

type ApiProject = { id: number; name: string; location?: string };
type ApiDeviceType = { id: number; name: string; slug: string };
type ApiAsset = { id: number; name: string; project: number };

function modalSurface(
  onClose: () => void,
  title: string,
  children: React.ReactNode,
) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div
        className="relative z-10 w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}

function formatApiError(data: unknown): string {
  if (data == null || typeof data !== "object") return "Request failed.";
  const o = data as Record<string, unknown>;
  if (typeof o.detail === "string") return o.detail;
  if (Array.isArray(o.detail)) return o.detail.map(String).join(" ");
  const parts: string[] = [];
  for (const [k, v] of Object.entries(o)) {
    if (k === "detail") continue;
    if (Array.isArray(v)) parts.push(`${k}: ${v.map(String).join(", ")}`);
    else if (typeof v === "string") parts.push(`${k}: ${v}`);
  }
  return parts.length ? parts.join(" ") : "Request failed.";
}

export function CreateProjectDialog({
  open,
  onOpenChange,
  base,
  token,
  onCreated,
  companyId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  base: string;
  token: string;
  onCreated: () => void;
  /** When set (e.g. staff wizard), sent as \`company\` for Django. */
  companyId?: number;
}) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("healthy");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) {
      setName("");
      setLocation("");
      setDescription("");
      setStatus("healthy");
      setError(null);
      setPending(false);
    }
  }, [open]);

  if (!open) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch(`${base}/api/projects/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          location: location.trim(),
          description: description.trim(),
          status,
          ...(companyId != null ? { company: companyId } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(formatApiError(data));
        setPending(false);
        return;
      }
      onCreated();
      onOpenChange(false);
    } catch {
      setError("Network error.");
    } finally {
      setPending(false);
    }
  }

  return modalSurface(() => onOpenChange(false), "New project", (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Name
        </label>
        <input
          title="Name"
          placeholder="My project"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Location
        </label>
        <input
          title="Location"
          placeholder="City, site, or address"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Description
        </label>
        <textarea
          title="Description"
          placeholder="Optional project description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Status
        </label>
        <select
          title="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        >
          <option value="healthy">Healthy</option>
          <option value="warning">Warning</option>
          <option value="degraded">Degraded</option>
        </select>
      </div>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Creating…" : "Create project"}
        </Button>
      </div>
    </form>
  ));
}

export function CreateAssetDialog({
  open,
  onOpenChange,
  base,
  token,
  onCreated,
  fixedProjectId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  base: string;
  token: string;
  onCreated: () => void;
  fixedProjectId?: number;
}) {
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [projectId, setProjectId] = useState("");
  const [name, setName] = useState("");
  const [assetType, setAssetType] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) {
      setName("");
      setAssetType("");
      setError(null);
      setPending(false);
      return;
    }
    if (fixedProjectId) {
      setProjectId(String(fixedProjectId));
    }
    let cancelled = false;
    (async () => {
      if (fixedProjectId) return;
      const res = await fetch(`${base}/api/projects/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (cancelled || !res.ok) return;
      const data = (await res.json()) as Paginated<ApiProject>;
      const list = data.results ?? [];
      setProjects(list);
      if (list.length && !projectId) {
        setProjectId(String(list[0]!.id));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, base, token, fixedProjectId, projectId]);

  useEffect(() => {
    if (!open) setProjectId("");
  }, [open]);

  if (!open) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const pid = fixedProjectId ?? Number(projectId);
    if (!pid) {
      setError("Select a project.");
      return;
    }
    setPending(true);
    try {
      const res = await fetch(`${base}/api/assets/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          project: pid,
          name: name.trim(),
          asset_type: assetType.trim() || "",
          status: "active",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(formatApiError(data));
        setPending(false);
        return;
      }
      onCreated();
      onOpenChange(false);
    } catch {
      setError("Network error.");
    } finally {
      setPending(false);
    }
  }

  return modalSurface(() => onOpenChange(false), "New asset", (
    <form onSubmit={submit} className="mt-5 space-y-4">
      {fixedProjectId ? (
        <p className="text-xs text-muted-foreground">
          Project #{fixedProjectId}
        </p>
      ) : (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Project
          </label>
          <select
            title="Project"
            required
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
          >
            {projects.length === 0 ? (
              <option value="">No projects — create one first</option>
            ) : (
              projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))
            )}
          </select>
        </div>
      )}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Asset name
        </label>
        <input
          title="Asset name"
          placeholder="Sensor array A"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Asset type (optional)
        </label>
        <input
          value={assetType}
          onChange={(e) => setAssetType(e.target.value)}
          placeholder="e.g. bridge, retaining wall"
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={pending || projects.length === 0}
        >
          {pending ? "Creating…" : "Create asset"}
        </Button>
      </div>
    </form>
  ));
}

export function CreateDeviceDialog({
  open,
  onOpenChange,
  base,
  token,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  base: string;
  token: string;
  onCreated: () => void;
}) {
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [types, setTypes] = useState<ApiDeviceType[]>([]);
  const [assets, setAssets] = useState<ApiAsset[]>([]);
  const [projectId, setProjectId] = useState("");
  const [deviceTypeId, setDeviceTypeId] = useState("");
  const [assetId, setAssetId] = useState("");
  const [serial, setSerial] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [modelName, setModelName] = useState("");
  const [newDeviceId, setNewDeviceId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [enrollmentToken, setEnrollmentToken] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setSerial("");
      setDisplayName("");
      setModelName("");
      setNewDeviceId(null);
      setAssetId("");
      setError(null);
      setPending(false);
      setNewKey(null);
      setEnrollmentToken(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const [pr, tr] = await Promise.all([
        fetch(`${base}/api/projects/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${base}/api/device-types/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
      ]);
      if (cancelled) return;
      if (pr.ok) {
        const pj = (await pr.json()) as Paginated<ApiProject>;
        const list = pj.results ?? [];
        setProjects(list);
        if (list.length) setProjectId(String(list[0]!.id));
      }
      if (tr.ok) {
        const tj = (await tr.json()) as Paginated<ApiDeviceType>;
        const tlist = tj.results ?? [];
        setTypes(tlist);
        if (tlist.length) setDeviceTypeId(String(tlist[0]!.id));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, base, token]);

  const pidNum = Number(projectId);
  useEffect(() => {
    if (!open || !pidNum) {
      setAssets([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(`${base}/api/assets/?project=${pidNum}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (cancelled || !res.ok) return;
      const aj = (await res.json()) as Paginated<ApiAsset>;
      const list = aj.results ?? [];
      setAssets(list);
      setAssetId("");
    })();
    return () => {
      cancelled = true;
    };
  }, [open, base, token, pidNum]);

  if (!open) return null;

  if (newKey) {
    const done = async () => {
      if (newDeviceId != null) {
        try {
          await fetch(`${base}/api/devices/${newDeviceId}/acknowledge-credentials/`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          });
        } catch { /* ignore */ }
      }
      setNewKey(null);
      setEnrollmentToken(null);
      setNewDeviceId(null);
      onCreated();
      onOpenChange(false);
    };
    return modalSurface(() => onOpenChange(false), "Device credentials", (
      <div className="mt-5 space-y-5">
        {enrollmentToken ? (
          <div className="rounded-md border border-accent/30 bg-accent/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-accent/80">
              Enrollment token{" "}
              <span className="ml-1 rounded bg-accent/10 px-1.5 py-0.5 text-[10px] normal-case font-normal text-accent/70">
                valid 24 h · single-use
              </span>
            </p>
            <pre className="mt-2 overflow-auto rounded-lg border border-border bg-surface-active p-2.5 text-xs text-foreground break-all">
              {enrollmentToken}
            </pre>
            <p className="mt-2 text-xs text-muted leading-relaxed">
              Flash this into firmware. On first boot the device calls{" "}
              <code className="text-foreground">POST /api/iot/enroll/</code>{" "}
              with its serial + this token to receive its permanent API key automatically.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 text-xs"
              onClick={async () => {
                try { await navigator.clipboard.writeText(enrollmentToken); } catch { /* ignore */ }
              }}
            >
              Copy enrollment token
            </Button>
          </div>
        ) : null}
        <div className="rounded-md border border-border p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Direct API key{" "}
            <span className="ml-1 rounded bg-surface px-1.5 py-0.5 text-[10px] normal-case font-normal text-muted-foreground">
              copy once — not shown again
            </span>
          </p>
          <p className="mt-1 text-xs text-muted">
            Use as <code className="text-foreground">X-Device-Key</code> header on{" "}
            <code className="text-foreground">POST /api/iot/ingest/</code> directly.
          </p>
          <pre className="mt-2 overflow-auto rounded-lg border border-border bg-surface-active p-2.5 text-xs text-foreground break-all">
            {newKey}
          </pre>
          <Button
            type="button"
            variant="outline"
            className="mt-3 text-xs"
            onClick={async () => {
              try { await navigator.clipboard.writeText(newKey); } catch { /* ignore */ }
            }}
          >
            Copy API key
          </Button>
        </div>
        <div className="flex justify-end pt-1">
          <Button type="button" variant="primary" onClick={done}>
            Done
          </Button>
        </div>
      </div>
    ));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const proj = Number(projectId);
    const dt = Number(deviceTypeId);
    if (!proj || !dt) {
      setError("Select project and device type.");
      return;
    }
    setPending(true);
    try {
      const body: Record<string, unknown> = {
        serial_number: serial.trim(),
        display_name: displayName.trim() || "",
        model_name: modelName.trim() || "",
        project: proj,
        device_type: dt,
      };
      const aid = Number(assetId);
      if (assetId && !Number.isNaN(aid)) body.asset = aid;

      const res = await fetch(`${base}/api/devices/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: number;
        plain_api_key?: string;
        enrollment_token?: string;
      };
      if (!res.ok) {
        setError(formatApiError(data));
        setPending(false);
        return;
      }
      if (data.plain_api_key && typeof data.plain_api_key === "string") {
        if (typeof data.id === "number") setNewDeviceId(data.id);
        setNewKey(data.plain_api_key);
        if (data.enrollment_token) setEnrollmentToken(data.enrollment_token);
      } else {
        onCreated();
        onOpenChange(false);
      }
    } catch {
      setError("Network error.");
    } finally {
      setPending(false);
    }
  }

  return modalSurface(() => onOpenChange(false), "Register device", (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Project
        </label>
        <select
          title="Project"
          required
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        >
          {projects.length === 0 ? (
            <option value="">No projects</option>
          ) : (
            projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))
          )}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Device type
        </label>
        <select
          title="Device type"
          required
          value={deviceTypeId}
          onChange={(e) => setDeviceTypeId(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        >
          {types.length === 0 ? (
            <option value="">No types (seed Django)</option>
          ) : (
            types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))
          )}
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Display name
        </label>
        <input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Optional friendly label"
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Serial number
        </label>
        <input
          title="Serial number"
          placeholder="SN-00001"
          required
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Model name (optional)
        </label>
        <input
          title="Model name"
          placeholder="e.g. BME280"
          value={modelName}
          onChange={(e) => setModelName(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Asset (optional)
        </label>
        <select
          title="Asset"
          value={assetId}
          onChange={(e) => setAssetId(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        >
          <option value="">None</option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={
            pending || projects.length === 0 || types.length === 0 || !serial.trim()
          }
        >
          {pending ? "Registering…" : "Register device"}
        </Button>
      </div>
    </form>
  ));
}

// ---------------------------------------------------------------------------
// DeleteConfirmDialog
// ---------------------------------------------------------------------------

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  return modalSurface(
    () => onOpenChange(false),
    title,
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-lg border border-danger/20 bg-danger/5 p-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
        <p className="text-sm text-foreground">{description}</p>
      </div>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            setError("");
            try {
              await onConfirm();
              onOpenChange(false);
            } catch (e: unknown) {
              setError(e instanceof Error ? e.message : "Delete failed.");
            } finally {
              setPending(false);
            }
          }}
          className="bg-red-600 hover:bg-red-700 focus:ring-red-500"
        >
          {pending ? "Deleting…" : "Delete"}
        </Button>
      </div>
    </div>,
  );
}

// ---------------------------------------------------------------------------
// EditProjectDialog
// ---------------------------------------------------------------------------

export function EditProjectDialog({
  open,
  onOpenChange,
  project,
  accessToken,
  apiBase,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  project: { id: number; name: string; location?: string; status?: string } | null;
  accessToken: string;
  apiBase: string;
  onSuccess: () => void;
}) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("active");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (project) {
      setName(project.name);
      setLocation(project.location ?? "");
      setStatus(project.status ?? "active");
      setError("");
    }
  }, [project]);

  if (!open || !project) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Project name is required."); return; }
    setPending(true);
    setError("");
    try {
      const res = await fetch(`${apiBase}/api/projects/${project!.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name: name.trim(), location: location.trim() || undefined, status }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.detail ?? d.name?.[0] ?? `Error ${res.status}`);
      }
      onSuccess();
      onOpenChange(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setPending(false);
    }
  }

  return modalSurface(
    () => onOpenChange(false),
    "Edit project",
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Project name *
        </label>
        <input
          title="Project name"
          placeholder="My project"
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Location
        </label>
        <input
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City, site, or address"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Status
        </label>
        <select
          title="Project status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        >
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={pending || !name.trim()}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>,
  );
}

// ---------------------------------------------------------------------------
// EditDeviceDialog
// ---------------------------------------------------------------------------

export function EditDeviceDialog({
  open,
  onOpenChange,
  device,
  accessToken,
  apiBase,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  device: { id: number; serial_number: string; display_name?: string; onboarding_state?: string } | null;
  accessToken: string;
  apiBase: string;
  onSuccess: () => void;
}) {
  const [displayName, setDisplayName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (device) {
      setDisplayName(device.display_name ?? "");
      setError("");
    }
  }, [device]);

  if (!open || !device) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      const res = await fetch(`${apiBase}/api/devices/${device!.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ display_name: displayName.trim() || undefined }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.detail ?? `Error ${res.status}`);
      }
      onSuccess();
      onOpenChange(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setPending(false);
    }
  }

  return modalSurface(
    () => onOpenChange(false),
    `Edit device — ${device.serial_number}`,
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Display name
        </label>
        <input
          className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder={device.serial_number}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Serial number ({device.serial_number}) cannot be changed.
        </p>
      </div>
      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>,
  );
}
