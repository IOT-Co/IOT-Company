import { MonitoringNotesClient } from "./MonitoringNotesClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notes",
  description: "Monitoring notes and operational context for your programs.",
};

export default function NotesPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Operations
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Monitoring notes
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          A shared timeline for site context, technician handoffs, and report commentary.
          Keep your team aligned with timestamped operational notes per location.
        </p>
      </div>
      <MonitoringNotesClient />
    </div>
  );
}
