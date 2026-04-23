import { MonitoringNotesClient } from "./MonitoringNotesClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notes",
  description: "Monitoring notes and operational context for your programs.",
};

export default function NotesPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Monitoring notes
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Shared timeline for site context, handoffs, and report-linked commentary.
        Data loads from <code className="text-xs">GET/POST /api/notes/</code> when
        the Django API is configured.
      </p>
      <MonitoringNotesClient />
    </div>
  );
}
