import { CookieBanner } from "@/components/layout/CookieBanner";
import { B2BFooter } from "@/components/b2b-marketing/B2BFooter";
import { B2BHeader } from "@/components/b2b-marketing/B2BHeader";
import { B2BUtilityBar } from "@/components/b2b-marketing/B2BUtilityBar";
import { Manrope, Syne } from "next/font/google";
import "@/styles/b2b-marketing.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-b2b-sans",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-b2b-display",
  display: "swap",
});

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${manrope.variable} ${syne.variable} b2b-marketing flex min-h-full flex-col`}>
      <B2BUtilityBar />
      <B2BHeader />
      <main className="relative flex-1">{children}</main>
      <B2BFooter />
      <CookieBanner />
    </div>
  );
}
