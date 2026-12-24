"use client";

import { useEffect, useState } from "react";
import GdgCapsules from "./GdgCapsules";
import { categoryTagVariant } from "@/lib/site/events";
import { cn } from "@/lib/utils";

const TINT: Record<string, string> = {
  "tag-blue": "bg-tag-blue",
  "tag-red": "bg-tag-red",
  "tag-green": "bg-tag-green",
  "tag-yellow": "bg-tag-yellow",
  "tag-lilac": "bg-tag-lilac",
};

interface EventArtProps {
  category: string;
  posterUrl?: string;
  sizes?: string;
  className?: string;
  /** Classes applied only when falling back to the tinted vector tile (no valid poster image). */
  fallbackClassName?: string;
}

/** Event poster, or a tinted tile with the GDG capsules when there is no poster. */
export default function EventArt({ category, posterUrl, className, fallbackClassName }: EventArtProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [posterUrl]);

  const hasValidImage = Boolean(posterUrl && !imgError && posterUrl.trim().length > 0);

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        TINT[categoryTagVariant(category)] ?? "bg-site-fill",
        className,
        !hasValidImage && fallbackClassName,
      )}
    >
      {hasValidImage ? (
        <img
          src={posterUrl!}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="block h-auto w-full transition-transform duration-700 ease-site-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <GdgCapsules className="w-[38%] max-w-[190px]" />
        </div>
      )}
    </div>
  );
}
