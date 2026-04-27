import { Providers } from "@/app/providers";
import { getSiteUrl } from "@/lib/siteUrl";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "TESTOGAUGE | Precision Monitoring for Critical Structures",
    template: "%s | TESTOGAUGE",
  },
  description:
    "Advanced instrumentation and real-time monitoring solutions for geotechnical, structural, and infrastructure applications.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${inter.variable} relative h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col bg-background font-sans text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
