import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Mascot from "./mascot/Mascot";
import { Button } from "@/components/ui/Button";

const NAP_LINES = ["Oh! Hi. Nothing here yet.", "Five more minutes..."];

interface SiteEmptyProps {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Set to false when another empty state on the page already shows the mascot. */
  hasMascot?: boolean;
  className?: string;
}

/** Soft empty state for public listings. */
export function SiteEmpty({ title, description, action, hasMascot = true, className }: SiteEmptyProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-site-card bg-site-wash px-6 pb-16 text-center", hasMascot ? "pt-10" : "pt-16", className)}>
      {hasMascot && (
        <Mascot mood="sleep" lines={NAP_LINES} className="w-[190px] sm:w-[220px]" />
      )}
      <p className="site-title text-[24px] leading-tight">{title}</p>
      {description && <div className="max-w-[440px] text-[15px] leading-6 text-site-body">{description}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

interface CardGridSkeletonProps {
  count?: number;
  className?: string;
  cardClassName?: string;
}

/** Loading placeholder matching the 3-column card grid. */
export function CardGridSkeleton({ count = 6, className, cardClassName = "min-h-[380px]" }: CardGridSkeletonProps) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3", className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={cn("site-card flex flex-col gap-5 p-8", cardClassName)}>
          <div className="h-4 w-32 animate-pulse rounded-full bg-site-line" />
          <div className="h-9 w-4/5 animate-pulse rounded-full bg-site-line" />
          <div className="h-4 w-full animate-pulse rounded-full bg-site-line" />
          <div className="h-4 w-2/3 animate-pulse rounded-full bg-site-line" />
        </div>
      ))}
    </div>
  );
}

interface SiteErrorProps {
  message?: string;
  onRetry?: () => void;
}

/** Inline error block with optional retry. */
export function SiteError({ message = "We couldn't load this right now.", onRetry }: SiteErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-site-card bg-tag-red/50 px-6 pb-14 pt-8 text-center">
      <Mascot mood="oops" interactive={false} className="w-[150px]" />
      <p className="site-title text-[21px]">That didn't load</p>
      <p className="text-[15px] text-site-body">{message}</p>
      {onRetry && (
        <Button variant="frame" size="square" onClick={onRetry} className="mt-2">
          Try again
        </Button>
      )}
    </div>
  );
}
