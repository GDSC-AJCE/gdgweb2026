"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import EventCard from "@/components/site/EventCard";
import { SiteEmpty } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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

export function filterEvents(events: PublicEvent[], filter: EventFilter, search = ""): PublicEvent[] {
  const needle = search.trim().toLowerCase();
  return events.filter((event) => {
    if (filter !== "All" && categoryBucket(event.category) !== filter) return false;
    return !needle || [event.title, event.summary, event.date].some((text) => text?.toLowerCase().includes(needle));
  });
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

/** Search, category filters + grid + filtered-empty state, with its own filter state. */
export default function FilteredEventGrid({ events, noun }: FilteredEventGridProps) {
  const [filter, setFilter] = useState<EventFilter>("All");
  const [search, setSearch] = useState("");
  const visible = useMemo(() => filterEvents(events, filter, search), [events, filter, search]);
  const isSearching = search.trim() !== "";

  const reset = () => {
    setFilter("All");
    setSearch("");
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border-y border-site-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <EventFilters value={filter} onChange={setFilter} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-[14px] text-site-muted" aria-live="polite">
            Showing {visible.length} {noun}
          </p>
          <div className="relative w-full sm:w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-site-muted" aria-hidden />
            <Input
              type="search"
              aria-label={`Search ${noun}`}
              placeholder="Search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 border-site-line bg-white pl-10 shadow-none"
            />
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <SiteEmpty
          title={isSearching ? "Nothing matches your search" : `No ${filter.toLowerCase()} events here`}
          description={isSearching ? "Try another word, or look at everything." : `Nothing in the ${filter} category yet. Try another filter.`}
          action={
            <Button type="button" variant="frame" size="square" onClick={reset}>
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
