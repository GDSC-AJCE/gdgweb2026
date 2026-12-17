import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Season standings for GDG AJCE members — points from codelabs, study jams, hackathons and streaks.",
};

export default function LeaderboardLayout({ children }: { children: ReactNode }) {
  return children;
}
