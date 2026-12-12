import type { Metadata } from "next";
import EventsListing from "@/components/programs/EventsListing";

export const metadata: Metadata = {
  title: "Past Events",
  description: "Workshops, talks and hackathons conducted by GDG on Campus AJCE.",
};

export default function PastProgramsPage() {
  return <EventsListing mode="past" />;
}
