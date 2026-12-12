import type { ExecomMember } from "@/lib/data/TeamData";
import {
  cohortRange,
  publicCohortLabel,
  resolveCohortStatus,
  type CohortStatusMap,
} from "@/lib/execom-cohorts";
import SiteSection from "@/components/site/SiteSection";
import MemberCard from "@/components/site/MemberCard";
import { SiteEmpty } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { memberReactKey, toCardMember } from "./teamHelpers";

interface TeamArchiveProps {
  years: string[];
  activeYear: string;
  onYearChange: (year: string) => void;
  members: ExecomMember[];
  cohortStatuses: CohortStatusMap;
}

/** Previous cohorts: year selector + member grid. */
export default function TeamArchive({
  years,
  activeYear,
  onYearChange,
  members,
  cohortStatuses,
}: TeamArchiveProps) {
  if (years.length === 0) return null;

  return (
    <SiteSection
      id="archive"
      kicker="Alumni & legacy cohorts"
      title="Previous teams."
      description="The executive committees who established and grew GDG on Campus at Amal Jyothi."
    >
      <div role="group" aria-label="Select cohort year" className="mb-8 flex flex-wrap gap-2">
        {years.map((yearKey) => {
          const isActive = activeYear === yearKey;
          return (
            <Button
              key={yearKey}
              type="button"
              variant={isActive ? "blue" : "frame"}
              size="square"
              aria-pressed={isActive}
              onClick={() => onYearChange(yearKey)}
              className="h-9 px-4 text-[13px]"
            >
              {publicCohortLabel(yearKey, resolveCohortStatus(yearKey, cohortStatuses))}
            </Button>
          );
        })}
      </div>

      {members.length === 0 ? (
        <SiteEmpty
          title="Archive in progress."
          description={`Profiles for the ${cohortRange(activeYear)} cohort will appear here once they are published from the Execom archive.`}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {members.map((member, idx) => (
            <MemberCard key={memberReactKey(member, idx)} member={toCardMember(member)} index={idx} />
          ))}
        </div>
      )}
    </SiteSection>
  );
}
