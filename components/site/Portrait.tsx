"use client";

import { useEffect, useRef, useState } from "react";
import { initials } from "@/lib/site/team";
import { cn } from "@/lib/utils";

interface PortraitProps {
  name: string;
  src?: string | null;
  /** Leave empty when the name is already written next to the picture. */
  alt?: string;
  /** Text size for the initials fallback. */
  initialsClassName?: string;
  imageClassName?: string;
}

/**
 * Member photo that fills its (relative) parent and falls back to initials when
 * the link is missing or dead. No referrer is sent: Google account photos refuse
 * requests that carry one.
 */
export default function Portrait({ name, src, alt = "", initialsClassName, imageClassName }: PortraitProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // The image may have failed before React attached onError.
  useEffect(() => {
    const img = ref.current;
    if (src && img?.complete && img.naturalWidth === 0) setFailedSrc(src);
  }, [src]);

  if (!src || failedSrc === src) {
    return (
      <span
        className={cn("site-title absolute inset-0 grid place-items-center text-site-ink/80", initialsClassName)}
        aria-hidden
      >
        {initials(name)}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn("h-full w-full object-cover", imageClassName)}
    />
  );
}
