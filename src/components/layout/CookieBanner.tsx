"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "tg_cookie_ack";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      if (window.localStorage.getItem(STORAGE_KEY) === "1") return;
      setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[90] border-t border-border bg-background/95 px-4 py-4 shadow-[0_-8px_32px_rgba(0,0,0,0.12)] backdrop-blur-md md:px-6"
      role="region"
      aria-label="Cookie notice"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-muted">
          We use essential cookies for sign-in and preferences. See our{" "}
          <Link href="/privacy" className="text-accent hover:text-foreground">
            Privacy
          </Link>{" "}
          page for details. Analytics cookies are only loaded if you configure
          them in your deployment.
        </p>
        <button
          type="button"
          className="shrink-0 rounded-sm border border-border bg-surface-active px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/40"
          onClick={() => {
            try {
              window.localStorage.setItem(STORAGE_KEY, "1");
            } catch {
              /* ignore */
            }
            setVisible(false);
          }}
        >
          Acknowledge
        </button>
      </div>
    </div>
  );
}
