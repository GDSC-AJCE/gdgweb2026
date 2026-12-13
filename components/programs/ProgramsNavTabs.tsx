"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "All events", href: "/programs" },
  { label: "Live & upcoming", href: "/programs/ongoing" },
  { label: "Past events", href: "/programs/past" },
] as const;

/** Pill segmented navigation between the three public event listings. */
export default function ProgramsNavTabs({ className }: { className?: string }) {
  const pathname = usePathname();
  const { isLinkEnabled } = useSiteVisibility();

  return (
    <nav aria-label="Event listings" className={cn("flex justify-center", className)}>
      <ul className="inline-flex max-w-full overflow-x-auto gap-1 rounded-full bg-site-fill p-1">
        {TABS.filter(({ href }) => isLinkEnabled(href)).map((tab) => {
          const isActive = pathname === tab.href;
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center rounded-full whitespace-nowrap px-4 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-g-blue sm:px-6",
                  isActive ? "bg-white text-site-ink shadow-sm" : "text-site-muted hover:text-site-ink"
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
