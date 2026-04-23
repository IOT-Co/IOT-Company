import {
  FOOTER_INDUSTRY_LINKS,
  FOOTER_RESOURCE_LINKS,
  NAV_LINKS,
  PLATFORM_LINKS,
  SITE,
} from "@/lib/constants";
import Link from "next/link";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div>
            <p className="font-display text-xl font-semibold tracking-tight">
              {SITE.name}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {SITE.tagline}. Engineering-grade instrumentation and monitoring
              for structures, ground, and critical infrastructure.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Navigate
            </p>
            <ul className="mt-4 flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="text-sm text-muted transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="text-sm text-muted transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Industry
            </p>
            <ul className="mt-4 flex flex-col gap-2">
              {FOOTER_INDUSTRY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="text-sm text-muted transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Product
            </p>
            <ul className="mt-4 flex flex-col gap-2">
              {FOOTER_RESOURCE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="text-sm text-muted transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Contact
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Discuss instrumentation layout, monitoring scope, and data
              delivery for your project.
            </p>
            <Link
              href="/contact"
              prefetch={false}
              className="mt-6 inline-flex min-h-11 items-center justify-center tg-card px-5 text-sm font-medium text-foreground transition-[border-color,background-color] duration-200 hover:border-accent/35 hover:bg-surface-hover"
            >
              Request a consultation
            </Link>
            <p className="mt-6 text-xs text-muted-foreground">
              <a
                href={`mailto:${SITE.email}`}
                className="underline-offset-4 hover:underline"
              >
                {SITE.email}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {SITE.name}. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href="/privacy"
              prefetch={false}
              className="transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              prefetch={false}
              className="transition-colors hover:text-foreground"
            >
              Terms
            </Link>
            <span className="text-muted-foreground/80">
              Measure. Monitor. Prevent.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
