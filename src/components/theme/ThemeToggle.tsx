"use client";

import {
  applyThemeClass,
  persistTheme,
  TG_THEME_STORAGE_KEY,
  type ThemeMode,
} from "@/lib/theme";
import { Moon, Sun } from "lucide-react";
import { useCallback, useSyncExternalStore } from "react";

function readMode(): ThemeMode {
  return document.documentElement.classList.contains("light")
    ? "light"
    : "dark";
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === TG_THEME_STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => {
    window.removeEventListener("storage", onStorage);
    mo.disconnect();
  };
}

type ThemeToggleProps = {
  className?: string;
  /** Larger hit target for settings rows */
  variant?: "icon" | "row";
};

export function ThemeToggle({
  className = "",
  variant = "icon",
}: ThemeToggleProps) {
  const mode = useSyncExternalStore(
    subscribe,
    readMode,
    (): ThemeMode => "dark",
  );

  const toggle = useCallback(() => {
    const next: ThemeMode = mode === "dark" ? "light" : "dark";
    applyThemeClass(next);
    persistTheme(next);
  }, [mode]);

  const isLight = mode === "light";
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";

  if (variant === "row") {
    return (
      <div
        className={`flex items-center justify-between gap-4 ${className}`}
      >
        <div>
          <p className="text-sm font-medium text-foreground">Appearance</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isLight ? "Light" : "Dark"} theme
          </p>
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={label}
          title={label}
          className="relative inline-flex h-9 w-16 shrink-0 items-center rounded-full border border-border bg-surface px-1 transition-[border-color,background-color] duration-200 hover:border-border-strong hover:bg-surface-hover"
        >
          <span
            className={`absolute top-1 flex h-7 w-7 items-center justify-center rounded-full bg-foreground/10 text-foreground transition-transform duration-200 ${
              isLight ? "left-8" : "left-1"
            }`}
          >
            {isLight ? (
              <Sun className="h-4 w-4" aria-hidden />
            ) : (
              <Moon className="h-4 w-4" aria-hidden />
            )}
          </span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border text-foreground transition-[background-color,border-color] duration-200 hover:border-border-strong hover:bg-surface ${className}`}
    >
      {isLight ? (
        <Moon className="h-5 w-5" aria-hidden />
      ) : (
        <Sun className="h-5 w-5" aria-hidden />
      )}
    </button>
  );
}
