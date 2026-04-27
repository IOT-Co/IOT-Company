import { B2BMarketingHome } from "@/components/b2b-marketing/B2BMarketingHome";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Industrial monitoring & instrumentation",
  description:
    "Testogauge delivers monitoring instruments, connectivity, and software for dams, tunnels, mines, energy, and transport infrastructure worldwide.",
};

export default function Home() {
  return <B2BMarketingHome />;
}
