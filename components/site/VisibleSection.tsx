"use client";

import type { ReactNode } from "react";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";

interface VisibleSectionProps {
  /** Ids from lib/site-visibility.ts. */
  page: string;
  id: string;
  children: ReactNode;
}

/** Part of a page that organisers can switch off in Admin, Website & pages. */
export default function VisibleSection({ page, id, children }: VisibleSectionProps) {
  const { isSectionEnabled } = useSiteVisibility();
  return isSectionEnabled(page, id) ? <>{children}</> : null;
}
