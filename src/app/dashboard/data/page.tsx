import { DataExplorerClient } from "./DataExplorerClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Explorer",
  description: "Deep exploration of time-series environmental data by project, asset, and device.",
};

export default function DashboardDataPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Analytics
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Data Explorer
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Explore time-series readings from any device, filter by date range, and export
          to CSV for compliance reports or audit submissions.
        </p>
      </div>
      <div className="mt-8">
        <DataExplorerClient />
      </div>
    </div>
  );
}
