"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import SiteSection from "@/components/site/SiteSection";
import EventCard from "@/components/site/EventCard";
import EventArt from "@/components/site/EventArt";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardGridSkeleton, SiteEmpty, SiteError } from "@/components/site/States";
import { categoryTagVariant, fetchPublicEvents, formatDateRange, type PublicEvent } from "@/lib/site/events";
import { cn } from "@/lib/utils";

const GRID_COUNT = 6;

function FeaturedEvent({ event }: { event: PublicEvent }) {
  const isLive = event.phase === "live";
  return (
    <Link
      href={`/programs/${event.slug}`}
      data-accent={isLive ? "red" : "blue"}
      className="site-card group mb-4 grid p-3 md:grid-cols-[1.15fr_1fr]"
    >
      <EventArt
        category={event.category}
        posterUrl={event.posterUrl}
        sizes="(min-width: 768px) 55vw, 100vw"
        className="self-start rounded-site-media"
        fallbackClassName="min-h-[240px] md:min-h-[400px]"
      />
      <div className="flex flex-col justify-between gap-8 p-4 pt-6 sm:p-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Badge variant={isLive ? "tag-red" : "tag-blue"} className="text-[13px]">
              <span className={cn("h-2 w-2 rounded-full", isLive ? "animate-pulse bg-g-red" : "bg-g-blue")} aria-hidden />
              {isLive ? "Happening now" : "Next up"}
            </Badge>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-site-ink transition-colors group-hover:bg-tag-blue group-hover:text-g-blue">
              <ArrowUpRight className="site-card-arrow h-5 w-5" aria-hidden />
            </span>
          </div>
          <h3 className="site-title text-[32px] leading-[1.05] sm:text-[44px]">{event.title}</h3>
          {event.summary && <p className="line-clamp-4 text-[16px] leading-7 text-site-body">{event.summary}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px] text-site-ink">
          <span className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-tag-blue text-g-blue" aria-hidden>
              <CalendarDays className="h-3.5 w-3.5" />
            </span>
            {formatDateRange(event.date, event.endDate)}
          </span>
          {event.location && (
            <span className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-tag-green text-g-green" aria-hidden>
                <MapPin className="h-3.5 w-3.5" />
              </span>
              {event.location}
            </span>
          )}
          <Badge variant={categoryTagVariant(event.category)} className="capitalize">
            {event.category}
          </Badge>
        </div>
      </div>
    </Link>
  );
}

/** "Upcoming event feature" + latest event grid. */
export default function HomeEvents() {
  const [events, setEvents] = useState<PublicEvent[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    setEvents(null);
    fetchPublicEvents()
      .then(setEvents)
      .catch((e) => {
        console.error("Failed to load events", e);
        setFailed(true);
      });
  }, []);

  useEffect(load, [load]);

  // The list is latest-first, so search upcoming events from the end to get the soonest one.
  const featured =
    events?.find((e) => e.phase === "live") ??
    events?.findLast((e) => e.phase === "upcoming" && e.date) ??
    events?.find((e) => e.phase === "upcoming");
  const rest = (events ?? []).filter((e) => e.id !== featured?.id).slice(0, GRID_COUNT);

  return (
    <SiteSection
      id="events"
      kicker="Programs & workshops"
      title={
        <>
          Sessions built by students. <span className="block text-site-muted">Hands-on, and open to beginners.</span>
        </>
      }
      action={
        <Button asChild variant="frame" size="square">
          <Link href="/programs">
            All events <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      }
    >
      {failed ? (
        <SiteError onRetry={load} />
      ) : events === null ? (
        <CardGridSkeleton count={3} />
      ) : events.length === 0 ? (
        <SiteEmpty title="No events yet" description="New sessions are announced here first. Check back soon." />
      ) : (
        <>
          {featured && <FeaturedEvent event={featured} />}
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {rest.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </>
      )}
    </SiteSection>
  );
}
