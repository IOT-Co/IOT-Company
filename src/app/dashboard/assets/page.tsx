import { AssetsFleetClient } from "./AssetsFleetClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Assets",
  description: "Structures and monitored zones linked to instrumentation.",
};

export default function DashboardAssetsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Assets
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Bridge spans, tower cores, tunnel segments, and civil zones—each tied
        to projects and device groups. With the Django API and JWT, this list
        loads from <code className="text-xs">/api/assets/</code>; otherwise demo
        cards are shown.
      </p>
      <AssetsFleetClient />
    </div>
  );
}
