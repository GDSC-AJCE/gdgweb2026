"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/base/avatar/avatar";
import { cx } from "@/utils/cx";

const SIZE = { sm: "size-6", md: "size-8" } as const;

interface UserAvatarProps {
  src?: string | null;
  name: string;
  size?: keyof typeof SIZE;
  className?: string;
}

/**
 * BoardUI Avatar with a resilient photo. Google profile photos are often refused when a
 * referrer is sent (or are simply missing), which would otherwise show the alt text inside
 * the circle. We drop the referrer and fall back to initials on any load error.
 */
export function UserAvatar({ src, name, size = "md", className }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const initials = (name.trim().charAt(0) || "A").toUpperCase();

  if (src && !failed) {
    return (
      <span role="img" aria-label={name} className={cx("inline-flex shrink-0 overflow-hidden rounded-full bg-background-tertiary-default", SIZE[size], className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="size-full object-cover" />
      </span>
    );
  }
  return <Avatar size={size} initials={initials} className={className} />;
}
