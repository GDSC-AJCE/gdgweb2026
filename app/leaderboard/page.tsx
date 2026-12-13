"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import VisibleSection from "@/components/site/VisibleSection";
import PageHero from "@/components/site/PageHero";
import { Button } from "@/components/ui/Button";
import LeaderboardTable from "@/components/leaderboard/LeaderboardTable";

export default function LeaderboardPage() {
  return (
    <PageVisibilityGuard pageId="leaderboard">
      <div className="bg-white">
        <VisibleSection page="leaderboard" id="header">
          <PageHero
            kicker="Leaderboard"
            title="Builders of the season."
            tone="yellow"
            description="Complete codelabs, ship hackathon projects and finish Cloud study jams to earn points and climb the seasonal rankings."
          >
            <Button asChild variant="blue" size="square">
              <a href="#rankings">
                See the rankings <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="frame" size="square">
              <Link href="#how-points-work">How points work</Link>
            </Button>
          </PageHero>
        </VisibleSection>

        <LeaderboardTable />
      </div>
    </PageVisibilityGuard>
  );
}
