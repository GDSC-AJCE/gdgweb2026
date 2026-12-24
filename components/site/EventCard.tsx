import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import AvatarStack from "@/components/site/AvatarStack";
import EventArt from "@/components/site/EventArt";
import { categoryTagVariant, formatDateRange, type PublicEvent } from "@/lib/site/events";
import { cn } from "@/lib/utils";

const PHASE_LABEL: Record<PublicEvent["phase"], { text: string; dot: string } | null> = {
  live: { text: "Live now", dot: "bg-g-red animate-pulse" },
  upcoming: { text: "Upcoming", dot: "bg-g-blue" },
  past: null,
};

interface EventCardProps {
  event: PublicEvent;
  className?: string;
}

/** Soft event card: poster tile, status and date, title, summary, attendance and tag. */
export default function EventCard({ event, className }: EventCardProps) {
  const phase = PHASE_LABEL[event.phase];
  const tagLabel = event.isOpenToAll ? "Open to all" : event.category;
  const tagVariant = event.isOpenToAll ? "tag-green" : categoryTagVariant(event.category);

  return (
    <Link
      href={`/programs/${event.slug}`}
      className={cn("site-card group flex h-full flex-col p-3", className)}
      aria-label={`${event.title}, ${formatDateRange(event.date, event.endDate)}${phase ? `, ${phase.text.toLowerCase()}` : ""}`}
    >
      <EventArt
        category={event.category}
        posterUrl={event.posterUrl}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="rounded-site-media"
        fallbackClassName="aspect-[16/10]"
      />
      <div className="flex flex-1 flex-col p-3 pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[14px] text-site-body">
            {phase && (
              <span className="flex items-center gap-1.5 font-medium text-site-ink">
                <span className={cn("h-2 w-2 rounded-full", phase.dot)} aria-hidden />
                {phase.text}
              </span>
            )}
            <span>{formatDateRange(event.date, event.endDate)}</span>
          </p>
          <ArrowUpRight className="site-card-arrow h-5 w-5 shrink-0 text-site-ink" aria-hidden />
        </div>
        <h3 className="site-title mt-2 text-[24px] leading-[1.15]">{event.title}</h3>
        {event.summary && <p className="mt-2 line-clamp-2 text-[15px] leading-6 text-site-body">{event.summary}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <AvatarStack photos={event.attendeePhotos} count={event.attendeeCount} noun="makers" />
          <Badge variant={tagVariant} className="capitalize">
            {tagLabel}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
