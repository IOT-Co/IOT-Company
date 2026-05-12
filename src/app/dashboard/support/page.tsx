import { Button } from "@/components/ui/Button";
import { SITE } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with EnviroWatch monitoring and dashboard access.",
};

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Help
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Support
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Get help with sensor setup, alert configuration, dashboard access, or billing. Our
          team responds within one business day.
        </p>
      </div>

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
