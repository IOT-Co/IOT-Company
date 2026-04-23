/** Shared presets for `/api/readings/` `date_from` / `date_to` query params (ISO 8601). */

export type ReadingsRangePreset = "24h" | "7d" | "30d";

export function readingsRangeToIso(preset: ReadingsRangePreset): {
  dateFrom: string;
  dateTo: string;
} {
  const end = new Date();
  const start = new Date(end);
  switch (preset) {
    case "24h":
      start.setHours(start.getHours() - 24);
      break;
    case "7d":
      start.setDate(start.getDate() - 7);
      break;
    case "30d":
      start.setDate(start.getDate() - 30);
      break;
    default:
      start.setHours(start.getHours() - 24);
  }
  return {
    dateFrom: start.toISOString(),
    dateTo: end.toISOString(),
  };
}

/** Heuristic page_size for list endpoints — more points for longer windows. */
export function readingsPageSizeForPreset(preset: ReadingsRangePreset): number {
  switch (preset) {
    case "24h":
      return 200;
    case "7d":
      return 350;
    case "30d":
      return 500;
    default:
      return 200;
  }
}
