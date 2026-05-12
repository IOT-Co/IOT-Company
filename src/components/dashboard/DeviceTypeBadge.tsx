import type { DeviceCategoryId } from "@/lib/iot/types";
import { getDeviceTypeConfig } from "@/lib/iot/deviceTypeConfig";

export function DeviceTypeBadge({ category }: { category: DeviceCategoryId }) {
  const cfg = getDeviceTypeConfig(category);
  return (
    <span className="inline-flex items-center rounded-lg border border-[#0f172a]/10 bg-[#f0f6ff] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#2563eb]">
      {cfg.shortLabel}
    </span>
  );
}
