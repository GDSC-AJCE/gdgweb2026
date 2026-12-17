import type { ReactNode } from "react";
import Reveal from "@/components/site/Reveal";
import { cn } from "@/lib/utils";

interface SiteSectionProps {
  id?: string;
  kicker?: string;
  title?: ReactNode;
  description?: ReactNode;
  /** Right-aligned header slot (e.g. "View all" link, filters). */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}

/**
 * Section wrapper: two-tone header (ink title, grey continuation) over a 1120px
 * container. Header and body reveal on scroll.
 */
export default function SiteSection({
  id,
  kicker,
  title,
  description,
  action,
  children,
  className,
  containerClassName,
}: SiteSectionProps) {
  const headingId = id ? `${id}-heading` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn("bg-white py-14 sm:py-24", className)}
    >
      <div className={cn("mx-auto w-full max-w-[1120px] px-4 sm:px-6", containerClassName)}>
        {(kicker || title || action) && (
          <Reveal className="mb-8 sm:mb-12">
            <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-[680px]">
                {kicker && <p className="site-kicker mb-3 text-site-muted">{kicker}</p>}
                {title && (
                  <h2 id={headingId} className="site-title text-[34px] leading-[1.08] sm:text-[48px]">
                    {title}
                  </h2>
                )}
                {description && (
                  <div className="mt-4 max-w-[560px] text-[17px] leading-7 text-site-body">{description}</div>
                )}
              </div>
              {action && <div className="shrink-0">{action}</div>}
            </header>
          </Reveal>
        )}
        <Reveal>{children}</Reveal>
      </div>
    </section>
  );
}
