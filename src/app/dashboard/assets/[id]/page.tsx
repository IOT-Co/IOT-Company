import { AssetDetailClient } from "./AssetDetailClient";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Asset ${id}`,
    description: "Asset detail, linked devices, and program context.",
  };
}

export default async function AssetDetailPage({ params }: Props) {
  const { id } = await params;
  const n = Number(id);
  if (!id || Number.isNaN(n) || n < 1) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <AssetDetailClient assetId={n} />
    </div>
  );
}
