"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import SiteSection from "@/components/site/SiteSection";
import MemberCard from "@/components/site/MemberCard";
import { Button } from "@/components/ui/Button";
import { FALLBACK_MEMBERS, fetchPublicMembers, type PublicMember } from "@/lib/site/team";

const ORGANIZER_COUNT = 4;

/** Leads first (organiser / lead roles), then the rest, trimmed to the preview size. */
function pickOrganizers(members: PublicMember[]): PublicMember[] {
  const isLead = (m: PublicMember) => /organi[sz]er|lead/i.test(m.role);
  const leads = members.filter(isLead);
  const others = members.filter((m) => !isLead(m));
  return [...leads, ...others].slice(0, ORGANIZER_COUNT);
}

/** Organiser contact cards backed by the public team roster. */
export default function ContactOrganizers() {
  const [members, setMembers] = useState<PublicMember[]>(() => pickOrganizers(FALLBACK_MEMBERS));

  useEffect(() => {
    let active = true;
    fetchPublicMembers().then((all) => {
      if (active) setMembers(pickOrganizers(all));
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteSection
      id="organizers"
      kicker="Organisers"
      title="Talk to a person."
      description="The chapter is run by students. These leads coordinate events, partnerships and tracks."
      action={
        <Button asChild variant="frame" size="square">
          <Link href="/team">
            Full team <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {members.map((member, i) => (
          <MemberCard key={member.id} member={member} index={i} />
        ))}
      </div>
    </SiteSection>
  );
}
