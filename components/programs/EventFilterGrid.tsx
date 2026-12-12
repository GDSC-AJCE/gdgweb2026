"use client";

import { useMemo, useState } from "react";
import EventCard from "@/components/site/EventCard";
import { SiteEmpty } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { categoryBucket, type PublicEvent } from "@/lib/site/events";

export const EVENT_FILTERS = ["All", "Workshop", "Talk", "Hackathon", "Community"] as const;
export type EventFilter = (typeof EVENT_FILTERS)[number];

interface EventFiltersProps {
  value: EventFilter;
  onChange: (value: EventFilter) => void;
  label?: string;
}

/** Pill toggle buttons for the public category buckets. */
export function EventFilters({ value, onChange, label = "Filter events by category" }: EventFiltersProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {EVENT_FILTERS.map((filter) => {
        const isActive = value === filter;
        return (
          <Button
            key={filter}
            type="button"
            variant={isActive ? "blue" : "frame"}
            size="square"
            aria-pressed={isActive}
            onClick={() => onChange(filter)}
            className="h-10 px-4 text-[14px]"
          >
            {filter}
          </Button>
        );
      })}
    </div>
  );
}

export function filterEvents(events: PublicEvent[], filter: EventFilter): PublicEvent[] {
  if (filter === "All") return events;
  return events.filter((e) => categoryBucket(e.category) === filter);
}

/** 3-column event grid. */
export function EventGrid({ events }: { events: PublicEvent[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {events.map((event, i) => (
        <li key={event.id} className="site-rise" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
          <EventCard event={event} />
        </li>
      ))}
    </ul>
  );
}

interface FilteredEventGridProps {
  events: PublicEvent[];
  /** Noun used in the empty / count copy, e.g. "past events". */
  noun: string;
}

/** Category filters + grid + filtered-empty state, with its own filter state. */
export default function FilteredEventGrid({ events, noun }: FilteredEventGridProps) {
  const [filter, setFilter] = useState<EventFilter>("All");
  const visible = useMemo(() => filterEvents(events, filter), [events, filter]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border-y border-site-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <EventFilters value={filter} onChange={setFilter} />
        <p className="text-[14px] text-site-muted" aria-live="polite">
          Showing {visible.length} {noun}
        </p>
      </div>

      {visible.length === 0 ? (
        <SiteEmpty
          title={`No ${filter.toLowerCase()} events here`}
          description={`Nothing in the ${filter} category yet. Try another filter.`}
          action={
            <Button type="button" variant="frame" size="square" onClick={() => setFilter("All")}>
              Show all
            </Button>
          }
        />
      ) : (
        <EventGrid events={visible} />
      )}
    </div>
  );
}
