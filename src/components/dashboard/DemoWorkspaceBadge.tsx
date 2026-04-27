"use client";

import { useSession } from "next-auth/react";

export function DemoWorkspaceBadge() {
  const { data: session, status } = useSession();
  if (status !== "authenticated" || !session?.user?.companyIsDemo) return null;
  return (
    <p className="mt-3 rounded-lg border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2 text-xs text-amber-950/90">
      You are in a demo workspace. Data is illustrative; provision your own company for
      production use.
    </p>
  );
}
