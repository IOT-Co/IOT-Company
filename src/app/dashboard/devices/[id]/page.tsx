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
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Fleet
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Device
        </h1>
      </div>
      <DeviceDetailClient deviceId={deviceId} />
    </div>
  );
}
