"use client";

import { SITE } from "@/lib/constants";
import {
  Activity,
  Bell,
  Building2,
  ClipboardList,
  Cpu,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  LineChart,
  LogOut,
  Menu,
  ScrollText,
  Settings,
  Shield,
  SlidersHorizontal,
  Upload,
  UsersRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavLink = { href: string; label: string; icon: LucideIcon; exact: boolean };

const NAV_GROUPS: { title: string; links: readonly NavLink[] }[] = [
  {
    title: "Monitor",
    links: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/projects", label: "Locations", icon: FolderKanban, exact: false },
      { href: "/dashboard/assets", label: "Areas", icon: Building2, exact: false },
      { href: "/dashboard/devices", label: "Devices", icon: Cpu, exact: false },
      { href: "/dashboard/alerts", label: "Alerts", icon: Bell, exact: false },
    ],
  },
  {
    title: "Insights",
    links: [
      { href: "/dashboard/data", label: "Data Explorer", icon: LineChart, exact: true },
      { href: "/dashboard/data/csv-analysis", label: "CSV Analysis", icon: Upload, exact: false },
      { href: "/dashboard/thresholds", label: "Thresholds", icon: SlidersHorizontal, exact: false },
      { href: "/dashboard/activity", label: "Activity", icon: ScrollText, exact: false },
      { href: "/dashboard/notes", label: "Notes", icon: ClipboardList, exact: false },
      { href: "/dashboard/reports", label: "Reports", icon: FileText, exact: false },
    ],
  },
  {
    title: "Workspace",
    links: [
      { href: "/dashboard/team", label: "Team", icon: UsersRound, exact: false },
      { href: "/dashboard/settings", label: "Settings", icon: Settings, exact: false },
      { href: "/dashboard/support", label: "Support", icon: LifeBuoy, exact: false },
    ],
  },
];

export function DashboardSidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (active: boolean) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-150 ${
      active
        ? "bg-white/[0.13] text-white ring-1 ring-white/[0.08]"
        : "text-white/55 hover:bg-white/[0.07] hover:text-white"
    }`;

  const iconClass = (active: boolean) =>
    `h-[17px] w-[17px] shrink-0 transition-colors ${active ? "text-[#60a5fa]" : "text-white/35 group-hover:text-white/65"}`;

  const initials = session?.user?.name
    ? session.user.name.trim().split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : (session?.user?.email?.[0]?.toUpperCase() ?? "?");

  const SidebarContent = () => (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-[min(16rem,92vw)] flex-col border-r border-white/[0.07] transition-transform md:static md:z-0 md:w-64 md:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
      style={{ background: "#0f172a" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/[0.08]">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-xl text-base font-black text-white shadow-md ring-1 ring-white/10"
          style={{ background: "linear-gradient(135deg, #2563eb 0%, #2563eb 100%)" }}
        >
          E
        </div>
        <div>
          <p className="font-sans text-[15px] font-bold leading-none tracking-tight text-white">
            {SITE.name.toLowerCase()}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/30">
            Monitoring platform
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-0 overflow-y-auto px-3 py-3" aria-label="Dashboard">
        {NAV_GROUPS.map((group, gi) => (
          <div key={group.title} className={gi > 0 ? "mt-5" : undefined}>
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/28">
              {group.title}
            </p>
            <div className="flex flex-col gap-0.5">
              {group.links.map(({ href, label, icon: Icon, exact }) => {
                const active = isActive(href, exact);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={linkClass(active)}
                  >
                    <Icon className={iconClass(active)} aria-hidden />
                    <span className="truncate">{label}</span>
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#60a5fa]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User + Footer */}
      <div className="border-t border-white/[0.08] p-3 space-y-2">
        {session?.user?.isStaff ? (
          <Link
            href="/dashboard/admin/devices"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl border border-[#60a5fa]/25 bg-[#60a5fa]/10 px-3 py-2 text-[12px] font-semibold text-[#60a5fa] transition-colors hover:bg-[#60a5fa]/15"
          >
            <Shield className="h-4 w-4 shrink-0 text-[#60a5fa]" aria-hidden />
            Internal provisioning
          </Link>
        ) : null}

        {/* User card */}
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.07] px-3 py-2.5 ring-1 ring-white/[0.07]">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white shadow-sm ring-1 ring-white/10"
            style={{ background: "linear-gradient(135deg, #2563eb 0%, #2563eb 100%)" }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold leading-none text-white">
              {session?.user?.name?.trim() || session?.user?.email || "Account"}
            </p>
            {session?.user?.role ? (
              <p className="mt-0.5 text-[10px] font-medium capitalize text-white/40">
                {session.user.role}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            title="Sign out"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white/30 transition-colors hover:bg-red-500/15 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>

        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium text-white/28 transition-colors hover:text-white/55"
        >
          <Activity className="h-3 w-3" aria-hidden />
          Back to site
        </Link>
      </div>
    </aside>
  );

  return (
    <div className="relative z-40 flex w-full shrink-0 flex-col md:h-auto md:w-64">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#0f172a]/10 bg-white px-4 py-3 md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-black text-white"
            style={{ background: "linear-gradient(135deg, #2563eb 0%, #0f172a 100%)" }}
          >
            E
          </div>
          <span className="font-sans text-[15px] font-bold tracking-tight text-[#0f172a]">
            {SITE.name.toLowerCase()}
          </span>
        </Link>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#0f172a]/50 transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {SidebarContent()}

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-[#0f172a]/20 backdrop-blur-sm md:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}
