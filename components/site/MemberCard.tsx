import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type PublicMember } from "@/lib/site/team";
import Portrait from "@/components/site/Portrait";
import { cn } from "@/lib/utils";

const TINTS = ["bg-tag-blue", "bg-tag-red", "bg-tag-yellow", "bg-tag-green"];

interface MemberCardProps {
  member: Pick<PublicMember, "username" | "name" | "role" | "photo" | "team">;
  index?: number;
  className?: string;
}

/** Soft team card: portrait (or tinted initials), name and role. */
export default function MemberCard({ member, index = 0, className }: MemberCardProps) {
  return (
    <Link
      href={`/team/${member.username}`}
      className={cn("site-card group flex h-full flex-col p-2 sm:p-3", className)}
      aria-label={`${member.name}, ${member.role}`}
    >
      <div className={cn("relative aspect-[4/5] overflow-hidden rounded-site-media", TINTS[index % TINTS.length])}>
        <Portrait name={member.name} src={member.photo} initialsClassName="text-[56px]" imageClassName="transition-transform duration-700 ease-site-out group-hover:scale-[1.04]" />
      </div>
      <div className="flex flex-1 items-start justify-between gap-2 px-2 pb-2 pt-4">
        <div className="min-w-0">
          <h3 className="site-title truncate text-[19px] leading-[1.15]">{member.name}</h3>
          <p className="mt-1 text-[13px] leading-5 text-site-body">{member.role}</p>
        </div>
        <ArrowUpRight className="site-card-arrow mt-1 h-4 w-4 shrink-0" aria-hidden />
      </div>
    </Link>
  );
}
