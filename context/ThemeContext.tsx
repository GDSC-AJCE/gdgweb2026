"use client";

/**
 * Single source of truth for the site theme.
 *
 * - The theme is applied to <html> (class + data-theme + color-scheme) so that
 *   portalled UI (dialogs, popovers, dropdowns, toasts) inherits it. Scoping
 *   `.dark` to one wrapper element leaves those on the wrong theme.
 * - Both public pages and the `/admin` console use the light-only Campus Sky
 *   palette (`theme` is always `"light"` and `canUseDark` is `false`), preventing
 *   dark-mode tokens from bleeding into `/admin`.
 * - app/layout.tsx runs `ThemeInitScript` / `THEME_INIT_SCRIPT` before first
 *   paint so the light root attributes are set immediately without flashing.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "gdg_admin_theme";

interface ThemeContextValue {
  /** Theme currently applied to the page (always "light"). */
  theme: Theme;
  /** Saved theme preference (locked to "light"). */
  preference: Theme;
  /** False while Campus Sky light-only mode is enforced across all routes. */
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

function applyToDocument(theme: Theme): void {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const canUseDark = false;
  const theme: Theme = "light";

  useEffect(() => {
    applyToDocument(theme);
  }, [theme]);

  const setTheme = useCallback(() => {
    // Light-only enforcement: always persist "light" so stale dark state cannot bleed into /admin.
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    } catch {
      /* preference just won't persist */
    }
  }, []);

  const toggleTheme = useCallback(() => setTheme(), [setTheme]);

  const value = useMemo(
    () => ({ theme, preference: theme, canUseDark, setTheme, toggleTheme }),
    [theme, canUseDark, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/** Inline script source for <head>: applies the light theme before first paint. */
export const THEME_INIT_SCRIPT = `(function(){try{var d=document.documentElement;d.classList.remove('dark');d.classList.add('light');d.setAttribute('data-theme','light');d.style.colorScheme='light'}catch(e){}})();`;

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
