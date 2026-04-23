import { Button } from "@/components/ui/Button";
import { SITE } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with TESTOGAUGE monitoring and dashboard access.",
};

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Support
      </h1>
      <p className="mt-2 text-sm text-muted">
        For instrumentation layout, data delivery, or access issues, reach the
        team through the channels below.
      </p>

      <div className="mt-10 space-y-6">
        <section className="tg-card p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Contact
          </h2>
          <p className="mt-2 text-sm text-muted">
            Use the marketing contact form for structured inquiries, or email
            directly.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button href="/contact?topic=support" variant="primary">
              Open contact form
            </Button>
            <Button
              href={`mailto:${SITE.email}?subject=Dashboard%20support`}
              variant="outline"
            >
              Email {SITE.email}
            </Button>
          </div>
        </section>

        <section className="rounded-sm border border-border bg-surface-muted p-6">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Documentation
          </h2>
          <p className="mt-2 text-sm text-muted">
            Ingest payloads, WebSocket URLs, and auth notes live on the public
            docs page.
          </p>
          <Link
            href="/docs"
            className="mt-4 inline-block text-sm font-medium text-accent hover:text-foreground"
          >
            Read documentation
          </Link>
        </section>
      </div>
    </div>
  );
}
