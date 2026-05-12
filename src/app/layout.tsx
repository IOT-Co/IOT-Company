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
    default: "EnviroWatch | Real-Time Environmental Monitoring for Commercial Spaces",
    template: "%s | EnviroWatch",
  },
  description:
    "Monitor temperature, humidity, and environmental conditions across your commercial locations. Prevent product loss, stay compliant, and get instant alerts — 24/7.",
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
