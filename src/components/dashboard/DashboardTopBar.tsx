import { DashboardTopBarTitle } from "@/components/dashboard/DashboardTopBarTitle";
import { auth } from "@/auth";
import Link from "next/link";

export async function DashboardTopBar() {
  const session = await auth();
  const email = session?.user?.email;
  const name = session?.user?.name;
  const role = session?.user?.role;

  const initials = name
    ? name.trim().split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : (email?.[0]?.toUpperCase() ?? "?");

  const roleLabel =
    role === "owner" ? "Owner"
    : role === "engineer" ? "Engineer"
    : role === "project_manager" ? "Project Manager"
    : role === "consultant" ? "Consultant"
    : role === "viewer" ? "Viewer"
    : null;

  return (
    <header
      className="sticky top-0 z-30 hidden border-b border-[#0f172a]/10 md:block"
      style={{ background: "rgba(255,255,255,0.97)", backdropFilter: "blur(14px)" }}
    >
      {/* Brand accent line at very top */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#0f172a] via-[#2563eb] to-[#60a5fa]" />

      <div className="flex items-center justify-between gap-4 px-6 py-2.5">
        {/* Page title / breadcrumb */}
        <DashboardTopBarTitle />

        {/* Right side */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Quick nav */}
          <div className="hidden lg:flex items-center gap-1">
            <Link
              href="/dashboard/alerts"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#0f172a]/50 transition-colors hover:bg-[#0f172a]/5 hover:text-[#0f172a]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              Alerts
            </Link>
          </div>

          <div className="hidden lg:block h-4 w-px bg-[#0f172a]/10" />

          {/* User chip */}
          <div className="flex items-center gap-2.5 rounded-lg border border-[#0f172a]/10 bg-[#f8fafc] px-3 py-1.5">
            <div
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
              style={{ background: "linear-gradient(135deg, #2563eb 0%, #0f172a 100%)" }}
            >
              {initials}
            </div>
            <div className="hidden sm:block">
              <p className="text-[12px] font-semibold leading-none text-[#0f172a]">
                {name?.trim() || email || "Account"}
              </p>
              {roleLabel ? (
                <p className="mt-0.5 text-[10px] text-[#0f172a]/40">{roleLabel}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
