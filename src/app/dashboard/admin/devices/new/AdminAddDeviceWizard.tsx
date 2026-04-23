"use client";

import { CreateAssetDialog, CreateProjectDialog } from "@/components/dashboard/ProvisioningDialogs";
import { Button } from "@/components/ui/Button";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Co = { id: number; name: string };
type Pj = { id: number; name: string; company: number };
type As = { id: number; name: string; project: number };
type Dt = { id: number; name: string; slug: string };

const steps = [
  "Customer",
  "Project",
  "Asset",
  "Device type",
  "Identity",
  "Review",
  "Credentials",
  "Connection",
  "Done",
] as const;

export function AdminAddDeviceWizard() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken ?? "";
  const live = status === "authenticated" && !!base && !!token;

  const [step, setStep] = useState(0);
  const [companies, setCompanies] = useState<Co[]>([]);
  const [projects, setProjects] = useState<Pj[]>([]);
  const [assets, setAssets] = useState<As[]>([]);
  const [types, setTypes] = useState<Dt[]>([]);

  const [companyId, setCompanyId] = useState<number | "">("");
  const [projectId, setProjectId] = useState<number | "">("");
  const [assetId, setAssetId] = useState<number | "">("");
  const [typeId, setTypeId] = useState<number | "">("");
  const [serial, setSerial] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [modelName, setModelName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [plainKey, setPlainKey] = useState<string | null>(null);
  const [newDeviceId, setNewDeviceId] = useState<number | null>(null);
  const [conn, setConn] = useState<Record<string, unknown> | null>(null);

  const [projOpen, setProjOpen] = useState(false);
  const [assetOpen, setAssetOpen] = useState(false);

  const loadBase = useCallback(async () => {
    if (!base || !token) return;
    const [cr, pr, tr] = await Promise.all([
      fetch(`${base}/api/companies/`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
      fetch(`${base}/api/projects/?page_size=500`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
      fetch(`${base}/api/device-types/?page_size=200`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
    ]);
    if (cr.ok) {
      const j = (await cr.json()) as Paginated<Co>;
      const list = j.results ?? [];
      setCompanies(list);
      if (list.length && companyId === "") setCompanyId(list[0]!.id);
    }
    if (pr.ok) {
      const j = (await pr.json()) as Paginated<Pj>;
      setProjects(j.results ?? []);
    }
    if (tr.ok) {
      const j = (await tr.json()) as Paginated<Dt>;
      const tl = j.results ?? [];
      setTypes(tl);
      if (tl.length && typeId === "") setTypeId(tl[0]!.id);
    }
    // companyId/typeId only gate default selection when still empty; omitting them
    // from deps avoids refetch loops when the user changes dropdowns.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional
  }, [base, token]);

  useEffect(() => {
    if (!live) return;
    loadBase();
  }, [live, loadBase]);

  const projectsForCo = useMemo(() => {
    if (companyId === "") return [];
    return projects.filter((p) => p.company === companyId);
  }, [projects, companyId]);

  const pidNum = projectId === "" ? 0 : Number(projectId);
  useEffect(() => {
    if (!live || !base || !token || !pidNum) {
      setAssets([]);
      return;
    }
    let c = false;
    (async () => {
      const res = await fetch(`${base}/api/assets/?project=${pidNum}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (c || !res.ok) return;
      const j = (await res.json()) as Paginated<As>;
      setAssets(j.results ?? []);
      setAssetId("");
    })();
    return () => {
      c = true;
    };
  }, [live, base, token, pidNum]);

  async function createDevice() {
    if (!base || !token) return;
    setErr(null);
    setPending(true);
    try {
      const body: Record<string, unknown> = {
        serial_number: serial.trim(),
        display_name: displayName.trim(),
        model_name: modelName.trim(),
        project: Number(projectId),
        device_type: Number(typeId),
      };
      const aid = assetId === "" ? null : Number(assetId);
      if (aid) body.asset = aid;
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
        detail?: string;
      };
      if (!res.ok) {
        setErr(typeof data.detail === "string" ? data.detail : "Create failed");
        return;
      }
      if (data.id) setNewDeviceId(data.id);
      if (data.plain_api_key) setPlainKey(data.plain_api_key);
      setStep(6);
    } finally {
      setPending(false);
    }
  }

  async function loadConn() {
    if (!base || !token || !newDeviceId) return;
    const res = await fetch(`${base}/api/devices/${newDeviceId}/connection-instructions/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.ok) setConn((await res.json()) as Record<string, unknown>);
  }

  async function ack(): Promise<boolean> {
    if (!base || !token || !newDeviceId) return false;
    const res = await fetch(`${base}/api/devices/${newDeviceId}/acknowledge-credentials/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { detail?: unknown };
      const msg =
        typeof body.detail === "string"
          ? body.detail
          : "Could not acknowledge credentials (wrong onboarding state?).";
      setErr(msg);
      return false;
    }
    return true;
  }

  if (!live) return <p className="text-sm text-muted">Sign in with Django staff.</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Step {step + 1} / {steps.length}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-foreground">Add device</h1>
        <p className="mt-2 text-sm text-muted">{steps[step]}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {steps.map((label, i) => (
          <span
            key={label}
            className={`rounded-full px-3 py-1 text-xs ${
              i === step ? "bg-accent/20 text-accent" : "bg-surface text-muted-foreground"
            }`}
          >
            {i + 1}. {label}
          </span>
        ))}
      </div>

      {err ? <p className="text-sm text-red-400/90">{err}</p> : null}

      {step === 0 ? (
        <div className="space-y-4">
          <label className="block text-xs font-semibold uppercase text-muted-foreground">Company</label>
          <select
            className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            value={companyId === "" ? "" : String(companyId)}
            onChange={(e) => {
              setCompanyId(e.target.value ? Number(e.target.value) : "");
              setProjectId("");
            }}
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <Button type="button" variant="primary" onClick={() => setStep(1)} disabled={companyId === ""}>
            Next
          </Button>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase text-muted-foreground">Project</label>
            <Button type="button" variant="outline" onClick={() => setProjOpen(true)}>
              New project
            </Button>
          </div>
          <select
            className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            value={projectId === "" ? "" : String(projectId)}
            onChange={(e) => setProjectId(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">Select project</option>
            {projectsForCo.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <CreateProjectDialog
            open={projOpen}
            onOpenChange={setProjOpen}
            base={base!}
            token={token}
            onCreated={loadBase}
            companyId={companyId === "" ? undefined : companyId}
          />
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button type="button" variant="primary" onClick={() => setStep(2)} disabled={projectId === ""}>
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase text-muted-foreground">Asset (optional)</label>
            <Button type="button" variant="outline" onClick={() => setAssetOpen(true)} disabled={!pidNum}>
              New asset
            </Button>
          </div>
          <select
            className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            value={assetId === "" ? "" : String(assetId)}
            onChange={(e) => setAssetId(e.target.value ? Number(e.target.value) : "")}
          >
            <option value="">None</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <CreateAssetDialog
            open={assetOpen}
            onOpenChange={setAssetOpen}
            base={base!}
            token={token}
            fixedProjectId={pidNum || undefined}
            onCreated={loadBase}
          />
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button type="button" variant="primary" onClick={() => setStep(3)}>
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-4">
          <label className="text-xs font-semibold uppercase text-muted-foreground">Device type</label>
          <select
            className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            value={typeId === "" ? "" : String(typeId)}
            onChange={(e) => setTypeId(e.target.value ? Number(e.target.value) : "")}
          >
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.slug})
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button type="button" variant="primary" onClick={() => setStep(4)} disabled={typeId === ""}>
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Serial number</label>
            <input
              required
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
              className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Display name</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Model</label>
            <input
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(3)}>
              Back
            </Button>
            <Button type="button" variant="primary" onClick={() => setStep(5)} disabled={!serial.trim()}>
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {step === 5 ? (
        <div className="space-y-4 rounded-xl border border-border bg-surface/20 p-5 text-sm">
          <p>Company #{companyId}</p>
          <p>Project #{projectId}</p>
          <p>Asset: {assetId === "" ? "—" : `#${assetId}`}</p>
          <p>Type #{typeId}</p>
          <p className="font-mono">Serial {serial}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(4)}>
              Back
            </Button>
            <Button type="button" variant="primary" onClick={() => void createDevice()} disabled={pending}>
              {pending ? "Saving…" : "Generate credentials"}
            </Button>
          </div>
        </div>
      ) : null}

      {step === 6 && plainKey ? (
        <div className="space-y-4">
          <p className="text-sm text-muted">Copy the API key now. It is only shown once.</p>
          <pre className="max-h-40 overflow-auto rounded-sm border border-border bg-surface-active p-3 text-xs break-all">
            {plainKey}
          </pre>
          <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(plainKey)}>
            Copy key
          </Button>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="primary"
              onClick={async () => {
                setErr(null);
                const ok = await ack();
                if (!ok) return;
                await loadConn();
                setStep(7);
              }}
            >
              I saved the key — connection details
            </Button>
          </div>
        </div>
      ) : null}

      {step === 7 && conn ? (
        <div className="space-y-4">
          <p className="text-sm text-muted">Ingest endpoint and sample payload</p>
          <pre className="max-h-64 overflow-auto rounded-sm border border-border bg-surface-active p-3 text-xs">
            {JSON.stringify(conn.sample_payload ?? {}, null, 2)}
          </pre>
          {typeof conn.curl_example === "string" ? (
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-sm border border-border bg-surface-active p-3 text-xs">
              {conn.curl_example}
            </pre>
          ) : null}
          <Button type="button" variant="primary" onClick={() => setStep(8)}>
            Finish
          </Button>
        </div>
      ) : null}

      {step === 8 ? (
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            Device is registered and set to <span className="font-mono text-xs">awaiting first data</span>.
            The first valid POST to the ingest API will mark it active in the dashboard.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button href={`/dashboard/devices/${newDeviceId ?? ""}`} variant="outline">
              Open in dashboard
            </Button>
            <Button href="/dashboard/admin/devices" variant="primary">
              Back to registry
            </Button>
          </div>
        </div>
      ) : null}

      <p className="text-xs text-muted">
        <Link href="/dashboard/admin/devices" className="text-accent hover:underline">
          Cancel
        </Link>
      </p>
    </div>
  );
}
