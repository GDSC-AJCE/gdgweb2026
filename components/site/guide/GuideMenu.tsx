"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { cn } from "@/lib/utils";
import { findNextStop, GUIDE_STOPS } from "./guideContent";

interface GuideMenuProps {
  pathname: string;
  isOpen: boolean;
  side: "left" | "right";
  onOpenChange: (isOpen: boolean) => void;
  onHide: () => void;
}

/** Click the mascot in the corner to choose where to go. */
export default function GuideMenu({ pathname, isOpen, side, onOpenChange, onHide }: GuideMenuProps) {
  const { isLinkEnabled } = useSiteVisibility();
  const next = findNextStop(pathname, isLinkEnabled);
  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="pointer-events-auto absolute inset-0 z-10 cursor-pointer rounded-site-card focus-visible:outline-2 focus-visible:outline-g-blue"
          aria-label="Where to next? Open the guide"
        />
      </PopoverTrigger>
      <PopoverContent align={side === "left" ? "start" : "end"} side="top" sideOffset={10} className="w-[272px] rounded-site-card border-site-line p-2">
        <div className="flex items-center justify-between pb-1 pl-3 pr-1 pt-1">
          <p className="text-[15px] font-medium text-site-ink">Where to?</p>
          <button
            type="button"
            onClick={onHide}
            className="grid size-8 cursor-pointer place-items-center rounded-full text-site-body hover:bg-site-wash focus-visible:outline-2 focus-visible:outline-g-blue"
            aria-label="Hide the guide"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <nav aria-label="Guide">
          <ul>
            {GUIDE_STOPS.filter(({ href }) => isLinkEnabled(href)).map(({ href, label, strip }) => {
              const isCurrent = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => onOpenChange(false)}
                    className="group flex items-center gap-3 rounded-site-control px-3 py-2 text-[15px] font-medium text-site-ink hover:bg-site-wash focus-visible:outline-2 focus-visible:outline-g-blue"
                  >
                    <span className={cn("size-3 rounded-full", isCurrent ? "bg-site-ink" : strip)} aria-hidden />
                    {label}
                    <span className="ml-auto text-[13px] font-normal text-site-body">
                      {isCurrent ? "You are here" : href === next?.href ? "Next stop" : <ArrowRight className="size-4 opacity-0 group-hover:opacity-100" aria-hidden />}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </PopoverContent>
    </Popover>
  );
}
