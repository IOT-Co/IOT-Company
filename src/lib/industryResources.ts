/**
 * Curated third-party resources for commercial environmental monitoring —
 * used on /resources.
 *
 * `addedAt` / `updatedAt` are ISO date strings (UTC). Sort by `addedAt` for
 * "recently added"; refresh `updatedAt` when you edit copy in this file.
 */

/** Filter keys — labels in `INDUSTRY_TAG_LABELS`. */
export type IndustryTag =
  | "general"
  | "food-safety"
  | "pharmaceutical"
  | "cold-chain"
  | "it-infrastructure"
  | "standards"
  | "compliance"
  | "search";

export const INDUSTRY_TAG_LABELS: Record<IndustryTag, string> = {
  general: "General monitoring",
  "food-safety": "Food safety",
  pharmaceutical: "Pharmaceutical",
  "cold-chain": "Cold chain",
  "it-infrastructure": "IT infrastructure",
  standards: "Standards & codes",
  compliance: "Compliance",
  search: "Research & search",
};

export type IndustryCatalogItem = {
  /** Stable id for URLs and keys */
  id: string;
  /** Primary site URL (overview, catalog home, etc.) */
  href: string;
  /**
   * Registration / signup / checkout entry.
   * Defaults to `href` when omitted.
   */
  registrationHref?: string;
  title: string;
  description: string;
  /** Longer copy for the detail page */
  detail: string;
  tags: IndustryTag[];
  /** Primary button — register, browse, open catalog, etc. */
  externalCta: string;
  /** ISO 8601 date — when the listing was first added to this directory */
  addedAt: string;
  /** ISO 8601 date — last time copy or links were reviewed in-repo */
  updatedAt: string;
};

export function sortIndustryItemsByAddedAtDesc(
  items: readonly IndustryCatalogItem[],
): IndustryCatalogItem[] {
  return [...items].sort(
    (a, b) =>
      new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
  );
}

export function getIndustryEventById(
  id: string,
): IndustryCatalogItem | undefined {
  return INDUSTRY_EVENT_ITEMS.find((i) => i.id === id);
}

export function getIndustryResourceById(
  id: string,
): IndustryCatalogItem | undefined {
  return INDUSTRY_RESOURCE_ITEMS.find((i) => i.id === id);
}

export function registrationUrl(item: IndustryCatalogItem): string {
  return (item.registrationHref ?? item.href).trim();
}

export const INDUSTRY_EVENT_ITEMS: IndustryCatalogItem[] = [
  {
    id: "haccp-training",
    href: "https://www.fda.gov/food/hazard-analysis-critical-control-point-haccp",
    title: "FDA — HACCP Guidance",
    description:
      "Official FDA guidance on Hazard Analysis and Critical Control Points for food businesses.",
    detail:
      "The FDA provides comprehensive guidance on implementing HACCP programs. This includes temperature monitoring requirements for food storage, documentation standards, and corrective action procedures. Essential reading for any food service business looking to establish compliant temperature monitoring.",
    tags: ["food-safety", "compliance", "standards"],
    externalCta: "View FDA guidance",
    addedAt: "2025-08-12",
    updatedAt: "2026-01-08",
  },
  {
    id: "who-vaccines",
    href: "https://www.who.int/teams/immunization-vaccines-and-biologicals/cold-chain",
    title: "WHO — Vaccine Cold Chain",
    description:
      "World Health Organization guidance on vaccine cold chain requirements and temperature monitoring.",
    detail:
      "The WHO publishes detailed guidance on maintaining the vaccine cold chain, including storage temperature ranges, monitoring frequency, and documentation requirements. Critical reference for pharmacies, clinics, and healthcare facilities managing vaccine storage.",
    tags: ["pharmaceutical", "cold-chain", "compliance"],
    externalCta: "View WHO cold chain guidance",
    addedAt: "2025-09-03",
    updatedAt: "2026-01-08",
  },
  {
    id: "ashrae-data-centers",
    href: "https://www.ashrae.org/technical-resources/free-resources/ashrae-datacom-series",
    title: "ASHRAE — Data Center Environmental Guidelines",
    description:
      "ASHRAE thermal guidelines for data processing environments — server room temperature and humidity ranges.",
    detail:
      "ASHRAE publishes widely adopted guidelines for data center and server room environmental conditions, including recommended temperature ranges (18–27°C), humidity levels, and equipment protection thresholds. Essential reference for IT facilities managers setting up environmental monitoring.",
    tags: ["it-infrastructure", "standards"],
    externalCta: "View ASHRAE guidelines",
    addedAt: "2025-10-18",
    updatedAt: "2026-01-20",
  },
  {
    id: "food-safety-modernization",
    href: "https://www.fda.gov/food/food-safety-modernization-act-fsma",
    title: "FDA — Food Safety Modernization Act (FSMA)",
    description:
      "FSMA requirements including preventive controls and temperature monitoring for food facilities.",
    detail:
      "The Food Safety Modernization Act fundamentally changed food safety regulation in the US, shifting from reactive to preventive approaches. Temperature monitoring and documentation are core preventive control requirements under FSMA. Review the relevant rules for your type of food operation.",
    tags: ["food-safety", "compliance", "standards"],
    externalCta: "View FSMA guidance",
    addedAt: "2025-11-22",
    updatedAt: "2026-02-01",
  },
];

export const INDUSTRY_RESOURCE_ITEMS: IndustryCatalogItem[] = [
  {
    id: "cold-chain-guide",
    href: "https://www.cdc.gov/vaccines/hcp/admin/storage/toolkit/storage-handling-toolkit.pdf",
    title: "CDC Vaccine Storage & Handling Toolkit",
    description:
      "Comprehensive guide to vaccine cold chain management, temperature monitoring, and incident response.",
    detail:
      "The CDC Vaccine Storage and Handling Toolkit is the definitive reference for healthcare providers managing vaccine cold storage. Covers temperature ranges, monitoring equipment requirements, documentation, and what to do when a temperature excursion occurs.",
    tags: ["pharmaceutical", "cold-chain", "compliance"],
    externalCta: "Download CDC toolkit",
    addedAt: "2025-07-20",
    updatedAt: "2025-12-01",
  },
  {
    id: "iso-cold-chain",
    href: "https://www.iso.org/standard/66557.html",
    title: "ISO 23412 — Ice-cold chain logistics",
    description:
      "International standard for ice-cold chain logistics, temperature requirements, and monitoring.",
    detail:
      "ISO 23412 provides international guidance on maintaining cold chain integrity, including temperature monitoring requirements, equipment specifications, and documentation practices. Relevant for food distributors, pharmaceutical logistics, and cold storage operators.",
    tags: ["cold-chain", "standards", "compliance"],
    externalCta: "View ISO standard",
    addedAt: "2025-08-30",
    updatedAt: "2026-01-05",
  },
  {
    id: "restaurant-temp-logs",
    href: "https://www.fda.gov/food/retail-food-protection",
    title: "FDA — Retail Food Protection",
    description:
      "FDA guidance on temperature monitoring, recordkeeping, and compliance for retail food operations.",
    detail:
      "The FDA's retail food protection resources cover temperature requirements for food storage, preparation, and display. Includes guidance on monitoring frequency, acceptable temperature ranges, corrective actions, and recordkeeping that satisfies health inspectors.",
    tags: ["food-safety", "compliance"],
    externalCta: "Open FDA retail food resources",
    addedAt: "2025-10-05",
    updatedAt: "2026-01-12",
  },
  {
    id: "gmp-pharmaceutical",
    href: "https://www.fda.gov/drugs/pharmaceutical-quality-resources/current-good-manufacturing-practice-cgmp-regulations",
    title: "FDA — cGMP for Pharmaceutical Storage",
    description:
      "Current Good Manufacturing Practice requirements for pharmaceutical storage conditions and monitoring.",
    detail:
      "FDA cGMP regulations cover storage conditions for pharmaceutical products, including temperature and humidity requirements, monitoring systems, and documentation. Relevant for pharmacies, pharmaceutical distributors, and healthcare facilities managing drug storage.",
    tags: ["pharmaceutical", "compliance", "standards"],
    externalCta: "View cGMP resources",
    addedAt: "2025-11-08",
    updatedAt: "2026-01-18",
  },
  {
    id: "warehouse-osha",
    href: "https://www.osha.gov/warehousing",
    title: "OSHA — Warehousing Safety",
    description:
      "OSHA guidelines for warehouse safety including temperature and environmental conditions.",
    detail:
      "OSHA provides guidance on maintaining safe working conditions in warehouses, including temperature and humidity levels for worker safety. Also relevant for understanding regulatory requirements for stored goods and environmental conditions in distribution facilities.",
    tags: ["general", "compliance"],
    externalCta: "View OSHA warehousing guidance",
    addedAt: "2025-12-14",
    updatedAt: "2026-02-02",
  },
  {
    id: "uptime-institute",
    href: "https://uptimeinstitute.com/",
    title: "Uptime Institute — Data Center Standards",
    description:
      "Tier standards and best practices for data center and server room environmental management.",
    detail:
      "The Uptime Institute publishes widely recognized Tier standards for data center infrastructure, including environmental monitoring requirements for temperature and humidity. Their research covers best practices for protecting IT infrastructure from environmental risks.",
    tags: ["it-infrastructure", "standards"],
    externalCta: "Open Uptime Institute",
    addedAt: "2026-01-10",
    updatedAt: "2026-02-08",
  },
];
