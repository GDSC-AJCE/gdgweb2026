import type { Metadata } from "next";
import ProgramsClient from "./ProgramsClient";

export const metadata: Metadata = {
  title: "Events & Study Jams",
  description: "Browse GDG AJCE workshops, tech talks, hackathons, cloud study jams and community meetups.",
};

export default function ProgramsPage() {
  return <ProgramsClient />;
}
