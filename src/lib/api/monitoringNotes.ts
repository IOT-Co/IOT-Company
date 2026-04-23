import type { Paginated } from "@/lib/api/django";

export type MonitoringNoteRow = {
  id: number;
  project: number | null;
  asset: number | null;
  report: number | null;
  author: number;
  author_email: string;
  body: string;
  created_at: string;
};

export async function fetchMonitoringNotes(
  base: string,
  token: string,
  opts?: { pageSize?: number },
): Promise<{ ok: true; rows: MonitoringNoteRow[] } | { ok: false }> {
  try {
    const pageSize = opts?.pageSize ?? 100;
    const res = await fetch(`${base}/api/notes/?page_size=${pageSize}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as Paginated<MonitoringNoteRow>;
    return { ok: true, rows: data.results ?? [] };
  } catch {
    return { ok: false };
  }
}

export async function createMonitoringNote(
  base: string,
  token: string,
  body: { project: number; body: string; asset?: number | null },
): Promise<{ ok: true; note: MonitoringNoteRow } | { ok: false; error: string }> {
  const res = await fetch(`${base}/api/notes/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      project: body.project,
      body: body.body,
      asset: body.asset ?? null,
    }),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { detail?: string };
    return {
      ok: false,
      error: typeof err.detail === "string" ? err.detail : "Could not save note.",
    };
  }
  const note = (await res.json()) as MonitoringNoteRow;
  return { ok: true, note };
}

export async function patchMonitoringNote(
  base: string,
  token: string,
  id: number,
  body: string,
): Promise<{ ok: true; note: MonitoringNoteRow } | { ok: false; error: string }> {
  const res = await fetch(`${base}/api/notes/${id}/`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ body }),
  });
  if (!res.ok) {
    return { ok: false, error: "Could not update note." };
  }
  const note = (await res.json()) as MonitoringNoteRow;
  return { ok: true, note };
}

export async function deleteMonitoringNote(
  base: string,
  token: string,
  id: number,
): Promise<boolean> {
  const res = await fetch(`${base}/api/notes/${id}/`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.ok;
}
