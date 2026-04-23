"use client";

import { Button } from "@/components/ui/Button";
import type { Paginated } from "@/lib/api/django";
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
        className="relative z-10 w-full max-w-md rounded-sm border border-border bg-background p-6 shadow-xl"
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
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Location
        </label>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="mt-2 w-full resize-y rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Status
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        >
          <option value="healthy">Healthy</option>
          <option value="warning">Warning</option>
          <option value="degraded">Degraded</option>
        </select>
      </div>
      {error ? (
        <p className="text-sm text-red-400/90" role="alert">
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
            required
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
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
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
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
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      {error ? (
        <p className="text-sm text-red-400/90" role="alert">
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
    return modalSurface(() => onOpenChange(false), "Device API key", (
      <div className="mt-5 space-y-4">
        <p className="text-sm leading-relaxed text-muted">
          Copy this key now. It is shown only once. Use it as{" "}
          <code className="text-xs text-foreground">X-Device-Key</code> for{" "}
          <code className="text-xs text-foreground">POST /api/iot/ingest/</code>
          .
        </p>
        <pre className="max-h-32 overflow-auto rounded-sm border border-border bg-surface-active p-3 text-xs text-foreground break-all">
          {newKey}
        </pre>
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(newKey);
              } catch {
                /* ignore */
              }
            }}
          >
            Copy
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={async () => {
              if (newDeviceId != null) {
                try {
                  await fetch(`${base}/api/devices/${newDeviceId}/acknowledge-credentials/`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                  });
                } catch {
                  /* ignore */
                }
              }
              setNewKey(null);
              setNewDeviceId(null);
              onCreated();
              onOpenChange(false);
            }}
          >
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
      };
      if (!res.ok) {
        setError(formatApiError(data));
        setPending(false);
        return;
      }
      if (data.plain_api_key && typeof data.plain_api_key === "string") {
        if (typeof data.id === "number") setNewDeviceId(data.id);
        setNewKey(data.plain_api_key);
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
          required
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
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
          required
          value={deviceTypeId}
          onChange={(e) => setDeviceTypeId(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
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
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Serial number
        </label>
        <input
          required
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Model name (optional)
        </label>
        <input
          value={modelName}
          onChange={(e) => setModelName(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Asset (optional)
        </label>
        <select
          value={assetId}
          onChange={(e) => setAssetId(e.target.value)}
          className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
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
        <p className="text-sm text-red-400/90" role="alert">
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
