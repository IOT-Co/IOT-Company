import { ContactForm } from "@/components/sections/ContactForm";
import { PageHeader } from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/Button";
import { SITE } from "@/lib/constants";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact TESTOGAUGE for instrumentation selection, monitoring programs, and consultation on structural and geotechnical monitoring.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact"
        description="Discuss monitoring scope, instrumentation layout, and data delivery with a team focused on measurement integrity and engineering judgment."
      />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-4">
            <p className="text-base leading-relaxed text-muted sm:text-lg">
              TESTOGAUGE supports owners, engineers, and contractors who need
              defensible monitoring—not dashboard theater. Share your asset
              type, risk drivers, and schedule; we will align sensor strategy
              and logging to the decisions you must make.
            </p>
            <div className="mt-10 space-y-4 border-t border-border pt-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Direct
              </p>
              <a
                href={`mailto:${SITE.email}`}
                className="block text-sm font-medium text-accent hover:text-foreground"
              >
                {SITE.email}
              </a>
            </div>
            <div className="mt-10">
              <Button href="/products" variant="outline">
                View products
              </Button>
            </div>
            <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
              Prefer a structured conversation first?{" "}
              <Link
                href="/technology"
                className="text-muted underline-offset-4 hover:text-foreground hover:underline"
              >
                Review our technology stack
              </Link>{" "}
              or{" "}
              <Link
                href="/solutions"
                className="text-muted underline-offset-4 hover:text-foreground hover:underline"
              >
                explore solutions
              </Link>
              .
            </p>
          </div>
          <div className="lg:col-span-8">
            <Suspense
              fallback={
                <div className="tg-card p-8 text-sm text-muted">Loading form…</div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
}
