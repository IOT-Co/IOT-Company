import { DataExplorerClient } from "./DataExplorerClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data",
  description: "Deep exploration of time-series by project, asset, and device.",
};

export default function DashboardDataPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Data explorer
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Selectors drive chart modules from device-type configuration. Wire to
        your historian or warehouse in production.
      </p>
      <div className="mt-10">
        <DataExplorerClient />
      </div>
    </div>
  );
}
