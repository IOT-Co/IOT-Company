import type { BomItem, CostEstimate, PriceRange, SensorRecommendation } from "./types";

// ---------------------------------------------------------------------------
// Price catalogue  (USD, industry mid-range estimates)
// ---------------------------------------------------------------------------

const PRICE_CATALOGUE: Record<string, PriceRange> = {
  "Piezometer":    { min: 300,  max: 1200, currency: "USD" },
  "Inclinometer":  { min: 500,  max: 1500, currency: "USD" },
  "Tiltmeter":     { min: 150,  max: 500,  currency: "USD" },
  "Strain Gauge":  { min: 100,  max: 300,  currency: "USD" },
  "Data Logger":   { min: 500,  max: 2000, currency: "USD" },
  "Wireless Node": { min: 300,  max: 1000, currency: "USD" },
};

// Installation multiplier: labour + commissioning typically 0.5–1.0× hardware cost
const INSTALL_FACTOR_MIN = 0.5;
const INSTALL_FACTOR_MAX = 1.0;

// ---------------------------------------------------------------------------
// BOM builder
// ---------------------------------------------------------------------------

export function buildBOM(recommendations: SensorRecommendation[]): BomItem[] {
  const relevant = recommendations.filter((r) => r.score >= 4);
  return relevant.map((r) => {
    const price = PRICE_CATALOGUE[r.sensor] ?? { min: 200, max: 800, currency: "USD" as const };
    const qty = r.quantities.recommended;
    return {
      sensor: r.sensor,
      quantity: qty,
      unitPrice: price,
      totalPrice: {
        min: price.min * qty,
        max: price.max * qty,
        currency: "USD" as const,
      },
    };
  });
}

// ---------------------------------------------------------------------------
// Cost estimate  (hardware + installation, three tiers)
// ---------------------------------------------------------------------------

export function computeCostEstimate(
  recommendations: SensorRecommendation[],
): CostEstimate {
  const relevant = recommendations.filter((r) => r.score >= 4);
  if (relevant.length === 0) {
    return { min: 0, recommended: 0, advanced: 0, currency: "USD", note: "Insufficient recommendations to estimate cost." };
  }

  let hwMin = 0;
  let hwRec = 0;
  let hwAdv = 0;

  for (const r of relevant) {
    const price = PRICE_CATALOGUE[r.sensor] ?? { min: 200, max: 800, currency: "USD" as const };
    const midPrice = Math.round((price.min + price.max) / 2);
    hwMin += price.min * r.quantities.min;
    hwRec += midPrice * r.quantities.recommended;
    hwAdv += price.max * r.quantities.advanced;
  }

  // Add installation costs
  const installMin = Math.round(hwMin * INSTALL_FACTOR_MIN);
  const installRec = Math.round(hwRec * INSTALL_FACTOR_MIN);
  const installAdv = Math.round(hwAdv * INSTALL_FACTOR_MAX);

  return {
    min: hwMin + installMin,
    recommended: hwRec + installRec,
    advanced: hwAdv + installAdv,
    currency: "USD",
    note: "Hardware + installation. Excludes civil works, data platform subscription, and annual maintenance (~10–15% of hardware cost).",
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function formatUSD(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${value}`;
}

export function getPriceRange(sensor: string): PriceRange {
  return PRICE_CATALOGUE[sensor] ?? { min: 200, max: 800, currency: "USD" };
}
