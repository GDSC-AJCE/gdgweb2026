import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ExecomMember } from "@/lib/data/TeamData";
import Portrait from "@/components/site/Portrait";
import MemberCard from "@/components/site/MemberCard";
import { memberReactKey, toCardMember } from "./teamHelpers";

interface TeamStat {
  label: string;
  value: number;
}

interface TeamLeadRowProps {
  leads: ExecomMember[];
  cohortRangeLabel: string;
  stats: TeamStat[];
}

function FeaturedLead({ member }: { member: ExecomMember }) {
  const card = toCardMember(member);
  return (
    <Link
      href={`/team/${card.username}`}
      className="site-card group flex h-full flex-col p-3"
      aria-label={`${card.name}, ${card.role}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-site-media bg-tag-yellow">
        <Portrait name={card.name} src={card.photo} initialsClassName="text-[100px]" imageClassName="transition-transform duration-700 ease-site-out group-hover:scale-[1.04]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1.5 text-[13px] font-medium backdrop-blur-md text-site-ink">
          Chapter lead
        </span>
      </div>
      <div className="flex items-start justify-between gap-3 px-3 pb-3 pt-5">
        <div className="min-w-0">
          <h3 className="site-title text-[27px] leading-[1.05] sm:text-[32px]">{card.name}</h3>
          <p className="mt-2 text-[14px] leading-5 text-site-body">{card.role}</p>
        </div>
        <ArrowUpRight className="site-card-arrow mt-2 h-5 w-5 shrink-0" aria-hidden />
      </div>
    </Link>
  );
}

/** Current Execom intro: featured chapter lead (larger) beside roster stats and other leadership. */
export default function TeamLeadRow({ leads, cohortRangeLabel, stats }: TeamLeadRowProps) {
  const [featured, ...otherLeads] = leads;

  return (
    <section className="bg-white py-16 sm:py-24" aria-labelledby="execom-lead-heading">
      <div className="mx-auto grid max-w-[1120px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {featured && (
          <div className="lg:col-span-5">
            <FeaturedLead member={featured} />
          </div>
        )}

        <div className={featured ? "flex flex-col lg:col-span-7" : "flex flex-col lg:col-span-12"}>
          <p className="site-kicker text-site-muted">Execom {cohortRangeLabel}</p>
          <h2 id="execom-lead-heading" className="site-title mt-3 text-[32px] leading-[1.05] sm:text-[48px]">
            Led by students, for students.
          </h2>
          <p className="mt-4 max-w-[560px] text-[16px] leading-7 text-site-body">
            The executive committee plans every study jam, workshop and hackathon at Amal Jyothi:
            organisers, track leads, designers and community operators working as one chapter.
          </p>

          <dl className="mt-8 grid grid-cols-3">
            {stats.map((stat, i) => (
              <div key={stat.label} className={i > 0 ? "border-l border-site-line pl-5 sm:pl-8" : "pr-4"}>
                <dt className="site-kicker text-site-muted">{stat.label}</dt>
                <dd className="site-title mt-2 text-[32px] leading-none sm:text-[48px]">{stat.value}</dd>
              </div>
            ))}
          </dl>

          {otherLeads.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
              {otherLeads.slice(0, 2).map((m, i) => (
                <MemberCard key={memberReactKey(m, i)} member={toCardMember(m)} index={i + 1} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
