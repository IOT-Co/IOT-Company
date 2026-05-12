import { B2BMarketingHome } from "@/components/b2b-marketing/B2BMarketingHome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EnviroWatch | Real-Time Environmental Monitoring for Commercial Spaces",
  description:
    "EnviroWatch delivers real-time temperature and humidity monitoring for restaurants, pharmacies, cold storage, warehouses, and server rooms. 24/7 alerts, compliance reports, no IT setup required.",
};

export default function Home() {
  return <B2BMarketingHome />;
}
