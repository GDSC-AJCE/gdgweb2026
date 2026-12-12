import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the GDG AJCE Execom — the students who run study jams, workshops and hackathons at Amal Jyothi College of Engineering.",
};

export default function TeamLayout({ children }: { children: ReactNode }) {
  return children;
}
