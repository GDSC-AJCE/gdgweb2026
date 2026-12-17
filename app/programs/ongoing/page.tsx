import type { Metadata } from "next";
import EventsListing from "@/components/programs/EventsListing";

export const metadata: Metadata = {
  title: "Live & Upcoming Events",
  description: "GDG AJCE events that are live right now or opening for registration soon.",
};

export default function OngoingProgramsPage() {
  return <EventsListing mode="current" />;
}
