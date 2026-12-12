import type { ReactNode } from "react";
import { RiInboxLine } from "@remixicon/react";
import type { IconComponent } from "@/components/admin/mail-studio/ui";
import { cx } from "@/utils/cx";

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  icon?: IconComponent;
  action?: ReactNode;
  className?: string;
  /** Fill the parent (charts) instead of using its own padding. */
  fill?: boolean;
}

/** Shown wherever real backend data hasn't arrived yet — admin never fabricates placeholder rows. */
export function EmptyState({ title, description, icon: Icon = RiInboxLine, action, className, fill }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cx(
        "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-site-line bg-background-secondary-default/50 px-6 text-center dark:border-white/15",
        fill ? "h-full min-h-[160px]" : "py-10",
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-lg border border-site-line bg-background-primary-default text-foreground-icon-secondary dark:border-white/10">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="text-body-semibold text-text-primary">{title}</p>
      {description && <p className="max-w-xs text-caption-1-regular text-text-secondary">{description}</p>}
      {action}
    </div>
  );
}
