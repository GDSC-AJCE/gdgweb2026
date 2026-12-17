"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import SiteSection from "@/components/site/SiteSection";
import EventCard from "@/components/site/EventCard";
import { CardGridSkeleton } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { fetchPublicEvents, type PublicEvent } from "@/lib/site/events";

const RELATED_COUNT = 3;
const PHASE_ORDER: Record<PublicEvent["phase"], number> = { live: 0, upcoming: 1, past: 2 };

/** "More events" grid — up to three other events, live/upcoming first. Hidden if none / on error. */
export default function RelatedEvents({ excludeId, excludeSlug }: { excludeId: string | null; excludeSlug: string }) {
    const [events, setEvents] = useState<PublicEvent[] | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        fetchPublicEvents()
            .then((all) => {
                if (!cancelled) setEvents(all);
            })
            .catch((e: unknown) => {
                console.error("Failed to load related events", e);
                if (!cancelled) setFailed(true);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    if (failed) return null;

    const related = (events ?? [])
        .filter((e) => (excludeId ? e.id !== excludeId : e.slug !== excludeSlug))
        .map((e, i) => ({ e, i }))
        .sort((a, b) => PHASE_ORDER[a.e.phase] - PHASE_ORDER[b.e.phase] || a.i - b.i)
        .slice(0, RELATED_COUNT)
        .map(({ e }) => e);

    if (events !== null && related.length === 0) return null;

    return (
        <SiteSection
            id="more-events"
            kicker="Keep learning"
            title="More events."
            action={
                <Button asChild variant="frame" size="square">
                    <Link href="/programs">
                        All events <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                </Button>
            }
        >
            {events === null ? (
                <CardGridSkeleton count={RELATED_COUNT} />
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {related.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            )}
        </SiteSection>
    );
}
