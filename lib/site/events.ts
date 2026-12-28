import { collection, getDocs, orderBy, query, type DocumentData } from "firebase/firestore";
import { db } from "@/lib/firebase";

/** Lifecycle state shown on public event cards. */
export type EventPhase = "live" | "upcoming" | "past";

/** Normalised public-facing event summary used by every public listing. */
export interface PublicEvent {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  date?: string;
  endDate?: string;
  registrationLastDate?: string;
  location?: string;
  posterUrl?: string;
  attendeeCount: number;
  attendeePhotos: string[];
  isOpenToAll: boolean;
  phase: EventPhase;
  registrationOpen: boolean;
}

const DAY_MS = 86_400_000;
const SUMMARY_LENGTH = 140;

function parseDate(value: unknown): Date | null {
  if (!value || typeof value !== "string") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Derives live / upcoming / past using the same rules the old listings used. */
export function derivePhase(data: DocumentData, now: Date = new Date()): EventPhase {
  const status = String(data.status || "").toLowerCase();
  if (data.isOngoing || status === "ongoing" || status === "live") return "live";
  if (["completed", "concluded", "past"].includes(status)) return "past";

  const start = parseDate(data.date);
  if (start) {
    const end = parseDate(data.endDate) ?? new Date(start.getTime() + DAY_MS);
    if (now >= start && now <= end) return "live";
    if (now > end) return "past";
    return "upcoming";
  }

  const deadline = parseDate(data.registrationLastDate);
  if (deadline && now > deadline) return "past";
  return "upcoming";
}

function isRegistrationOpen(data: DocumentData, phase: EventPhase, now: Date): boolean {
  if (phase === "past" || data.isClosed) return false;
  const deadline = parseDate(data.registrationLastDate);
  return !(deadline && now > deadline);
}

function toSummary(data: DocumentData): string {
  const text: string = data.tagline || data.description || "";
  const plain = text.replace(/[#*_>`[\]()]/g, "").replace(/\s+/g, " ").trim();
  return plain.length > SUMMARY_LENGTH ? `${plain.slice(0, SUMMARY_LENGTH).trimEnd()}…` : plain;
}

/** Maps a Firestore `events` document into a {@link PublicEvent}. */
export function toPublicEvent(id: string, data: DocumentData, now: Date = new Date()): PublicEvent {
  const phase = derivePhase(data, now);
  const attendees: unknown[] = Array.isArray(data.attendees)
    ? data.attendees
    : Array.isArray(data.rsvps)
      ? data.rsvps
      : [];
  const attendeePhotos = attendees
    .map((a) => (a && typeof a === "object" && "photoURL" in a ? String((a as { photoURL: unknown }).photoURL || "") : ""))
    .filter(Boolean)
    .slice(0, 5);

  return {
    id,
    slug: data.slug || id,
    title: data.title || "Untitled event",
    summary: toSummary(data),
    category: String(data.category || data.type || "Community"),
    date: data.date,
    endDate: data.endDate,
    registrationLastDate: data.registrationLastDate,
    location: data.location,
    posterUrl: data.posterUrl,
    attendeeCount: typeof data.registrationCount === "number" ? data.registrationCount : attendees.length,
    attendeePhotos,
    isOpenToAll: data.participationScope === "open" || data.isOpenToAll === true,
    phase,
    registrationOpen: isRegistrationOpen(data, phase, now),
  };
}

/** Timestamp of the event date for sorting; undated events sort last. */
export function eventTime(event: PublicEvent): number {
  return parseDate(event.date)?.getTime() ?? 0;
}

/** Fetches every visible (non-hidden, non-draft) event, latest event date first. */
export async function fetchPublicEvents(): Promise<PublicEvent[]> {
  const snapshot = await getDocs(query(collection(db, "events"), orderBy("createdAt", "desc")));
  const now = new Date();
  return snapshot.docs
    .filter((d) => {
      const data = d.data();
      return !data.isHidden && data.status !== "draft" && data.status !== "archived";
    })
    .map((d) => toPublicEvent(d.id, d.data(), now))
    .sort((a, b) => eventTime(b) - eventTime(a));
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function shortDate(d: Date): string {
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}`;
}

/** "14 DEC - 15 DEC" style range used on cards. */
export function formatDateRange(start?: string, end?: string): string {
  const s = parseDate(start);
  if (!s) return "DATE TBA";
  const e = parseDate(end) ?? s;
  return `${shortDate(s)} - ${shortDate(e)}`;
}

/** Pastel tag variant for an event category. */
export function categoryTagVariant(category: string): "tag-yellow" | "tag-blue" | "tag-red" | "tag-green" | "tag-lilac" {
  const c = category.toLowerCase();
  if (c.includes("hack") || c.includes("compet")) return "tag-red";
  if (c.includes("talk") || c.includes("seminar") || c.includes("session")) return "tag-blue";
  if (c.includes("community") || c.includes("meetup")) return "tag-green";
  if (c.includes("jam")) return "tag-lilac";
  return "tag-yellow";
}

/** Buckets free-form categories into the four public filters. */
export function categoryBucket(category: string): "Workshop" | "Talk" | "Hackathon" | "Community" {
  const variant = categoryTagVariant(category);
  if (variant === "tag-red") return "Hackathon";
  if (variant === "tag-blue") return "Talk";
  if (variant === "tag-green") return "Community";
  return "Workshop";
}
