import {
  INDUSTRY_TAG_LABELS,
  registrationUrl,
  type IndustryCatalogItem,
} from "@/lib/industryResources";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";

function formatListingDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
      new Date(iso),
    );
  } catch {
    return iso;
  }
}

type IndustryListingDetailProps = {
  item: IndustryCatalogItem;
  listHref: string;
  listLabel: string;
};

export function IndustryListingDetail({
  item,
  listHref,
  listLabel,
}: IndustryListingDetailProps) {
  const regUrl = registrationUrl(item);
  const showMainSiteLink =
    item.registrationHref &&
    item.registrationHref.trim() !== item.href.trim();

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <Link
        href={listHref}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {listLabel}
      </Link>

      <header className="mt-8 border-b border-border pb-8">
        <p className="text-xs text-muted-foreground">
          Added {formatListingDate(item.addedAt)}
          {item.updatedAt !== item.addedAt ? (
            <>
              {" "}
              · Updated {formatListingDate(item.updatedAt)}
            </>
          ) : null}
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {item.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          {item.description}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {item.tags.map((t) => (
            <span
              key={t}
              className="rounded-md bg-surface-muted px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
            >
              {INDUSTRY_TAG_LABELS[t]}
            </span>
          ))}
        </div>
      </header>

      <p className="mt-10 text-sm leading-[1.7] text-muted">{item.detail}</p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a
          href={regUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover"
        >
          {item.externalCta}
          <ExternalLink className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
        </a>
        {showMainSiteLink ? (
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-transparent px-6 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
          >
            Main site
            <ExternalLink className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
          </a>
        ) : null}
      </div>

      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
        You will leave EnviroWatch. Registration, pricing, and terms are managed
        by the organization linked above—not by EnviroWatch.
      </p>
    </article>
  );
}
