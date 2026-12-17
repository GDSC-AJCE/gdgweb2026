import type { ExecomMember } from "@/lib/data/TeamData";
import SiteSection from "@/components/site/SiteSection";
import MemberCard from "@/components/site/MemberCard";
import { SiteEmpty } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { memberReactKey, toCardMember } from "./teamHelpers";

interface TeamCoreGridProps {
  members: ExecomMember[];
  filterOptions: string[];
  selectedFilter: string;
  onFilterChange: (team: string) => void;
  cohortRangeLabel: string;
}

/** Full current-cohort directory with square team-filter toggles. */
export default function TeamCoreGrid({
  members,
  filterOptions,
  selectedFilter,
  onFilterChange,
  cohortRangeLabel,
}: TeamCoreGridProps) {
  return (
    <SiteSection
      id="core-team"
      kicker={`Full executive committee · ${cohortRangeLabel}`}
      title="The core team."
      description="Every organiser on this year's Execom. Filter by team to see who runs each track."
      className="scroll-mt-24"
    >
      <div role="group" aria-label="Filter by team" className="mb-8 flex flex-wrap gap-2">
        {filterOptions.map((teamName) => {
          const active = selectedFilter === teamName;
          return (
            <Button
              key={teamName}
              type="button"
              variant={active ? "blue" : "frame"}
              size="square"
              aria-pressed={active}
              onClick={() => onFilterChange(teamName)}
              className="h-9 px-4 text-[13px]"
            >
              {teamName}
            </Button>
          );
        })}
      </div>

      {members.length === 0 ? (
        <SiteEmpty
          title="No one here yet."
          description="No members match this team. Try another filter to see the active organisers."
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-live="polite">
          {members.map((member, idx) => (
            <MemberCard key={memberReactKey(member, idx)} member={toCardMember(member)} index={idx} />
          ))}
        </div>
      )}
    </SiteSection>
  );
}
