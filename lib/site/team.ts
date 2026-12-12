import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { GDG_EXECOM_2026 } from "@/lib/data/TeamData";

/** Normalised public team-member summary. */
export interface PublicMember {
  id: string;
  username: string;
  name: string;
  role: string;
  team?: string;
  track?: string;
  photo: string | null;
  sortOrder: number;
}

const DEFAULT_ORDER = 9999;

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Curated fallback (current Execom) used when Firestore is empty or unreachable. */
export const FALLBACK_MEMBERS: PublicMember[] = GDG_EXECOM_2026.map((m, i) => ({
  id: m.username || slugify(m.name),
  username: m.username || slugify(m.name),
  name: m.name,
  role: m.role,
  team: m.team,
  track: m.track,
  photo: m.image || null,
  sortOrder: typeof m.sortOrder === "number" ? m.sortOrder : i,
}));

/** Fetches visible `coreProfiles`, sorted by `sortOrder`, falling back to the curated list. */
export async function fetchPublicMembers(): Promise<PublicMember[]> {
  try {
    const snap = await getDocs(collection(db, "coreProfiles"));
    const members = snap.docs
      .map((d): PublicMember | null => {
        const data = d.data();
        if (data.isHidden || data.status === "hidden" || data.status === "archived") return null;
        const name: string = data.name || data.displayName || "GDG Member";
        return {
          id: d.id,
          username: data.username || d.id,
          name,
          role: data.role || "Core Team",
          team: data.team,
          track: data.track,
          photo: data.photoURL || data.avatarUrl || data.image || null,
          sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : DEFAULT_ORDER,
        };
      })
      .filter((m): m is PublicMember => m !== null)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return members.length > 0 ? members : FALLBACK_MEMBERS;
  } catch (error) {
    console.warn("Using curated team fallback:", error);
    return FALLBACK_MEMBERS;
  }
}

/** Initials for avatar fallbacks. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
