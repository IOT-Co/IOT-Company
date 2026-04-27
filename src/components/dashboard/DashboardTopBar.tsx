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
    <header className="sticky top-0 z-30 hidden border-b border-[#04342c]/8 md:block"
      style={{ background: "rgba(247,250,249,0.96)", backdropFilter: "blur(12px)" }}
    >
      <div className="flex items-center justify-between gap-4 px-6 py-3">
        {/* Page title / breadcrumb */}
        <DashboardTopBarTitle />

        {/* Right side */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quick nav pills */}
          <div className="hidden lg:flex items-center gap-1 mr-2">
            <Link href="/dashboard/advisor"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#04342c]/55 transition-colors hover:bg-[#0f6e56]/8 hover:text-[#0f6e56]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
                <path d="M12 2a8 8 0 0 1 8 8v.5C20 16 16 20 12 20s-8-4-8-9.5V10a8 8 0 0 1 8-8Z" />
                <path d="M12 20v2M8 22h8" />
              </svg>
              AI Advisor
            </Link>
            <Link href="/dashboard/alerts"
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#04342c]/55 transition-colors hover:bg-[#0f6e56]/8 hover:text-[#0f6e56]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-3.5 w-3.5">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              Alerts
            </Link>
          </div>

          <div className="h-5 w-px bg-[#04342c]/10" />

          {/* User chip */}
          <div className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-1.5 ring-1 ring-[#04342c]/10 shadow-sm">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
              style={{ background: "linear-gradient(135deg, #0f6e56 0%, #04342c 100%)" }}
            >
              {initials}
            </div>
            <div className="hidden sm:block">
              <p className="text-[12px] font-semibold leading-none text-[#04342c]">
                {name?.trim() || email || "Account"}
              </p>
              {roleLabel ? (
                <p className="mt-0.5 text-[10px] font-medium text-[#04342c]/45">{roleLabel}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
