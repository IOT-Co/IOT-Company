"use client";

import { Button } from "@/components/ui/Button";
import {
  createMonitoringNote,
  deleteMonitoringNote,
  fetchMonitoringNotes,
  patchMonitoringNote,
  type MonitoringNoteRow,
} from "@/lib/api/monitoringNotes";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type { ApiAssetRow } from "@/lib/api/fleet";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type ApiProject = { id: number; name: string };

export function MonitoringNotesClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canMutate = session?.user?.role !== "viewer";
  const live = status === "authenticated" && !!base && !!token;

  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [projectFilter, setProjectFilter] = useState<string>("");
  const [notes, setNotes] = useState<MonitoringNoteRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [formProject, setFormProject] = useState<string>("");
  const [formAsset, setFormAsset] = useState<string>("");
  const [assets, setAssets] = useState<ApiAssetRow[]>([]);
  const [body, setBody] = useState("");
  const [formErr, setFormErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const loadNotes = useCallback(async () => {
    if (!base || !token) return;
    const out = await fetchMonitoringNotes(base, token, { pageSize: 100 });
    if (!out.ok) {
      setFailed(true);
      setNotes(null);
      return;
    }
    setNotes(out.rows);
    setFailed(false);
  }, [base, token]);

  useEffect(() => {
    if (!live) return;
    let c = false;
    (async () => {
      const res = await fetch(`${base}/api/projects/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (c || !res.ok) return;
      const data = (await res.json()) as Paginated<ApiProject>;
      const list = data.results ?? [];
      setProjects(list);
      if (!formProject && list.length === 1) {
        setFormProject(String(list[0].id));
      }
    })();
    return () => {
      c = true;
    };
  }, [live, base, token, formProject]);

  useEffect(() => {
    if (!live) return;
    void loadNotes();
  }, [live, loadNotes]);

  useEffect(() => {
    if (!live || !base || !token || !formProject) {
      setAssets([]);
      return;
    }
    let c = false;
    (async () => {
      const res = await fetch(
        `${base}/api/assets/?project=${encodeURIComponent(formProject)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      );
      if (c || !res.ok) return;
      const data = (await res.json()) as Paginated<ApiAssetRow>;
      setAssets(data.results ?? []);
    })();
    return () => {
      c = true;
    };
  }, [live, base, token, formProject]);

  const filteredNotes = useMemo(() => {
    if (!notes) return [];
    if (!projectFilter) return notes;
    const pid = Number(projectFilter);
    if (Number.isNaN(pid)) return notes;
    return notes.filter((n) => n.project === pid);
  }, [notes, projectFilter]);

  const projectName = useMemo(() => {
    const m = new Map(projects.map((p) => [p.id, p.name]));
    return (id: number | null) =>
      id == null ? "—" : m.get(id) ?? `Project ${id}`;
  }, [projects]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormErr(null);
    if (!base || !token || !canMutate) return;
    const pid = Number(formProject);
    if (!formProject || Number.isNaN(pid)) {
      setFormErr("Select a program.");
      return;
    }
    const text = body.trim();
    if (!text) {
      setFormErr("Enter note text.");
      return;
    }
    setPending(true);
    const aid =
      formAsset && formAsset !== "" ? Number(formAsset) : null;
    const res = await createMonitoringNote(base, token, {
      project: pid,
      body: text,
      asset: aid != null && !Number.isNaN(aid) ? aid : null,
    });
    setPending(false);
    if (!res.ok) {
      setFormErr(res.error);
      return;
    }
    setBody("");
    setFormAsset("");
    await loadNotes();
  }

  async function saveEdit(id: number) {
    if (!base || !token) return;
    const text = editDraft.trim();
    if (!text) return;
    setPending(true);
    const res = await patchMonitoringNote(base, token, id, text);
    setPending(false);
    if (res.ok) {
      setEditingId(null);
      await loadNotes();
    }
  }

  async function remove(id: number) {
    if (!base || !token) return;
    if (!window.confirm("Delete this note?")) return;
    setPending(true);
    const ok = await deleteMonitoringNote(base, token, id);
    setPending(false);
    if (ok) await loadNotes();
  }

  if (!live) {
    return (
      <p className="mt-10 text-sm text-muted">
        Sign in with Django JWT and set{" "}
        <code className="text-xs">NEXT_PUBLIC_DJANGO_API_URL</code> to use
        monitoring notes.
      </p>
    );
  }

  if (failed || notes === null) {
    return (
      <div className="mt-10 space-y-4">
        <p className="text-sm text-muted">
          {failed ? "Could not load notes." : "Loading notes…"}
        </p>
        {failed ? (
          <Button type="button" variant="outline" onClick={() => void loadNotes()}>
            Retry
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mt-10 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-[200px]">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Filter by program
          </label>
          <select
            className="mt-2 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
          >
            <option value="">All programs</option>
            {projects.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {canMutate ? (
        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            New note
          </h2>
          <p className="mt-1 text-sm text-muted">
            Operational context for your team. Optionally scope to an asset.
            Notes created from report generation also appear here.
          </p>
          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs text-muted-foreground">Program</label>
                <select
                  required
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                  value={formProject}
                  onChange={(e) => {
                    setFormProject(e.target.value);
                    setFormAsset("");
                  }}
                >
                  <option value="">Select…</option>
                  {projects.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  Asset (optional)
                </label>
                <select
                  className="mt-1 w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                  value={formAsset}
                  onChange={(e) => setFormAsset(e.target.value)}
                  disabled={!formProject}
                >
                  <option value="">Program-wide</option>
                  {assets.map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Note</label>
              <textarea
                className="mt-1 min-h-[120px] w-full rounded-sm border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Site visit findings, instrumentation changes, stakeholder requests…"
              />
            </div>
            {formErr ? (
              <p className="text-sm text-amber-900/90">{formErr}</p>
            ) : null}
            <Button type="submit" variant="primary" disabled={pending}>
              {pending ? "Saving…" : "Add note"}
            </Button>
          </form>
        </section>
      ) : (
        <p className="text-sm text-muted">
          Viewer role: you can read notes but not create or edit them.
        </p>
      )}

      <section>
        <h2 className="font-display text-lg font-semibold text-foreground">
          Timeline
        </h2>
        {filteredNotes.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No notes yet for this filter. Add one above or generate a report with
            a note body on the{" "}
            <Link href="/dashboard/reports" className="text-accent hover:underline">
              Reports
            </Link>{" "}
            page.
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {filteredNotes.map((n) => (
                <li key={n.id} className="tg-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        {new Date(n.created_at).toLocaleString()} ·{" "}
                        {n.author_email || `User #${n.author}`}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {projectName(n.project)}
                        {n.asset != null ? (
                          <>
                            {" "}
                            ·{" "}
                            <Link
                              href={`/dashboard/assets/${n.asset}`}
                              className="text-accent hover:underline"
                            >
                              Asset #{n.asset}
                            </Link>
                          </>
                        ) : null}
                        {n.report != null ? (
                          <span className="text-muted-foreground">
                            {" "}
                            · Linked to report #{n.report}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    {canMutate ? (
                      <div className="flex flex-wrap gap-2">
                        {editingId === n.id ? (
                          <>
                            <Button
                              type="button"
                              variant="primary"
                              className="text-xs"
                              disabled={pending}
                              onClick={() => void saveEdit(n.id)}
                            >
                              Save
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="text-xs"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              className="text-xs"
                              onClick={() => {
                                setEditingId(n.id);
                                setEditDraft(n.body);
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="text-xs text-rose-300/90"
                              onClick={() => void remove(n.id)}
                            >
                              Delete
                            </Button>
                          </>
                        )}
                      </div>
                    ) : null}
                  </div>
                  {editingId === n.id ? (
                    <textarea
                      className="mt-4 min-h-[100px] w-full rounded-sm border border-border bg-background px-3 py-2 text-sm"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                    />
                  ) : (
                    <p className="mt-4 whitespace-pre-wrap text-sm text-foreground">
                      {n.body}
                    </p>
                  )}
                </li>
              ))}
          </ul>
        )}
      </section>
    </div>
  );
}
