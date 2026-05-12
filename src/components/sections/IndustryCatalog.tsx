"use client";

import {
  INDUSTRY_TAG_LABELS,
  type IndustryCatalogItem,
  type IndustryTag,
} from "@/lib/industryResources";
import { Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const TAG_ORDER: IndustryTag[] = [
  "general",
  "food-safety",
  "pharmaceutical",
  "cold-chain",
  "it-infrastructure",
  "standards",
  "compliance",
  "search",
];

type IndustryCatalogProps = {
  items: readonly IndustryCatalogItem[];
  /** Base path for each listing page, e.g. `/events` or `/resources` */
  itemBasePath: string;
  footerSlot?: ReactNode;
  showCategoryCounts?: boolean;
};

export function IndustryCatalog({
  items,
  itemBasePath,
  footerSlot,
  showCategoryCounts = true,
}: IndustryCatalogProps) {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<IndustryTag | "all">("all");

  const base = itemBasePath.replace(/\/$/, "");

  const availableTags = useMemo(() => {
    const present = new Set<IndustryTag>();
    for (const i of items) {
      for (const t of i.tags) present.add(t);
    }
    return TAG_ORDER.filter((t) => present.has(t));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (tag !== "all" && !item.tags.includes(tag)) return false;
      if (!q) return true;
      const blob = `${item.title} ${item.description} ${item.detail}`.toLowerCase();
      return blob.includes(q);
    });
  }, [items, query, tag]);

  const tagCounts = useMemo(() => {
    const m = new Map<IndustryTag, number>();
    for (const t of availableTags) {
      m.set(t, items.filter((i) => i.tags.includes(t)).length);
    }
    return m;
  }, [items, availableTags]);

  const clearFilters = useCallback(() => {
    setQuery("");
    setTag("all");
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="rounded-2xl border border-border bg-surface/60 p-4 shadow-[var(--shadow-card-value)] backdrop-blur-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="relative min-w-0 flex-1 lg:max-w-md">
            <label htmlFor="industry-catalog-search" className="sr-only">
              Search listings
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              id="industry-catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, topic, or keyword…"
              className={`w-full rounded-xl border border-border bg-background py-2.5 pl-10 text-sm text-foreground transition-[border-color,box-shadow] duration-200 focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/35 ${query ? "pr-10" : "pr-4"}`}
            />
            {query ? (
              <button
                type="button"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>
          <p
            className="shrink-0 text-xs text-muted-foreground lg:text-right"
            aria-live="polite"
          >
            <span className="font-medium text-foreground">{filtered.length}</span>
            <span className="text-muted-foreground"> / {items.length}</span>
            <span className="hidden sm:inline"> listings match</span>
            <span className="sm:hidden"> shown</span>
          </p>
        </div>

        <div
          className="mt-5 flex flex-wrap gap-2 border-t border-border/80 pt-5"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => setTag("all")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tag === "all"
                ? "border-accent/50 bg-accent/15 text-foreground shadow-[0_0_0_1px_rgba(37,99,235,0.12)]"
                : "border-border bg-background/80 text-muted hover:border-border-strong hover:text-foreground"
            }`}
          >
            All
            {showCategoryCounts ? (
              <span className="ml-1 tabular-nums text-muted-foreground">
                · {items.length}
              </span>
            ) : null}
          </button>
          {availableTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                tag === t
                  ? "border-accent/50 bg-accent/15 text-foreground shadow-[0_0_0_1px_rgba(37,99,235,0.12)]"
                  : "border-border bg-background/80 text-muted hover:border-border-strong hover:text-foreground"
              }`}
            >
              {INDUSTRY_TAG_LABELS[t]}
              {showCategoryCounts ? (
                <span className="ml-1 tabular-nums text-muted-foreground">
                  · {tagCounts.get(t) ?? 0}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {footerSlot ? (
        <div className="mt-6 rounded-xl border border-dashed border-border/90 bg-surface-muted/40 px-4 py-3 text-sm text-muted sm:px-5">
          {footerSlot}
        </div>
      ) : null}

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <li key={item.id}>
            <Link
              href={`${base}/${item.id}`}
              className="group relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-gradient-to-br from-surface to-elevated p-5 text-left transition-[border-color,box-shadow,transform] duration-200 hover:border-accent/35 hover:shadow-[var(--shadow-card-value)] sm:p-6"
            >
              <span
                className="absolute inset-y-0 left-0 w-1 rounded-l-xl bg-accent/0 transition-colors duration-200 group-hover:bg-accent/70"
                aria-hidden
              />
              <span className="block pl-2 font-display text-base font-semibold tracking-tight text-foreground group-hover:text-accent">
                {item.title}
              </span>
              <span className="mt-2 block pl-2 text-sm leading-relaxed text-muted line-clamp-3">
                {item.description}
              </span>
              <span className="mt-3 flex flex-wrap gap-1.5 pl-2">
                {item.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-surface-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    {INDUSTRY_TAG_LABELS[t]}
                  </span>
                ))}
              </span>
              <span className="mt-4 block pl-2 text-xs font-semibold text-accent/90">
                View page &amp; register
                <span className="ml-1 inline transition-transform duration-200 group-hover:translate-x-0.5">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {filtered.length === 0 ? (
        <div
          className="mt-14 flex flex-col items-center rounded-2xl border border-border bg-surface-muted/30 px-6 py-12 text-center"
          role="status"
        >
          <SearchX
            className="h-10 w-10 text-muted-foreground/80"
            strokeWidth={1.25}
            aria-hidden
          />
          <p className="mt-4 max-w-sm text-sm font-medium text-foreground">
            No listings match your search or filters
          </p>
          <p className="mt-2 max-w-md text-sm text-muted">
            Try a shorter keyword, pick a different category, or reset everything
            to see the full directory.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 min-h-11 rounded-xl border border-border-strong bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
          >
            Clear search &amp; filters
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function IndustryCatalogSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse space-y-4 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="rounded-2xl border border-border bg-surface/40 p-5 sm:p-6">
        <div className="h-10 max-w-md rounded-xl bg-surface-muted" />
        <div className="mt-5 flex flex-wrap gap-2 border-t border-border/60 pt-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-8 w-[5.5rem] rounded-full bg-surface-muted" />
          ))}
        </div>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-48 rounded-xl bg-surface-muted" />
        ))}
      </div>
    </div>
  );
}
