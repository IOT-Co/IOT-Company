import type { ReadingsRangePreset } from "@/lib/iot/readingsTimeRange";

/** X-axis tick label from epoch ms for the selected readings window. */
export function formatChartAxisTick(
  ms: number,
  range: ReadingsRangePreset,
): string {
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "";
  if (range === "24h") {
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const wd = weekdays[d.getDay()] ?? "";
  return `${wd} ${d.getMonth() + 1}/${d.getDate()}`;
}
