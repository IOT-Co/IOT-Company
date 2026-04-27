"use client";

import { getDashboardPageMeta } from "@/lib/dashboard/nav";
import { usePathname } from "next/navigation";

export function DashboardTopBarTitle() {
  const pathname = usePathname() ?? "/dashboard";
  const { title, parent } = getDashboardPageMeta(pathname);

  return (
    <div className="min-w-0 flex-1 pr-4">
      {parent ? (
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0f6e56]/90">{parent}</p>
      ) : null}
      <p className="truncate text-[15px] font-semibold leading-tight tracking-tight text-[#04342c]">{title}</p>
    </div>
  );
}
