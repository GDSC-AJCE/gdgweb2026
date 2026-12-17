"use client";

import Image from "next/image";
import type { KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { GalleryMemory } from "./galleryData";

interface GalleryLightboxProps {
  items: GalleryMemory[];
  /** Index into items; null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/** Detail view: Esc closes (Radix), ←/→ navigate, caption always visible. */
export default function GalleryLightbox({ items, index, onIndexChange }: GalleryLightboxProps) {
  const isOpen = index !== null && index >= 0 && index < items.length;
  const current = isOpen ? items[index] : null;
  const count = items.length;

  const step = (delta: number) => {
    if (index === null || count === 0) return;
    onIndexChange((index + delta + count) % count);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onIndexChange(null)}>
      <DialogContent
        onKeyDown={handleKeyDown}
        className="max-h-[92vh] w-[calc(100%-2rem)] max-w-5xl gap-0 rounded-3xl! border-transparent overflow-hidden bg-white p-0  [&>button:last-child]:rounded-none [&>button:last-child]:bg-white [&>button:last-child]:text-site-ink"
      >
        {current && (
          <>
            <div className="relative h-[58vh] w-full bg-site-ink sm:h-[66vh]">
              <Image
                key={current.src}
                src={current.src}
                alt={current.caption}
                fill
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="object-contain"
              />
            </div>
            <div className="flex flex-col gap-4 border-t border-site-line p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="tag-blue">{current.category}</Badge>
                  <span className="text-[13px] text-site-muted" aria-live="polite">
                    Photo {(index ?? 0) + 1} of {count}
                  </span>
                </div>
                <DialogTitle className="site-title text-[21px] font-normal leading-tight sm:text-[24px]">
                  {current.caption}
                </DialogTitle>
                <DialogDescription className="mt-1 text-[13px] text-site-body">
                  Google Developer Groups on Campus · AJCE. Use the arrow keys to browse.
                </DialogDescription>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="frame" size="square" onClick={() => step(-1)} aria-label="Previous photo" disabled={count < 2}>
                  <ArrowLeft />
                </Button>
                <Button variant="frame" size="square" onClick={() => step(1)} aria-label="Next photo" disabled={count < 2}>
                  <ArrowRight />
                </Button>
                <Button asChild variant="blue" size="square">
                  <a href={current.src} download="gdg-ajce-memory.jpg" target="_blank" rel="noopener noreferrer">
                    <Download /> Download
                  </a>
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
