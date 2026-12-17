"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import SiteSection from "@/components/site/SiteSection";
import MemberCard from "@/components/site/MemberCard";
import { Button } from "@/components/ui/Button";
import { FALLBACK_MEMBERS, fetchPublicMembers, type PublicMember } from "@/lib/site/team";

const PREVIEW_COUNT = 4;
const CARD_ACCENTS = [
  "hover:ring-1 hover:ring-g-blue/40",
  "hover:ring-1 hover:ring-g-red/40",
  "hover:ring-1 hover:ring-g-yellow/50",
  "hover:ring-1 hover:ring-g-green/40",
];

/** Execom preview: first four members by sort order. */
export default function HomeTeam() {
  const [members, setMembers] = useState<PublicMember[]>(FALLBACK_MEMBERS.slice(0, PREVIEW_COUNT));

  useEffect(() => {
    fetchPublicMembers().then((all) => setMembers(all.slice(0, PREVIEW_COUNT)));
  }, []);

  return (
    <SiteSection
      id="team"
      kicker="Core & Execom"
      title={
        <>
          The people behind it. <span className="block text-site-muted">Students, like you.</span>
        </>
      }
      action={
        <Button asChild variant="frame" size="square">
          <Link href="/team">
            Meet the team <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {members.map((member, i) => (
          <MemberCard key={member.id} member={member} index={i} className={CARD_ACCENTS[i % CARD_ACCENTS.length]} />
        ))}
      </div>
    </SiteSection>
  );
}
