import { CatalogLegacyIdRedirect } from "@/components/sections/CatalogLegacyIdRedirect";
import {
  IndustryCatalog,
  IndustryCatalogSkeleton,
} from "@/components/sections/IndustryCatalog";
import { IndustryRecentlyAdded } from "@/components/sections/IndustryRecentlyAdded";
import { PageHeader } from "@/components/sections/PageHeader";
import { INDUSTRY_EVENT_ITEMS } from "@/lib/industryResources";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

const EVENT_IDS = INDUSTRY_EVENT_ITEMS.map((i) => i.id);

export const metadata: Metadata = {
  title: "Events",
  description:
    "Industry conferences and technical programs for food safety, pharmaceutical cold chain, IoT, and commercial environmental monitoring — each listing has its own page with a link to register on the organizer’s site.",
};

export default function EventsPage() {
  return (
    <>
      <PageHeader
        title="Industry events"
        description="Browse curated hubs for conferences and technical meetings. Open any card for a full summary and dates we last reviewed the listing, then continue on the organizer’s site to register or view schedules."
      />
      <IndustryRecentlyAdded
        items={INDUSTRY_EVENT_ITEMS}
        basePath="/events"
        heading="Recently added to events"
        description="Newest directory entries first. Each opens its own page with a register link to the official organizer."
        limit={6}
      />
      <Suspense fallback={<IndustryCatalogSkeleton />}>
        <CatalogLegacyIdRedirect basePath="/events" validIds={EVENT_IDS} />
        <IndustryCatalog
          itemBasePath="/events"
          items={INDUSTRY_EVENT_ITEMS}
          footerSlot={
            <>
              For EnviroWatch product questions or demos, use{" "}
              <Link
                href="/contact"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Contact
              </Link>
              . Listing copy is updated in{" "}
              <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
                src/lib/industryResources.ts
              </code>
              .
            </>
          }
        />
      </Suspense>
    </>
  );
}
