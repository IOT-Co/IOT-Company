import { DeviceDetailClient } from "./DeviceDetailClient";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: /^\d+$/.test(id) ? `Device ${id}` : "Device",
  };
}

export default async function DeviceDetailPage({ params }: Props) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const deviceId = Number(id);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Device
      </h1>
      <DeviceDetailClient deviceId={deviceId} />
    </div>
  );
}
