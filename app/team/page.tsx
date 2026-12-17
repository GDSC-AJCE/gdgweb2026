"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown } from "lucide-react";
import {
  cohortRange,
  resolveCohortStatus,
  subscribeCohortStatuses,
  type CohortStatusMap,
} from "@/lib/execom-cohorts";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import VisibleSection from "@/components/site/VisibleSection";
import PageHero, { DEFAULT_HERO_PHOTOS } from "@/components/site/PageHero";
import { Button } from "@/components/ui/Button";
import { useTeamRoster } from "@/components/team/useTeamRoster";
import { isChapterLead, isCoordinatorOrMentor } from "@/components/team/teamHelpers";
import TeamLeadRow from "@/components/team/TeamLeadRow";
import TeamCoreGrid from "@/components/team/TeamCoreGrid";
import TeamCoordinators from "@/components/team/TeamCoordinators";
import TeamRolesGrid from "@/components/team/TeamRolesGrid";
import TeamArchive from "@/components/team/TeamArchive";
import TeamJoinCta from "@/components/team/TeamJoinCta";

const ALL_TEAMS = "All";

export default function TeamPage() {
  const coreMembers = useTeamRoster();
  const [cohortStatuses, setCohortStatuses] = useState<CohortStatusMap>({});
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>(ALL_TEAMS);
  const [selectedArchiveYear, setSelectedArchiveYear] = useState<string | null>(null);

  useEffect(() => subscribeCohortStatuses(setCohortStatuses), []);

  const visibleCohorts = useMemo(
    () =>
      Array.from(new Set(["2026", "2025", "2024", ...coreMembers.map((m) => m.year || "2026")]))
        .filter((y) => resolveCohortStatus(y, cohortStatuses) !== "upcoming")
        .sort((a, b) => b.localeCompare(a)),
    [coreMembers, cohortStatuses]
  );

  const currentCohort =
    visibleCohorts.find((y) => resolveCohortStatus(y, cohortStatuses) === "current") ??
    visibleCohorts[0] ??
    "2026";

  const previousCohorts = useMemo(
    () => visibleCohorts.filter((y) => resolveCohortStatus(y, cohortStatuses) === "previous"),
    [visibleCohorts, cohortStatuses]
  );

  const activeArchiveYear =
    selectedArchiveYear && previousCohorts.includes(selectedArchiveYear)
      ? selectedArchiveYear
      : previousCohorts[0] ?? "2025";

  const currentMembers = useMemo(
    () => coreMembers.filter((m) => (m.year || "2026") === currentCohort),
    [coreMembers, currentCohort]
  );

  const chapterLeads = useMemo(() => currentMembers.filter(isChapterLead), [currentMembers]);

  const coordinatorsAndMentors = useMemo(
    () => currentMembers.filter(isCoordinatorOrMentor),
    [currentMembers]
  );

  const coordinatorsList = useMemo(
    () => coordinatorsAndMentors.filter((m) => !isChapterLead(m)),
    [coordinatorsAndMentors]
  );

  const teamFilterOptions = useMemo(() => {
    const teams = Array.from(
      new Set(currentMembers.map((m) => m.team?.trim()).filter((t): t is string => Boolean(t)))
    );
    return [ALL_TEAMS, ...teams];
  }, [currentMembers]);

  const filteredCoreMembers = useMemo(() => {
    if (selectedTeamFilter === ALL_TEAMS) return currentMembers;
    return currentMembers.filter(
      (m) => (m.team || "").toLowerCase() === selectedTeamFilter.toLowerCase()
    );
  }, [currentMembers, selectedTeamFilter]);

  const archiveMembers = useMemo(
    () => coreMembers.filter((m) => (m.year || "2026") === activeArchiveYear),
    [coreMembers, activeArchiveYear]
  );

  const currentRange = cohortRange(currentCohort);

  return (
    <PageVisibilityGuard pageId="team">
      <div className="bg-white">
        <VisibleSection page="team" id="header">
          <PageHero
            kicker="The Execom"
            title={"The builders behind\nGDG AJCE."}
            tone="green"
            description="Student organisers, track leads, designers and community operators running workshops, study jams and open-source projects across Amal Jyothi College of Engineering."
            photos={DEFAULT_HERO_PHOTOS}
          >
            <Button asChild variant="blue" size="square">
              <Link href="#core-team">
                Meet the team <ArrowDown className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="frame" size="square" className="bg-white">
              <Link href="#roles">How we&apos;re organised</Link>
            </Button>
          </PageHero>
        </VisibleSection>

        <VisibleSection page="team" id="members">
          <TeamLeadRow
            leads={chapterLeads}
            cohortRangeLabel={currentRange}
            stats={[
              { label: "Members", value: currentMembers.length },
              { label: "Leads", value: coordinatorsAndMentors.length },
              { label: "Teams", value: Math.max(teamFilterOptions.length - 1, 0) },
            ]}
          />

          <TeamCoreGrid
            members={filteredCoreMembers}
            filterOptions={teamFilterOptions}
            selectedFilter={selectedTeamFilter}
            onFilterChange={setSelectedTeamFilter}
            cohortRangeLabel={currentRange}
          />

          <TeamCoordinators members={coordinatorsList} />

          <TeamRolesGrid members={currentMembers} />
        </VisibleSection>

        <VisibleSection page="team" id="archive">
          <TeamArchive
            years={previousCohorts}
            activeYear={activeArchiveYear}
            onYearChange={setSelectedArchiveYear}
            members={archiveMembers}
            cohortStatuses={cohortStatuses}
          />
        </VisibleSection>

        <VisibleSection page="team" id="join">
          <TeamJoinCta />
        </VisibleSection>
      </div>
    </PageVisibilityGuard>
  );
}
