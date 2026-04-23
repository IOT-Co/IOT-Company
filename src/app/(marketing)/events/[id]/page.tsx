import { IndustryListingDetail } from "@/components/sections/IndustryListingDetail";
import {
  getIndustryEventById,
  INDUSTRY_EVENT_ITEMS,
} from "@/lib/industryResources";
import { SITE } from "@/lib/constants";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return INDUSTRY_EVENT_ITEMS.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getIndustryEventById(id);
  if (!item) {
    return { title: `Event | ${SITE.name}` };
  }
  return {
    title: `${item.title} | Events | ${SITE.name}`,
    description: item.description,
  };
}

export default async function IndustryEventDetailPage({ params }: Props) {
  const { id } = await params;
  const item = getIndustryEventById(id);
  if (!item) {
    notFound();
  }

  return (
    <IndustryListingDetail
      item={item}
      listHref="/events"
      listLabel="All industry events"
    />
  );
}
