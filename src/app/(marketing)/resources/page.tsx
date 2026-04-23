import { CatalogLegacyIdRedirect } from "@/components/sections/CatalogLegacyIdRedirect";
import {
  IndustryCatalog,
  IndustryCatalogSkeleton,
} from "@/components/sections/IndustryCatalog";
import { IndustryRecentlyAdded } from "@/components/sections/IndustryRecentlyAdded";
import { PageHeader } from "@/components/sections/PageHeader";
import { ResourcesIntroStrip } from "@/components/sections/ResourcesIntroStrip";
import { INDUSTRY_RESOURCE_ITEMS } from "@/lib/industryResources";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

const RESOURCE_IDS = INDUSTRY_RESOURCE_ITEMS.map((i) => i.id);

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Curated journals, research databases, and standards — each with its own page, last-reviewed dates, and a link to the provider’s site to register or subscribe.",
};

export default function ResourcesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Knowledge base"
        title="Industry resources"
        description="A hand-picked directory of publishers, databases, and standards bodies. Open any listing for full context and review dates, then continue on the provider’s site for access or purchase."
      />
      <ResourcesIntroStrip />
      <IndustryRecentlyAdded
        items={INDUSTRY_RESOURCE_ITEMS}
        basePath="/resources"
        heading="Recently added to resources"
        description="Newest listings appear first. Every entry has a dedicated page and a button that sends you to the official site to sign up, search, or buy."
        limit={6}
      />
      <Suspense fallback={<IndustryCatalogSkeleton />}>
        <CatalogLegacyIdRedirect basePath="/resources" validIds={RESOURCE_IDS} />
        <IndustryCatalog
          itemBasePath="/resources"
          items={INDUSTRY_RESOURCE_ITEMS}
          footerSlot={
            <>
              Entries are maintained in this repo (
              <code className="rounded bg-background/60 px-1 py-0.5 font-mono text-[11px]">
                industryResources.ts
              </code>
              )—refresh{" "}
              <span className="font-medium text-foreground">updatedAt</span> when
              you change copy or links. Suggest additions via{" "}
              <Link
                href="/contact"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Contact
              </Link>
              . Technical setup:{" "}
              <Link
                href="/docs"
                className="font-medium text-accent underline-offset-4 hover:underline"
              >
                Documentation
              </Link>
              .
            </>
          }
        />
      </Suspense>
    </>
  );
}
