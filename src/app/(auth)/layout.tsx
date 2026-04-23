import { AuthCardMotion } from "@/components/auth/AuthCardMotion";
import { SITE } from "@/lib/constants";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 py-16">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_-10%,rgba(59,130,246,0.12),transparent)]"
        aria-hidden
      />
      <div className="tg-noise pointer-events-none absolute inset-0 opacity-40" />
      <div
        className="pointer-events-none absolute inset-0 opacity-40 bg-[linear-gradient(90deg,rgba(230,237,243,0.04)_1px,transparent_1px),linear-gradient(0deg,rgba(230,237,243,0.04)_1px,transparent_1px)] [background-size:48px_48px]"
        aria-hidden
      />
      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-10 inline-block font-display text-lg font-semibold tracking-tight text-foreground"
        >
          {SITE.name}
        </Link>
        <AuthCardMotion>{children}</AuthCardMotion>
      </div>
    </div>
  );
}
