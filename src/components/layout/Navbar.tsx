"use client";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { NAV_LINKS, SITE } from "@/lib/constants";
import type { Session } from "next-auth";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type NavbarProps = {
  session: Session | null;
};

export function Navbar({ session }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    queueMicrotask(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-[border-color,background-color,backdrop-filter] duration-300 ${
        scrolled || open
          ? "border-b border-border/80 bg-background/65 backdrop-blur-xl backdrop-saturate-150"
          : "border-b border-transparent bg-background/30 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          prefetch={false}
          onClick={() => setOpen(false)}
          className="font-display text-lg font-semibold tracking-tight text-foreground"
        >
          {SITE.name}
        </Link>

        <nav
          className="hidden items-center gap-8 md:flex"
          aria-label="Main"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className={`text-sm font-medium transition-colors hover:text-foreground ${
                pathname === item.href
                  ? "text-foreground"
                  : "text-muted"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {session?.user ? (
            <Link
              href="/dashboard"
              className="text-sm font-medium text-accent transition-colors hover:text-foreground"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="min-h-11 inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-card transition-[background-color,border-color] duration-200 hover:border-accent/35 hover:bg-surface-hover"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border text-foreground transition-[background-color,border-color] duration-200 hover:bg-surface"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`md:hidden ${
          open
            ? "pointer-events-auto max-h-[min(100dvh,32rem)] border-t border-border/80 opacity-100"
            : "pointer-events-none max-h-0 overflow-hidden border-transparent opacity-0"
        } bg-background/90 backdrop-blur-xl transition-all duration-300`}
      >
        <nav
          className="flex flex-col gap-1 px-4 py-6 sm:px-6"
          aria-label="Mobile main"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onClick={() => setOpen(false)}
              className={`rounded-xl px-3 py-3 text-base font-medium transition-colors duration-200 ${
                pathname === item.href
                  ? "bg-surface-active text-foreground"
                  : "text-muted hover:bg-surface hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-4 border-t border-border pt-4">
            {session?.user ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="block rounded-sm px-3 py-3 text-base font-medium text-accent"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setOpen(false)}
                  className="block rounded-sm px-3 py-3 text-base font-medium text-muted"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setOpen(false)}
                  className="block rounded-sm px-3 py-3 text-base font-medium text-foreground"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
