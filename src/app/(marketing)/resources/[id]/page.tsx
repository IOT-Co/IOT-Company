import { IndustryListingDetail } from "@/components/sections/IndustryListingDetail";
import {
  getIndustryResourceById,
  INDUSTRY_RESOURCE_ITEMS,
} from "@/lib/industryResources";
import { SITE } from "@/lib/constants";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return INDUSTRY_RESOURCE_ITEMS.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getIndustryResourceById(id);
  if (!item) {
    return { title: `Resource | ${SITE.name}` };
  }
  return {
    title: `${item.title} | Resources | ${SITE.name}`,
    description: item.description,
  };
}

export default async function IndustryResourceDetailPage({ params }: Props) {
  const { id } = await params;
  const item = getIndustryResourceById(id);
  if (!item) {
    notFound();
  }

  return (
    <IndustryListingDetail
      item={item}
      listHref="/resources"
      listLabel="All industry resources"
    />
  );
}
