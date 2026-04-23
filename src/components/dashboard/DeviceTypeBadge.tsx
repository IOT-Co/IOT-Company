import type { DeviceCategoryId } from "@/lib/iot/types";
import { getDeviceTypeConfig } from "@/lib/iot/deviceTypeConfig";

export function DeviceTypeBadge({ category }: { category: DeviceCategoryId }) {
  const cfg = getDeviceTypeConfig(category);
  return (
    <span className="inline-flex rounded-sm border border-border bg-surface-highlight px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
      {cfg.shortLabel}
    </span>
  );
}
