"use client";

import { Button } from "@/components/ui/Button";
import { useCallback, useEffect, useState } from "react";
import { useReportsApi } from "./ReportsApiContext";

type CatalogAction =
  | { kind: "sync_csv" }
  | { kind: "async_csv" }
  | { kind: "async_xlsx" }
  | { kind: "pdf"; note: string };

const CATALOG: readonly {
  title: string;
  description: string;
  cadence: string;
  action: CatalogAction;
}[] = [
  {
    title: "Weekly monitoring summary",
    description:
      "Executive-style PDF: KPIs, alert summary, and device availability for the selected program.",
    cadence: "Weekly",
    action: { kind: "pdf", note: "Weekly monitoring summary (catalog)" },
  },
  {
    title: "Monthly environmental trend report",
    description:
      "Multi-sheet workbook: temperature and humidity trends, threshold events, and device performance for compliance review.",
    cadence: "Monthly",
    action: { kind: "async_xlsx" },
  },
  {
    title: "Alert history export",
    description:
      "Chronological alarm register with status and acknowledgement metadata for audit support.",
    cadence: "On demand",
    action: { kind: "async_csv" },
  },
  {
    title: "Device health report",
    description:
      "Operational posture: power, RF link, and firmware indicators for maintenance planning.",
    cadence: "Quarterly",
    action: { kind: "async_xlsx" },
  },
  {
    title: "Asset summary report",
    description:
      "Program-level PDF summarizing instrumented assets, recent readings, and open issues.",
    cadence: "On demand",
    action: {
      kind: "pdf",
      note: "Asset summary report (catalog)",
    },
  },
];

export function ReportCatalogClient() {
  const { live, sessionStatus, base, token, projectId, refreshLists } =
    useReportsApi();
  const [busyTitle, setBusyTitle] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  /** Avoid SSR vs client mismatch (session / API base / project list differ before mount). */
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const run = useCallback(
    async (title: string, action: CatalogAction) => {
      if (!live || !base || !token || !projectId) {
        setBanner(
          "Sign in with an engineer or owner account and select a project in the hub above.",
        );
        return;
      }
      setBusyTitle(title);
      setBanner(null);
      try {
        if (action.kind === "sync_csv") {
          const res = await fetch(
            `${base}/api/readings/export/?project=${encodeURIComponent(projectId)}`,
            { headers: { Authorization: `Bearer ${token}` } },
          );
          if (!res.ok) {
            setBanner("Readings export failed. Verify connectivity and permissions.");
            return;
          }
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `readings_${projectId}.csv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          setBanner("CSV download initiated in your browser.");
          return;
        }
        if (action.kind === "async_csv" || action.kind === "async_xlsx") {
          const res = await fetch(`${base}/api/export-jobs/`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              export_type: action.kind === "async_csv" ? "csv" : "xlsx",
              project: Number(projectId),
            }),
          });
          if (res.ok) {
            setBanner(
              `${action.kind === "async_csv" ? "CSV" : "Excel"} export submitted. Monitor status under Export jobs.`,
            );
            await refreshLists();
          } else {
            setBanner("Export could not be queued. Verify permissions and try again.");
          }
          return;
        }
        if (action.kind === "pdf") {
          const res = await fetch(`${base}/api/reports/`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              project: Number(projectId),
              report_type: "monitoring_summary",
              note_body: action.note,
            }),
          });
          if (res.status === 202 || res.ok) {
            setBanner(
              "PDF report queued. It will appear under Recent PDF reports when generation completes.",
            );
            await refreshLists();
          } else {
            setBanner("PDF report could not be queued. Verify permissions and inputs.");
          }
        }
      } catch {
        setBanner("Network error. Could not reach the API — check your connection and try again.");
      } finally {
        setBusyTitle(null);
      }
    },
    [live, base, token, projectId, refreshLists],
  );

  const gateDisabled = !live || !projectId;
  const hint = !live
    ? sessionStatus === "authenticated"
      ? "Configure API access (see notice above) to enable exports."
      : "Sign in as engineer or owner to run exports and reports."
    : !projectId
      ? "Select or create a project to enable actions."
      : null;

  return (
    <div className="mt-6">
      {banner ? (
        <p className="mb-4 tg-card px-4 py-3 text-sm text-muted">
          {banner}
        </p>
      ) : null}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CATALOG.map((r) => (
          <div
            key={r.title}
            className="flex flex-col tg-card p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {r.cadence}
            </p>
            <h3 className="mt-2 font-display text-base font-semibold text-foreground">
              {r.title}
            </h3>
            <p className="mt-2 flex-1 text-sm text-muted">{r.description}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-5 w-full min-w-0"
              disabled={
                !hydrated || gateDisabled || busyTitle === r.title
              }
              onClick={() => void run(r.title, r.action)}
            >
              {busyTitle === r.title
                ? "Processing…"
                : r.action.kind === "sync_csv"
                  ? "Download readings (CSV)"
                  : r.action.kind === "pdf"
                    ? "Queue PDF report"
                    : "Queue export"}
            </Button>
            {hint ? (
              <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
