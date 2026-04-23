import { Providers } from "@/app/providers";
import { getSiteUrl } from "@/lib/siteUrl";
import type { Metadata } from "next";
import { Manrope, Syne } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
  // Display font: avoid unused preload warnings on pages that only use body text first.
  preload: false,
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
  // Avoid unused `<link rel="preload">` warnings on routes that hydrate slowly
  // (e.g. Suspense) before body text paints with this file.
  preload: false,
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
  const themeScript = `(function(){try{var t=localStorage.getItem('tg-theme');if(t==='light')document.documentElement.classList.add('light');else document.documentElement.classList.remove('light');}catch(e){}})();`;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${syne.variable} ${manrope.variable} relative h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col bg-background font-sans text-foreground">
        <Script id="tg-theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
