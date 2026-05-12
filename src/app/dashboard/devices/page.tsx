import { DevicesFleetClient } from "./DevicesFleetClient";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Devices",
  description: "Fleet inventory across projects, assets, and sensor categories.",
};

export default function DashboardDevicesPage() {
  return (
    <div className="mx-auto max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
            Fleet
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Devices
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Your complete device inventory — filter by status, type, and location. Register new
            sensors or export fleet data for compliance reporting.
          </p>
        </div>
        <Link
          href="/dashboard/devices/setup"
          className="shrink-0 rounded-xl bg-[#2563eb] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1d4ed8] transition-colors"
        >
          + Set up new device
        </Link>
      </div>
      <Suspense fallback={null}>
        <DevicesFleetClient />
      </Suspense>
    </div>
  );
}
