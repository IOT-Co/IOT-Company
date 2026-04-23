import {
  sortIndustryItemsByAddedAtDesc,
  type IndustryCatalogItem,
} from "@/lib/industryResources";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

type IndustryRecentlyAddedProps = {
  items: readonly IndustryCatalogItem[];
  /** e.g. `/events` or `/resources` */
  basePath: string;
  heading: string;
  description: string;
  /** How many cards to show */
  limit?: number;
};

export function IndustryRecentlyAdded({
  items,
  basePath,
  heading,
  description,
  limit = 6,
}: IndustryRecentlyAddedProps) {
  const recent = sortIndustryItemsByAddedAtDesc(items).slice(0, limit);
  if (recent.length === 0) return null;

  const base = basePath.replace(/\/$/, "");

  return (
    <section
      className="border-b border-border bg-gradient-to-b from-surface/50 to-background"
      aria-labelledby="industry-recently-added-heading"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="max-w-2xl">
          <h2
            id="industry-recently-added-heading"
            className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            {heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((item) => (
            <li key={item.id}>
              <Link
                href={`${base}/${item.id}`}
                className="group flex h-full flex-col rounded-xl border border-border bg-gradient-to-br from-surface to-elevated p-5 transition-[border-color,box-shadow] duration-200 hover:border-accent/35 hover:shadow-[var(--shadow-card-value)] sm:p-6"
              >
                <span className="font-display text-base font-semibold text-foreground group-hover:text-accent">
                  {item.title}
                </span>
                <span className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
                  {item.description}
                </span>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent/90">
                  View page &amp; register
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
