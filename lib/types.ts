import type { Timestamp } from "firebase/firestore";

/**
 * Flexible timestamp representation supporting Firestore `Timestamp`,
 * JavaScript `Date`, ISO strings, or epoch milliseconds.
 */
export type FirestoreTimestamp = Timestamp | Date | string | number;

/**
 * Publication/lifecycle status shared across Firestore content collections.
 */
export type ContentStatus = "draft" | "published" | "archived" | "closed" | "active";

/**
 * Speaker entry attached to an event.
 */
export interface EventSpeaker {
  name: string;
  role?: string;
  company?: string;
  avatarUrl?: string;
  bio?: string;
  linkedin?: string;
  twitter?: string;
}

/**
 * Single schedule item in an event agenda.
 */
export interface EventAgendaItem {
  time: string;
  title: string;
  description?: string;
  speaker?: string;
}

/**
 * Student or faculty coordinator assigned to an event.
 */
export interface EventCoordinator {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  uid?: string;
}

/**
 * Dynamic registration form field configured per event.
 */
export interface EventCustomField {
  id: string;
  label: string;
  type: "text" | "textarea" | "select" | "checkbox" | "number" | "url" | "email";
  required?: boolean;
  placeholder?: string;
  options?: string[];
}

/**
 * Team participation configuration for hackathons or group events.
 */
export interface EventTeamConfig {
  enabled: boolean;
  minSize?: number;
  maxSize?: number;
  allowSolo?: boolean;
}

/**
 * Standardized contract for Firestore `events` documents.
 */
export interface Event {
  id: string;
  slug: string;
  title: string;
  type?: "workshop" | "hackathon" | "seminar" | "study-jam" | "meetup" | "competition" | string;
  category?: string;
  date: string;
  time?: string;
  registrationLastDate?: string;
  location: string;
  description: string;
  tagline?: string;
  posterUrl?: string;
  speakers?: EventSpeaker[];
  agenda?: EventAgendaItem[];
  coordinators?: EventCoordinator[];
  isOngoing?: boolean;
  isClosed?: boolean;
  isHidden?: boolean;
  postRegistrationLink?: string;
  whatsappUrl?: string;
  whatsappLink?: string;
  externalRegistrationUrl?: string;
  tags?: string[];
  rules?: string;
  prizepool?: string;
  isPaid?: boolean;
  paymentAmount?: number;
  upiId?: string;
  participationType?: "individual" | "team" | string;
  customFields?: EventCustomField[];
  teamConfig?: EventTeamConfig;
  attendees?: string[];
  rsvps?: string[];
  status?: ContentStatus | string;
  createdAt?: FirestoreTimestamp;
  updatedAt?: FirestoreTimestamp;
  createdBy?: string;
}

/**
 * Social links for a chapter team member.
 */
export interface TeamMemberSocials {
  linkedin?: string;
  github?: string;
  twitter?: string;
  instagram?: string;
  portfolio?: string;
  email?: string;
}

/**
 * Standardized contract for Firestore `coreProfiles` / team member documents.
 */
export interface TeamMember {
  id: string;
  username: string;
  displayName: string;
  name?: string;
  role: string;
  track?: string;
  team?: string;
  bio?: string;
  photoUrl?: string | null;
  image?: string | null;
  batchYears?: string;
  dept?: string;
  year?: string;
  skills?: string[];
  socials?: TeamMemberSocials;
  linkedin?: string;
  github?: string;
  email?: string;
  sortOrder?: number;
  status?: ContentStatus | string;
  createdAt?: FirestoreTimestamp;
  updatedAt?: FirestoreTimestamp;
}

/**
 * Individual photo entry inside a gallery album or standalone `gallery` document.
 */
export interface GalleryPhoto {
  id?: string;
  url: string;
  src?: string;
  caption?: string;
  category?: string;
  originalName?: string;
  width?: number;
  height?: number;
}

/**
 * Standardized contract for Firestore `gallery` album/memory documents.
 */
export interface GalleryAlbum {
  id: string;
  title: string;
  slug?: string;
  description?: string;
  coverUrl?: string;
  url?: string;
  src?: string;
  caption?: string;
  category?: string;
  eventId?: string;
  eventSlug?: string;
  date?: string;
  photos?: GalleryPhoto[];
  status?: ContentStatus | string;
  createdAt?: FirestoreTimestamp;
  updatedAt?: FirestoreTimestamp;
}

/**
 * Standardized contract for Firestore `leaderboard` documents.
 */
export interface LeaderboardEntry {
  id: string;
  rank?: number;
  name: string;
  email?: string;
  department: string;
  year?: string;
  avatar?: string;
  points: number;
  challengesSolved: number;
  category: "AI & ML" | "Cloud" | "Mobile & Web" | "Open Source" | string;
  season: string;
  badges?: string[];
  streak?: number;
  updatedAt?: FirestoreTimestamp;
}

/**
 * Standardized contract for CMS-backed page sections (`pageSections`).
 */
export interface PageSection {
  id: string;
  page: string;
  key: string;
  title?: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageUrl?: string;
  order?: number;
  visible?: boolean;
  metadata?: Record<string, unknown>;
  updatedAt?: FirestoreTimestamp;
}

/**
 * Standardized contract for Firestore `mail_templates` documents.
 */
export interface MailTemplate {
  id: string;
  name: string;
  subject?: string;
  type: "html" | "mjml" | "text" | string;
  source?: "cloud" | "starter";
  content: string;
  design?: unknown | null;
  hasDesign?: boolean;
  hasStarter?: boolean;
  whatsappLink?: string;
  createdAt?: FirestoreTimestamp;
  updatedAt?: FirestoreTimestamp;
}

/**
 * Team member entry recorded on a group event registration.
 */
export interface RegistrationTeamMember {
  name: string;
  email?: string;
  phone?: string;
  department?: string;
  year?: string;
}

/**
 * Standardized contract for Firestore `events/{eventId}/participants` registrations.
 */
export interface Registration {
  id: string;
  eventId: string;
  eventSlug?: string;
  userId?: string;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  year?: string;
  teamName?: string;
  teamMembers?: RegistrationTeamMember[];
  customResponses?: Record<string, string | boolean | number | string[]>;
  paymentStatus?: "free" | "pending" | "verified" | "rejected";
  paymentProofUrl?: string;
  ticketId?: string;
  checkedIn?: boolean;
  checkedInAt?: FirestoreTimestamp;
  registeredAt?: FirestoreTimestamp;
  status?: "confirmed" | "waitlisted" | "cancelled" | string;
}

/**
 * Standardized contract for Firestore `auditLogs` documents.
 */
export interface AuditLog {
  id?: string;
  action: string;
  details: Record<string, unknown>;
  performedBy: string;
  performedByName?: string;
  targetId?: string;
  targetType?: string;
  timestamp: FirestoreTimestamp;
}
