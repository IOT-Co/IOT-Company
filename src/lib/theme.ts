export const TG_THEME_STORAGE_KEY = "tg-theme";

export type ThemeMode = "dark" | "light";

export function getStoredTheme(): ThemeMode | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(TG_THEME_STORAGE_KEY);
    if (v === "light" || v === "dark") return v;
  } catch {
    /* ignore */
  }
  return null;
}

export function applyThemeClass(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === "light") root.classList.add("light");
  else root.classList.remove("light");
}

export function persistTheme(mode: ThemeMode) {
  try {
    window.localStorage.setItem(TG_THEME_STORAGE_KEY, mode);
  } catch {
    /* ignore */
  }
}

export function setTheme(mode: ThemeMode) {
  applyThemeClass(mode);
  persistTheme(mode);
}
