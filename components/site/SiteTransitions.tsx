"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { playSound } from "@/lib/sound";

/** If the next page never arrives, the old one comes back. */
const GIVE_UP_MS = 4000;

/** Whether a click leads to another public page in this tab. */
function isLeaving(event: MouseEvent): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
  if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download") || link.hasAttribute("data-own-exit")) return false;
  const { location } = window;
  const url = new URL(link.href, location.href);
  const isAdmin = url.pathname.startsWith("/admin") || location.pathname.startsWith("/admin");
  return url.origin === location.origin && url.pathname !== location.pathname && !isAdmin;
}

/** Between pages the old one ducks away while the next loads; PageStage then pops the new one up. */
export default function SiteTransitions() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    delete document.documentElement.dataset.leaving;
  }, [pathname]);

  useEffect(() => {
    const page = document.documentElement;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const leave = (event: MouseEvent) => {
      if (!isLeaving(event)) return;
      page.dataset.leaving = "true";
      playSound("page");
      clearTimeout(timer);
      timer = setTimeout(() => void delete page.dataset.leaving, GIVE_UP_MS);
    };
    document.addEventListener("click", leave, { capture: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", leave, { capture: true });
    };
  }, []);

  return null;
}
