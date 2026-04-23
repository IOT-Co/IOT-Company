import type { IoTAsset } from "@/lib/iot/types";
import { liveProjectLabel } from "@/lib/iot/projectDisplay";
import Link from "next/link";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

type AssetStatusCardProps = {
  asset: IoTAsset;
  /** Open anomaly events linked to this asset (API scope). */
  openAnomalyCount?: number;
};

export function AssetStatusCard({ asset, openAnomalyCount }: AssetStatusCardProps) {
  return (
    <div className="tg-card p-5 transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-foreground">
            {asset.name}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {liveProjectLabel(asset.projectId, asset.projectDisplayName)}
          </p>
        </div>
        <ProjectStatusBadge status={asset.health} />
      </div>
      <p className="mt-4 text-sm text-muted">{asset.latestReadingSummary}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        {asset.deviceIds.length} linked device
        {asset.deviceIds.length === 1 ? "" : "s"}
        {openAnomalyCount != null && openAnomalyCount > 0 ? (
          <span className="mt-1 block text-amber-300/90">
            {openAnomalyCount} open anomaly event
            {openAnomalyCount === 1 ? "" : "s"}
          </span>
        ) : openAnomalyCount === 0 ? (
          <span className="mt-1 block text-muted-foreground">
            No open anomalies on this asset
          </span>
        ) : null}
      </p>
      <div className="mt-4 flex flex-wrap gap-4">
        <Link
          href={`/dashboard/assets/${asset.id}`}
          className="text-sm font-medium text-accent hover:text-foreground"
        >
          View asset →
        </Link>
        <Link
          href={`/dashboard/projects/${asset.projectId}`}
          className="text-sm font-medium text-muted hover:text-foreground"
        >
          Open program →
        </Link>
      </div>
    </div>
  );
}
