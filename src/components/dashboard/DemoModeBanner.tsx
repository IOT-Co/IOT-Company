"use client";

import { useSession } from "next-auth/react";

export function DemoModeBanner() {
  const { data: session, status } = useSession();
  if (status !== "authenticated" || !session?.user?.companyIsDemo) {
    return null;
  }
  return (
    <div className="border-b border-amber-500/25 bg-amber-500/[0.07] px-4 py-1.5 text-center text-xs text-amber-950/90 md:px-6">
      <span className="font-semibold tracking-wide">Demo workspace</span>
      <span className="mx-2 text-amber-900/40">·</span>
      Evaluation data — connect your fleet for live monitoring.
    </div>
  );
}
