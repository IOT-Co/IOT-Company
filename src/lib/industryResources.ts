/**
 * Curated third-party hubs for conferences, standards, and research —
 * used on /events and /resources (not affiliated with TESTOGAUGE).
 *
 * `addedAt` / `updatedAt` are ISO date strings (UTC). Sort by `addedAt` for
 * “recently added”; refresh `updatedAt` when you edit copy in this file.
 */

/** Filter keys — labels in `INDUSTRY_TAG_LABELS`. */
export type IndustryTag =
  | "general"
  | "geotechnical"
  | "structural"
  | "transportation"
  | "publisher"
  | "standards"
  | "search";

export const INDUSTRY_TAG_LABELS: Record<IndustryTag, string> = {
  general: "General civil",
  geotechnical: "Geotechnical",
  structural: "Structural",
  transportation: "Transportation",
  publisher: "Journals & databases",
  standards: "Standards & codes",
  search: "Search & discovery",
};

export type IndustryCatalogItem = {
  /** Stable id for URLs and keys */
  id: string;
  /** Primary site URL (overview, catalog home, etc.) */
  href: string;
  /**
   * Registration / signup / checkout entry (events, accounts, store).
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
    id: "asce-events",
    href: "https://www.asce.org/events",
    title: "ASCE — Events & conferences",
    description:
      "Civil engineering programs including technical tracks relevant to structures, geotechnical practice, and infrastructure.",
    detail:
      "The American Society of Civil Engineers publishes a broad calendar of conferences, institutes, and specialty workshops. Many events include sessions on instrumentation, monitoring, resilience, and asset management. Registration, pricing, and continuing-education credits are handled entirely on ASCE’s site—use the link below to browse upcoming dates and sign up.",
    tags: ["general", "structural", "geotechnical"],
    externalCta: "Go to site to register",
    addedAt: "2025-08-12",
    updatedAt: "2026-01-08",
  },
  {
    id: "geo-institute-events",
    href: "https://www.geoinstitute.org/events",
    title: "Geo-Institute (ASCE)",
    description:
      "Geotechnical conferences, workshops, and webinars aligned with instrumentation and ground monitoring practice.",
    detail:
      "Geo-Institute focuses on geotechnical engineering, soil-structure interaction, and field performance. Their events often cover slope monitoring, embankments, foundations, and in-situ testing—topics that pair directly with piezometers, inclinometers, and other field programs. Open the official calendar to see calls for papers, early-bird deadlines, and attendee registration.",
    tags: ["geotechnical"],
    externalCta: "Go to site to browse & register",
    addedAt: "2025-09-03",
    updatedAt: "2026-01-08",
  },
  {
    id: "issmge",
    href: "https://www.issmge.org/",
    title: "ISSMGE",
    description:
      "International Society for Soil Mechanics and Geotechnical Engineering — congresses and regional events.",
    detail:
      "ISSMGE coordinates international conferences, regional symposia, and technical committees across soil mechanics and geotechnical engineering. Large congresses rotate by host country; registration and visa information are published on their portal. Follow the link for the latest global and regional meeting announcements.",
    tags: ["geotechnical", "general"],
    externalCta: "Go to site for congress & event info",
    addedAt: "2025-10-18",
    updatedAt: "2026-01-20",
  },
  {
    id: "trb-annual",
    href: "https://www.trb.org/AnnualMeeting/AnnualMeeting.aspx",
    title: "TRB Annual Meeting",
    description:
      "Transportation Research Board — research exchange on bridges, tunnels, and infrastructure performance.",
    detail:
      "The TRB Annual Meeting gathers researchers, agencies, and industry around transportation infrastructure, safety, and asset management. Sessions frequently address bridge monitoring, geotechnical risk, and data-driven maintenance. Attendee registration, hotel blocks, and workshop add-ons are managed on TRB’s website.",
    tags: ["transportation", "structural"],
    externalCta: "Register on TRB’s site",
    addedAt: "2025-11-22",
    updatedAt: "2026-02-01",
  },
  {
    id: "structure-magazine",
    href: "https://structuremag.org/",
    title: "STRUCTURE magazine (NCSEA)",
    description:
      "Structural engineering news and pointers to industry meetings and technical coverage.",
    detail:
      "STRUCTURE covers structural engineering practice, codes, and notable projects. While not a single conference site, it surfaces industry events, webinars, and partner organizations. Use it to discover relevant structural-focused programs, then complete registration on each organizer’s page.",
    tags: ["structural"],
    externalCta: "Open STRUCTURE magazine",
    addedAt: "2026-01-28",
    updatedAt: "2026-02-15",
  },
];

export const INDUSTRY_RESOURCE_ITEMS: IndustryCatalogItem[] = [
  {
    id: "asce-library",
    href: "https://ascelibrary.org/",
    title: "ASCE Library",
    description:
      "Journals and proceedings on structural engineering, geotechnical topics, and infrastructure monitoring.",
    detail:
      "ASCE Library hosts journals, proceedings, and e-books from ASCE and related publishers. It is a primary source for peer-reviewed papers on bridges, geotechnics, and construction monitoring. Access may be institutional or pay-per-view; open the library to search, read abstracts, and obtain full text according to your subscription.",
    tags: ["publisher", "structural", "geotechnical"],
    externalCta: "Open ASCE Library",
    addedAt: "2025-07-20",
    updatedAt: "2025-12-01",
  },
  {
    id: "trid",
    href: "https://trid.trb.org/",
    title: "TRID (TRB)",
    description:
      "Transportation research database — papers and reports on bridges, pavements, and asset performance.",
    detail:
      "TRID combines the TRB’s Transportation Research Information Services with other catalogs. It indexes reports, journal articles, and grey literature on highways, transit, and infrastructure performance. Use filters for subject, author, and year; full text links out to publishers or agencies when available.",
    tags: ["transportation", "publisher"],
    externalCta: "Open TRID search",
    addedAt: "2025-08-30",
    updatedAt: "2026-01-05",
  },
  {
    id: "iso-standards",
    href: "https://www.iso.org/standards.html",
    title: "ISO standards",
    description:
      "International standards catalog — search for geotechnical monitoring, structural testing, and related series.",
    detail:
      "ISO publishes international standards across industries. You can search by keyword (e.g. geotechnical instrumentation, structural tests) and purchase or access summaries through national bodies. Compliance language for projects often references ISO series alongside regional codes.",
    tags: ["standards"],
    externalCta: "Browse ISO catalog",
    addedAt: "2025-10-05",
    updatedAt: "2026-01-12",
  },
  {
    id: "csa-store",
    href: "https://www.csagroup.org/store/",
    title: "CSA Group store",
    description:
      "Canadian standards including structural and geotechnical references used alongside field instrumentation.",
    detail:
      "CSA Group offers Canadian standards for buildings, bridges, materials, and safety. Many Canadian projects reference CSA alongside owner specifications. The store supports purchase and subscription access; confirm the exact standard number with your project’s specification section.",
    tags: ["standards", "structural", "geotechnical"],
    externalCta: "Open CSA store",
    addedAt: "2025-11-08",
    updatedAt: "2026-01-18",
  },
  {
    id: "google-scholar",
    href: "https://scholar.google.com/",
    title: "Google Scholar",
    description:
      "Open search for peer-reviewed papers — use terms like “structural health monitoring”, “geotechnical instrumentation”.",
    detail:
      "Google Scholar indexes scholarly articles, theses, and patents across publishers. It is useful for quick literature scans and citation trails. Results may link to paywalled PDFs; use your library’s link resolver when available. No registration is required for basic search.",
    tags: ["search", "publisher"],
    externalCta: "Open Google Scholar",
    addedAt: "2025-12-14",
    updatedAt: "2026-02-02",
  },
  {
    id: "sciencedirect",
    href: "https://www.sciencedirect.com/",
    title: "ScienceDirect (Elsevier)",
    description:
      "Engineering journals covering sensors, SHM, and civil infrastructure — institutional access often available.",
    detail:
      "ScienceDirect hosts Elsevier journals and books in engineering and applied science. Titles cover sensors, structural health monitoring, and civil systems. Access typically requires institutional or personal subscription; open the site to search and follow each article’s access path.",
    tags: ["publisher", "structural"],
    externalCta: "Open ScienceDirect",
    addedAt: "2026-01-10",
    updatedAt: "2026-02-08",
  },
];
