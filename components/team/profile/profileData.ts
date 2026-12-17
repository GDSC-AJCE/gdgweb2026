import { GDG_EXECOM_2026, GDG_ALUMNI_2025, GDG_ALUMNI_2024 } from "@/lib/data/TeamData";

export interface ProfileLink {
  platform?: string;
  label?: string;
  url?: string;
}

export interface ProfileProject {
  title?: string;
  description?: string;
  url?: string;
  imageUrl?: string;
}

export interface ProfileWidget {
  type?: string;
  data?: { text?: string; author?: string; url?: string };
}

/** Normalised view of a `coreProfiles` document for the public profile page. */
export interface MemberProfile {
  username: string;
  displayName: string;
  role?: string;
  team?: string;
  track?: string;
  dept?: string;
  bio?: string;
  motto?: string;
  avatarUrl?: string;
  socialLinks: ProfileLink[];
  customLinks: ProfileLink[];
  /** Cohort years (term end year, e.g. "2026" = 2025-26). */
  years: string[];
  skills: string[];
  nowSection?: string;
  featuredProjects: ProfileProject[];
  widgets: ProfileWidget[];
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function strList(value: unknown, separator = ","): string[] {
  if (Array.isArray(value)) {
    return value.filter((v): v is string => typeof v === "string").map((v) => v.trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(separator).map((v) => v.trim()).filter(Boolean);
  }
  return [];
}

function objList<T>(value: unknown): T[] {
  return Array.isArray(value) ? value.filter((v): v is T => typeof v === "object" && v !== null) : [];
}

/** Builds a MemberProfile from raw Firestore data. */
export function normaliseProfile(raw: Record<string, unknown>, fallbackUsername: string): MemberProfile {
  const year = str(raw.year);
  const batchYears = strList(raw.batchYears);
  const years = Array.from(new Set([...(year ? [year] : []), ...batchYears]));

  return {
    username: str(raw.username) || fallbackUsername,
    displayName: str(raw.displayName) || str(raw.name) || "GDG Member",
    role: str(raw.role),
    team: str(raw.team),
    track: str(raw.track),
    dept: str(raw.dept),
    bio: str(raw.bio),
    motto: str(raw.motto),
    avatarUrl: str(raw.avatarUrl) || str(raw.photoURL) || str(raw.image),
    socialLinks: objList<ProfileLink>(raw.socialLinks),
    customLinks: objList<ProfileLink>(raw.customLinks),
    years,
    skills: strList(raw.skills),
    nowSection: str(raw.nowSection),
    featuredProjects: objList<ProfileProject>(raw.featuredProjects),
    widgets: objList<ProfileWidget>(raw.widgets),
  };
}

/**
 * Curated TeamData fallback so roster cards for members without a published
 * `coreProfiles` document still resolve to a profile page.
 */
export function findLocalProfile(username: string): MemberProfile | null {
  const target = username.toLowerCase().trim();
  const roster = [
    ...GDG_EXECOM_2026.map((m) => ({ ...m, year: m.year || "2026" })),
    ...GDG_ALUMNI_2025.map((m) => ({ ...m, year: "2025" })),
    ...GDG_ALUMNI_2024.map((m) => ({ ...m, year: "2024" })),
  ];
  const match = roster.find((m) => m.username?.toLowerCase() === target);
  if (!match) return null;

  const socialLinks: ProfileLink[] = [
    ...(match.linkedin ? [{ platform: "linkedin", url: match.linkedin }] : []),
    ...(match.github ? [{ platform: "github", url: match.github }] : []),
  ];

  return normaliseProfile(
    {
      username: match.username,
      name: match.name,
      role: match.role,
      team: match.team,
      track: match.track,
      dept: match.dept,
      year: match.year,
      image: match.image ?? undefined,
      socialLinks,
    },
    target
  );
}
