import type { UploadedTelemetryFile } from "@/lib/iot/types";

export async function uploadTelemetryCsv(
  base: string,
  token: string,
  file: File,
  opts: { device?: number; asset?: number; project?: number } = {},
): Promise<{ data: UploadedTelemetryFile | null; error: string | null }> {
  const form = new FormData();
  form.append("file", file);
  if (opts.device) form.append("device", String(opts.device));
  if (opts.asset) form.append("asset", String(opts.asset));
  if (opts.project) form.append("project", String(opts.project));

  try {
    const res = await fetch(`${base}/api/telemetry-uploads/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const raw = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const detail =
        typeof raw.detail === "string"
          ? raw.detail
          : `Upload failed (HTTP ${res.status}).`;
      return { data: null, error: detail };
    }
    return { data: raw as unknown as UploadedTelemetryFile, error: null };
  } catch {
    return { data: null, error: "Network error — could not reach the upload service." };
  }
}

export async function listTelemetryUploads(
  base: string,
  token: string,
): Promise<UploadedTelemetryFile[]> {
  try {
    const res = await fetch(`${base}/api/telemetry-uploads/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as
      | { results?: UploadedTelemetryFile[] }
      | UploadedTelemetryFile[];
    return Array.isArray(data) ? data : (data.results ?? []);
  } catch {
    return [];
  }
}

export async function getTelemetryUpload(
  base: string,
  token: string,
  uploadId: number,
): Promise<UploadedTelemetryFile | null> {
  try {
    const res = await fetch(`${base}/api/telemetry-uploads/${uploadId}/`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as UploadedTelemetryFile;
  } catch {
    return null;
  }
}

export async function reanalyzeTelemetryUpload(
  base: string,
  token: string,
  uploadId: number,
): Promise<{ data: UploadedTelemetryFile | null; error: string | null }> {
  try {
    const res = await fetch(`${base}/api/telemetry-uploads/${uploadId}/reanalyze/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: "{}",
    });
    const raw = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        data: null,
        error: typeof raw.detail === "string" ? raw.detail : "Re-analysis failed.",
      };
    }
    return { data: raw as unknown as UploadedTelemetryFile, error: null };
  } catch {
    return { data: null, error: "Network error during re-analysis." };
  }
}
