import { DevicesFleetClient } from "./DevicesFleetClient";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Devices",
  description: "Fleet inventory across projects, assets, and sensor categories.",
};

export default function DashboardDevicesPage() {
  return (
    <div className="mx-auto max-w-[1400px]">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Devices
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Filter by status, type, and project. With Django JWT, data loads from{" "}
        <code className="text-xs">/api/devices/</code>. Use{" "}
        <strong className="font-medium text-foreground">Register device</strong>{" "}
        to provision hardware (owner/engineer roles); otherwise mock fleet data
        is shown when the API is unavailable.
      </p>
      <Suspense fallback={null}>
        <DevicesFleetClient />
      </Suspense>
    </div>
  );
}
