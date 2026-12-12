import type { ExecomMember } from "@/lib/data/TeamData";
import type { PublicMember } from "@/lib/site/team";

export type CardMember = Pick<PublicMember, "username" | "name" | "role" | "photo" | "team">;

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Maps an ExecomMember onto the props MemberCard expects. */
export function toCardMember(m: ExecomMember): CardMember {
  return {
    username: m.username || slugify(m.name),
    name: m.name,
    role: m.role,
    photo: m.image || null,
    team: m.team,
  };
}

/** Stable React key for a member. */
export function memberReactKey(m: ExecomMember, idx: number): string {
  return m.id || m.username || `${m.name}-${idx}`;
}

/** Chapter lead / organiser — featured large in the lead row. */
export function isChapterLead(member: ExecomMember): boolean {
  const role = (member.role || "").toLowerCase();
  const team = (member.team || "").toLowerCase();
  return (
    team.includes("leadership") ||
    role.includes("organiser") ||
    role.includes("organizer") ||
    role.includes("chapter lead")
  );
}

/** Coordinators, track leads, mentors and faculty advisors. */
export function isCoordinatorOrMentor(member: ExecomMember): boolean {
  const role = (member.role || "").toLowerCase();
  const team = (member.team || "").toLowerCase();
  return (
    team.includes("leadership") ||
    role.includes("organiser") ||
    role.includes("organizer") ||
    role.includes("lead") ||
    role.includes("coordinator") ||
    role.includes("mentor") ||
    role.includes("faculty") ||
    role.includes("advisor")
  );
}
