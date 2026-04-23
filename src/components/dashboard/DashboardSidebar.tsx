"use client";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SITE } from "@/lib/constants";
import {
  Activity,
  Bell,
  BotMessageSquare,
  Building2,
  ClipboardList,
  Cpu,
  CreditCard,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Layers,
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

type NavLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact: boolean;
};

const NAV_GROUPS: { title: string; links: readonly NavLink[] }[] = [
  {
    title: "Monitor",
    links: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/projects", label: "Projects", icon: FolderKanban, exact: false },
      { href: "/dashboard/assets", label: "Assets", icon: Building2, exact: false },
      { href: "/dashboard/devices", label: "Devices", icon: Cpu, exact: false },
      { href: "/dashboard/alerts", label: "Alerts", icon: Bell, exact: false },
    ],
  },
  {
    title: "Insights",
    links: [
      { href: "/dashboard/advisor", label: "AI Advisor", icon: BotMessageSquare, exact: false },
      { href: "/dashboard/data", label: "Data", icon: LineChart, exact: true },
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
      { href: "/dashboard/billing", label: "Billing", icon: CreditCard, exact: false },
      { href: "/dashboard/team", label: "Team", icon: UsersRound, exact: false },
      { href: "/dashboard/device-types", label: "Device types", icon: Layers, exact: false },
      { href: "/dashboard/settings", label: "Settings", icon: Settings, exact: false },
      { href: "/dashboard/support", label: "Support", icon: LifeBuoy, exact: false },
    ],
  },
];

const groupLabelClass =
  "mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

const linkClass = (active: boolean) =>
  `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-[background-color,color] duration-200 ${
    active
      ? "bg-surface-active text-foreground"
      : "text-muted hover:bg-surface hover:text-foreground"
  }`;

export function DashboardSidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative z-40 flex w-full shrink-0 flex-col border-b border-border md:h-auto md:w-64 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-2 px-4 py-3 md:hidden">
        <Link
          href="/dashboard"
          className="font-display text-base font-semibold tracking-tight"
        >
          {SITE.name}
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border transition-[background-color,border-color] duration-200 hover:bg-surface"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(16rem,92vw)] flex-col border-r border-border bg-elevated transition-transform md:static md:z-0 md:w-64 md:translate-x-0 md:border-r ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="hidden border-b border-border px-4 py-3 md:block">
          <Link
            href="/"
            className="font-display text-lg font-semibold tracking-tight text-foreground"
          >
            {SITE.name}
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Unified monitoring platform
          </p>
        </div>
        <nav
          className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-2.5"
          aria-label="Dashboard"
        >
          {NAV_GROUPS.map((group, gi) => (
            <div key={group.title} className={gi > 0 ? "mt-4" : undefined}>
              <p className={groupLabelClass}>{group.title}</p>
              <div className="flex flex-col gap-0.5">
                {group.links.map(({ href, label, icon: Icon, exact }) => {
                  const active = exact
                    ? pathname === href
                    : pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={linkClass(active)}
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                      {label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="space-y-2 border-t border-border p-2.5">
          {session?.user?.isStaff ? (
            <Link
              href="/dashboard/admin/devices"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-amber-500/40 hover:bg-amber-500/10"
            >
              <Shield className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
              Internal provisioning
            </Link>
          ) : null}
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-border py-2 text-xs font-medium text-muted transition-[background-color,border-color,color] duration-200 hover:border-accent/30 hover:bg-surface hover:text-foreground"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden />
            Marketing site
          </Link>
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2 text-sm font-medium text-muted transition-[background-color,border-color,color] duration-200 hover:border-accent/30 hover:bg-surface hover:text-foreground"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Sign out
          </button>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm md:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}
