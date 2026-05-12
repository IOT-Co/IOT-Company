import { AssetsFleetClient } from "./AssetsFleetClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Assets",
  description: "Monitored zones and locations linked to your sensor network.",
};

export default function DashboardAssetsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Infrastructure
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Assets
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Monitored locations and zones, each linked to projects and device groups. Track
          health, activity, and alert status across your entire sensor network.
        </p>
      </div>
      <AssetsFleetClient />
    </div>
  );
}
