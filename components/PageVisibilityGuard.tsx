"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import SkyHeader from "@/components/site/SkyHeader";
import { Button } from "@/components/ui/Button";

interface PageVisibilityGuardProps {
  pageId: string;
  /** For pages that are nothing without this section. */
  sectionId?: string;
  children: ReactNode;
}

/** Shows a notice instead of a page that was switched off in Admin, Website & pages. */
export default function PageVisibilityGuard({ pageId, sectionId, children }: PageVisibilityGuardProps) {
  const { isPageEnabled, isSectionEnabled, loading } = useSiteVisibility();
  const isOff = !isPageEnabled(pageId) || (sectionId !== undefined && !isSectionEnabled(pageId, sectionId));
  if (loading || !isOff) return <>{children}</>;

  return (
    <div className="min-h-[70vh] bg-white">
      <SkyHeader
        title="Taking a break."
        tone="yellow"
        description="The organisers have switched this page off for now. Please check back later."
      >
        {pageId !== "home" && (
          <Button asChild variant="blue" size="square">
            <Link href="/">Back to home</Link>
          </Button>
        )}
      </SkyHeader>
    </div>
  );
}
