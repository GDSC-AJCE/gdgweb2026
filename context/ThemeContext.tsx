"use client";

/**
 * Single source of truth for the site theme.
 *
 * - The theme is applied to <html> (class + data-theme + color-scheme) so that
 *   portalled UI (dialogs, popovers, dropdowns, toasts) inherits it. Scoping
 *   `.dark` to one wrapper element leaves those on the wrong theme.
 * - The public website is designed light-only; dark mode is an admin console
 *   feature. Outside `/admin` the applied theme is always light, regardless of
 *   the saved preference, so dark tokens can never leak onto public pages.
 * - app/layout.tsx runs the same logic in an inline script before first paint
 *   so there is no light→dark flash.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useServerInsertedHTML } from "next/navigation";

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "gdg_admin_theme";
const LEGACY_STORAGE_KEY = "gdg_theme";

interface ThemeContextValue {
  /** Theme currently applied to the page (always "light" outside /admin). */
  theme: Theme;
  /** Saved admin preference. */
  preference: Theme;
  /** True when the current route supports dark mode. */
  canUseDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  preference: "light",
  canUseDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

function isAdminPath(pathname: string | null): boolean {
  return pathname === "/admin" || Boolean(pathname?.startsWith("/admin/"));
}

function readPreference(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) return "dark";
  } catch {
    /* storage or matchMedia unavailable */
  }
  return "light";
}

function applyToDocument(theme: Theme): void {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const canUseDark = isAdminPath(pathname);
  const [preference, setPreference] = useState<Theme>("light");

  useEffect(() => {
    setPreference(readPreference());
  }, []);

  const theme: Theme = canUseDark ? preference : "light";

  useEffect(() => {
    applyToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setPreference(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* preference just won't persist */
    }
  }, []);

  const toggleTheme = useCallback(() => setTheme(preference === "dark" ? "light" : "dark"), [preference, setTheme]);

  const value = useMemo(
    () => ({ theme, preference, canUseDark, setTheme, toggleTheme }),
    [theme, preference, canUseDark, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/** Inline script source for <head>: applies the theme before first paint. */
export const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement,p=location.pathname,t='light';if(p==='/admin'||p.indexOf('/admin/')===0){var s=localStorage.getItem('${THEME_STORAGE_KEY}')||localStorage.getItem('${LEGACY_STORAGE_KEY}');if(s==='dark'||s==='light'){t=s}else if(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches){t='dark'}}d.classList.remove('light','dark');d.classList.add(t);d.setAttribute('data-theme',t);d.style.colorScheme=t}catch(e){}})();`;

/**
 * Injects the theme initialization script into the SSR HTML <head> via
 * Next.js's `useServerInsertedHTML` while returning `null` on the client so
 * React 19 never encounters a `<script>` element during client rendering.
 */
export function ThemeInitScript() {
  const isInserted = useRef(false);

  useServerInsertedHTML(() => {
    if (isInserted.current) return null;
    isInserted.current = true;
    return (
      <script
        id="theme-init"
        dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
      />
    );
  });

  return null;
}
