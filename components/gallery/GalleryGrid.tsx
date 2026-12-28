"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { GalleryMemory } from "./galleryData";

/**
 * Box-grid "masonry": a repeating 8-cell rhythm on a 4-col grid with fixed row heights,
 * so every tile edge lands on the base grid. grid-flow-dense back-fills any gaps.
 */
const SPAN_PATTERN = [
  "col-span-2 row-span-2",
  "",
  "",
  "row-span-2",
  "",
  "col-span-2",
  "",
  "",
];

interface GalleryGridProps {
  items: GalleryMemory[];
  onOpen: (index: number) => void;
  /** Plain uniform grid (used for compact collections). */
  uniform?: boolean;
  /** Label for the list, read by assistive tech. */
  label: string;
}

export default function GalleryGrid({ items, onOpen, uniform = false, label }: GalleryGridProps) {
  return (
    <ul
      aria-label={label}
      className={cn(
        "grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4",
        uniform ? "auto-rows-[180px] sm:auto-rows-[220px]" : "auto-rows-[160px] sm:auto-rows-[200px]"
      )}
    >
      {items.map((item, i) => {
        const span = uniform ? "" : SPAN_PATTERN[i % SPAN_PATTERN.length];
        const isLarge = span.includes("col-span-2");
        return (
          <li key={`${item.id}-${i}`} className={cn("min-h-0", span)}>
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`Open photo: ${item.caption}`}
              className="site-card group relative flex h-full w-full flex-col overflow-hidden rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-g-blue"
              data-interactive="true"
            >
              <span className="relative block min-h-0 flex-1 overflow-hidden bg-site-fill">
                <Image
                  src={item.src}
                  alt={item.caption}
                  fill
                  loading="lazy"
                  sizes={isLarge ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </span>
              <span className="flex items-center justify-between gap-2 border-t border-site-line bg-white px-3 py-2">
                <span className="line-clamp-1 text-[13px] leading-5 text-site-ink">{item.caption}</span>
                {isLarge && (
                  <Badge variant="tag-outline" className="hidden shrink-0 px-2 py-0.5 text-[11px] sm:inline-flex">
                    {item.category}
                  </Badge>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
