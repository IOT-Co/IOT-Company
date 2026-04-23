import type { MetadataRoute } from "next";
import {
  FOOTER_INDUSTRY_LINKS,
  FOOTER_RESOURCE_LINKS,
  NAV_LINKS,
  PRODUCTS,
} from "@/lib/constants";
import {
  INDUSTRY_EVENT_ITEMS,
  INDUSTRY_RESOURCE_ITEMS,
} from "@/lib/industryResources";
import { getSiteUrl } from "@/lib/siteUrl";

/** Footer legal links not present in `NAV_LINKS` / footer link groups. */
const LEGAL_PATHS = ["/privacy", "/terms"] as const;

function collectIndexablePaths(): string[] {
  const set = new Set<string>();
  for (const { href } of NAV_LINKS) set.add(href);
  for (const { href } of FOOTER_INDUSTRY_LINKS) set.add(href);
  for (const { href } of FOOTER_RESOURCE_LINKS) set.add(href);
  for (const p of LEGAL_PATHS) set.add(p);
  for (const p of PRODUCTS) set.add(`/products/${p.id}`);
  return [...set];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl().origin;
  const defaultModified = new Date();

  const staticEntries = collectIndexablePaths().map((path) => ({
    url: path === "/" ? `${origin}/` : `${origin}${path}`,
    lastModified: defaultModified,
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.8,
  }));

  const industryEntries: MetadataRoute.Sitemap = [
    ...INDUSTRY_EVENT_ITEMS.map((item) => ({
      url: `${origin}/events/${item.id}`,
      lastModified: new Date(item.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
    ...INDUSTRY_RESOURCE_ITEMS.map((item) => ({
      url: `${origin}/resources/${item.id}`,
      lastModified: new Date(item.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  ];

  return [...staticEntries, ...industryEntries];
}
