"use client";

import type { ElementType, ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, ExternalLink, IdCard, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface RowProps {
  icon: ElementType;
  /** Background of the icon. */
  tint: string;
  children: ReactNode;
}

const ROW = "site-card flex w-full cursor-pointer items-center gap-3.5 p-4 text-left text-[15px] font-medium text-site-ink";

function Row({ icon: Icon, tint, children }: RowProps) {
  return (
    <>
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-site-control", tint)}>
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="flex-1">{children}</span>
      <ArrowUpRight className="site-card-arrow h-4 w-4 text-site-muted" aria-hidden />
    </>
  );
}

interface ProfileLinksProps {
  canManageEvents: boolean;
  isCore: boolean;
  /** Set once an organizer has a public page. */
  coreUsername: string | null;
  onEditCard: () => void;
  onSignOut: () => void;
}

/** Where a member can go from their profile. */
export default function ProfileLinks({ canManageEvents, isCore, coreUsername, onEditCard, onSignOut }: ProfileLinksProps) {
  return (
    <nav aria-label="Your account" className="space-y-3">
      <Link href="/profile/certificates" className={ROW} data-accent="green">
        <Row icon={Award} tint="bg-tag-green">My certificates</Row>
      </Link>
      {canManageEvents && (
        <Link href="/admin" className={ROW} data-accent="blue">
          <Row icon={Shield} tint="bg-tag-blue">Admin panel</Row>
        </Link>
      )}
      {isCore && (
        <button type="button" onClick={onEditCard} className={ROW} data-interactive="true" data-accent="yellow">
          <Row icon={IdCard} tint="bg-tag-yellow">Edit my public card</Row>
        </button>
      )}
      {coreUsername && (
        <a href={`/team/${coreUsername}`} target="_blank" rel="noopener noreferrer" className={ROW} data-accent="red">
          <Row icon={ExternalLink} tint="bg-tag-red">See my public page</Row>
        </a>
      )}
      <Button type="button" variant="frame" size="square" className="w-full" onClick={onSignOut}>
        <LogOut className="h-4 w-4" /> Sign out
      </Button>
    </nav>
  );
}
