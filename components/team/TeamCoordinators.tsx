import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ExecomMember } from "@/lib/data/TeamData";
import SiteSection from "@/components/site/SiteSection";
import Portrait from "@/components/site/Portrait";
import { cn } from "@/lib/utils";
import { memberReactKey, toCardMember } from "./teamHelpers";

const DOT_TINTS = ["bg-tag-blue", "bg-tag-red", "bg-tag-yellow", "bg-tag-green"];

/** Coordinators & track mentors as a hairline two-column directory. */
export default function TeamCoordinators({ members }: { members: ExecomMember[] }) {
  if (members.length === 0) return null;

  return (
    <SiteSection
      id="coordinators"
      kicker="Coordinators & track mentors"
      title="Leads who mentor each squad."
      description="Organisers and domain leads who coordinate curriculum, mentor members and steer each track."
    >
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {members.map((member, idx) => {
          const card = toCardMember(member);
          return (
            <li key={memberReactKey(member, idx)} className="border-b border-site-line">
              <Link
                href={`/team/${card.username}`}
                className="group flex items-center gap-4 rounded-site-media p-4 transition-colors hover:bg-site-wash focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-g-blue"
              >
                <span
                  className={cn(
                    "relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full",
                    DOT_TINTS[idx % DOT_TINTS.length]
                  )}
                >
                  <Portrait name={card.name} src={card.photo} initialsClassName="text-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="site-title block truncate text-[19px] leading-tight">{card.name}</span>
                  <span className="block truncate text-[13px] text-site-body">
                    {card.role}
                    {card.team ? ` · ${card.team}` : ""}
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-site-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-site-ink"
                  aria-hidden
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </SiteSection>
  );
}
