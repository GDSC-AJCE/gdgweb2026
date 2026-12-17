import confetti from "canvas-confetti";
import type { DocumentData } from "firebase/firestore";

export type LeaderboardTrack = "AI & ML" | "Cloud" | "Mobile & Web" | "Open Source";

export interface LeaderboardEntry {
  id: string;
  rank?: number;
  name: string;
  department: string;
  year?: string;
  avatar?: string;
  points: number;
  challengesSolved: number;
  category: LeaderboardTrack;
  season: string;
  badges: string[];
  streakDays?: number;
  bio?: string;
}

export type SortKey = "points" | "solved" | "streak";

export const CURRENT_SEASON = "Season 2026";
export const ALL_TIME = "All Time";
export const DEFAULT_SEASONS = [CURRENT_SEASON, "Autumn 2025", "Spring 2025", ALL_TIME];
export const ALL_TRACKS = "All Tracks";
export const TRACKS: string[] = [ALL_TRACKS, "AI & ML", "Cloud", "Mobile & Web", "Open Source"];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "points", label: "Points" },
  { value: "solved", label: "Challenges solved" },
  { value: "streak", label: "Streak" },
];

/** Point values per contribution (shared by the categories grid and the simulator). */
export const POINT_RULES = {
  codelab: 50,
  hackathon: 250,
  studyJam: 120,
  streakDay: 15,
} as const;

export function toLeaderboardEntry(id: string, index: number, data: DocumentData): LeaderboardEntry {
  return {
    id,
    rank: index + 1,
    name: data.name || "GDG Hacker",
    department: data.department || "AJCE Student",
    year: data.year || "",
    avatar: data.avatar || data.photoURL || undefined,
    points: Number(data.points) || 0,
    challengesSolved: Number(data.challengesSolved) || 0,
    category: data.category || "AI & ML",
    season: data.season || CURRENT_SEASON,
    badges: Array.isArray(data.badges) ? data.badges : [],
    streakDays: Number(data.streakDays) || 1,
    bio: data.bio || undefined,
  };
}

/** Seasons from the data merged with the default list, "All Time" last. */
export function deriveSeasons(entries: LeaderboardEntry[]): string[] {
  const seasons = new Set(DEFAULT_SEASONS.filter((s) => s !== ALL_TIME));
  entries.forEach((e) => seasons.add(e.season));
  return [...seasons, ALL_TIME];
}

export function ordinal(rank: number): string {
  const mod100 = rank % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
  switch (rank % 10) {
    case 1:
      return `${rank}st`;
    case 2:
      return `${rank}nd`;
    case 3:
      return `${rank}rd`;
    default:
      return `${rank}th`;
  }
}

/** Celebratory Google-coloured confetti (skipped for reduced motion). */
export function launchConfetti(originX = 0.5, originY = 0.5): void {
  try {
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { x: originX, y: originY },
      colors: ["#4285f4", "#34a853", "#fbbc04", "#ea4335"],
      disableForReducedMotion: true,
    });
  } catch {
    // Canvas unavailable — the cheer count still updates.
  }
}
