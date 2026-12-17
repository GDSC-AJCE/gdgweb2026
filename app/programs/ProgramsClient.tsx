"use client";

import EventsListing from "@/components/programs/EventsListing";

/** /programs — upcoming & live events, filterable past archive, and the official GDG page link. */
export default function ProgramsClient() {
  return <EventsListing mode="all" />;
}
