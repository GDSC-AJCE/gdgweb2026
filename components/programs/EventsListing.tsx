"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Award } from "lucide-react";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import VisibleSection from "@/components/site/VisibleSection";
import PageHero, { DEFAULT_HERO_PHOTOS } from "@/components/site/PageHero";
import SiteSection from "@/components/site/SiteSection";
import { CardGridSkeleton, SiteEmpty, SiteError } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import ProgramsNavTabs from "@/components/programs/ProgramsNavTabs";
import FilteredEventGrid, { EventGrid } from "@/components/programs/EventFilterGrid";
import { fetchPublicEvents, type PublicEvent } from "@/lib/site/events";

export const OFFICIAL_GDG_EVENT_URL =
  "https://gdg.community.dev/gdg-on-campus-amal-jyothi-college-of-engineering-kanjirappally-india/";

export type ListingMode = "all" | "current" | "past";

interface HeroCopy {
  kicker: string;
  title: ReactNode;
  description: string;
}

const HERO_COPY: Record<ListingMode, HeroCopy> = {
  all: {
    kicker: "Events & study jams",
    title: "Never stop learning.",
    description:
      "Hands-on workshops, tech talks, hackathons and community meetups on Google technologies, run by students, open to every curious builder at AJCE.",
  },
  current: {
    kicker: "Live & upcoming",
    title: "Happening next.",
    description:
      "Sessions that are live right now or opening soon. Register early, seats for hands-on workshops fill up fast.",
  },
  past: {
    kicker: "The archive",
    title: "Every session so far.",
    description:
      "Look back at the workshops, talks and hackathons the chapter has run. Attended one? Your certificate is waiting in your profile.",
  },
};

/** Page and section ids in lib/site-visibility.ts. */
const VISIBILITY: Record<ListingMode, { page: string; current: string; past: string }> = {
  all: { page: "programs", current: "activeEvents", past: "archivedEvents" },
  current: { page: "programsOngoing", current: "eventsGrid", past: "eventsGrid" },
  past: { page: "programsPast", current: "eventsGrid", past: "eventsGrid" },
};

const isCurrent = (e: PublicEvent) => e.phase === "live" || e.phase === "upcoming";

/** Live first, then upcoming sorted soonest-first. */
function sortCurrent(events: PublicEvent[]): PublicEvent[] {
  const time = (e: PublicEvent) => (e.date ? new Date(e.date).getTime() || Infinity : Infinity);
  return [...events].sort((a, b) => {
    if (a.phase !== b.phase) return a.phase === "live" ? -1 : 1;
    return time(a) - time(b);
  });
}

function OfficialPageCard() {
  return (
    <a
      href={OFFICIAL_GDG_EVENT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="site-card group flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10"
    >
      <div className="flex max-w-[640px] flex-col gap-3">
        <p className="site-kicker text-site-muted">gdg.community.dev</p>
        <p className="site-title text-[26px] leading-[1.1] sm:text-[35px]">See us on the official GDG event page.</p>
        <p className="text-[15px] leading-6 text-site-body">
          RSVP through Google Developer Groups, follow the chapter, and get notified the moment a new event goes live.
        </p>
      </div>
      <span className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-site-ink px-6 text-[15px] font-medium text-white">
        Open GDG page <ArrowUpRight className="site-card-arrow h-4 w-4" aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </span>
    </a>
  );
}

function OfficialPageAction() {
  return (
    <Button asChild variant="frame" size="square">
      <a href={OFFICIAL_GDG_EVENT_URL} target="_blank" rel="noopener noreferrer">
        Official GDG page <ArrowUpRight className="h-4 w-4" aria-hidden />
      </a>
    </Button>
  );
}

function HeroActions({ mode }: { mode: ListingMode }) {
  if (mode === "past") {
    return (
      <VisibleSection page="programsPast" id="certificateBanner">
        <Button asChild variant="blue" size="square">
          <Link href="/profile/certificates">
            <Award className="h-4 w-4" aria-hidden /> View my certificates
          </Link>
        </Button>
      </VisibleSection>
    );
  }
  return (
    <Button asChild variant="blue" size="square">
      <a href="#upcoming">Browse upcoming</a>
    </Button>
  );
}

/** Shared public events listing used by /programs, /programs/ongoing and /programs/past. */
export default function EventsListing({ mode }: { mode: ListingMode }) {
  const [events, setEvents] = useState<PublicEvent[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    setEvents(null);
    fetchPublicEvents()
      .then(setEvents)
      .catch((e: unknown) => {
        console.error("Failed to load events", e);
        setFailed(true);
      });
  }, []);

  useEffect(load, [load]);

  const copy = HERO_COPY[mode];
  const ids = VISIBILITY[mode];
  const current = events ? sortCurrent(events.filter(isCurrent)) : [];
  const past = events ? events.filter((e) => e.phase === "past") : [];

  const renderBody = (): ReactNode => {
    if (failed) return <SiteError message="We couldn't load events right now." onRetry={load} />;
    if (events === null) return <CardGridSkeleton count={6} />;
    if (events.length === 0) {
      return (
        <SiteEmpty
          title="No events yet"
          description="New sessions are announced here first. Meanwhile, follow the chapter on the official GDG page."
          action={<OfficialPageAction />}
        />
      );
    }
    return null;
  };

  const status = renderBody();

  return (
    <PageVisibilityGuard pageId={ids.page}>
      <div className="bg-white">
        <VisibleSection page={ids.page} id="header">
          <PageHero
            kicker={copy.kicker}
            title={copy.title}
            tone="red"
            description={copy.description}
            photos={mode === "all" ? DEFAULT_HERO_PHOTOS : false}
          >
            <HeroActions mode={mode} />
            <Button asChild variant="frame" size="square" className="bg-white">
              <a href={OFFICIAL_GDG_EVENT_URL} target="_blank" rel="noopener noreferrer">
                Official GDG page <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </Button>
          </PageHero>

          <div className="bg-white px-4 pt-10 sm:pt-12">
            <ProgramsNavTabs />
          </div>
        </VisibleSection>

        {status ? (
          <SiteSection id="upcoming" className="pt-10 sm:pt-12">{status}</SiteSection>
        ) : (
          <>
            {mode !== "past" && (
              <VisibleSection page={ids.page} id={ids.current}>
                <SiteSection
                  id="upcoming"
                  kicker={mode === "all" ? "Upcoming & live" : `${current.length} on the calendar`}
                  title={mode === "all" ? "Coming up next." : "Live & upcoming events."}
                  className="pt-10 sm:pt-12"
                >
                  {current.length === 0 ? (
                    <SiteEmpty
                      title="Nothing scheduled right now"
                      description="We're cooking up the next session. Browse past events or follow the official GDG page for announcements."
                      action={
                        mode === "current" ? (
                          <Button asChild variant="frame" size="square">
                            <Link href="/programs/past">Browse past events</Link>
                          </Button>
                        ) : (
                          <OfficialPageAction />
                        )
                      }
                    />
                  ) : mode === "all" ? (
                    <EventGrid events={current} />
                  ) : (
                    <FilteredEventGrid events={current} noun="events" />
                  )}
                </SiteSection>
              </VisibleSection>
            )}

            {mode !== "current" && (
              <VisibleSection page={ids.page} id={ids.past}>
                <SiteSection
                  id="past"
                  kicker={`${past.length} concluded`}
                  title="Past events."
                  description="Workshops, talks and hackathons we've already run."
                  className={mode === "past" ? "pt-10 sm:pt-12" : "bg-white"}
                >
                  {past.length === 0 ? (
                    <SiteEmpty title="No past events yet" description="Concluded events will be archived here." />
                  ) : (
                    <FilteredEventGrid events={past} noun="past events" />
                  )}
                </SiteSection>
              </VisibleSection>
            )}
          </>
        )}

        <section className="bg-white pb-20 sm:pb-28" aria-label="Official GDG event page">
          <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6">
            <OfficialPageCard />
          </div>
        </section>
      </div>
    </PageVisibilityGuard>
  );
}
