import type { DocumentData } from "firebase/firestore";
import type { FormField } from "@/components/CustomFormBuilder";
import type { EventAgendaItem, EventCoordinator, EventSpeaker } from "@/lib/types";
import { derivePhase, type EventPhase } from "@/lib/site/events";

/** Registration wizard step ids (built dynamically per event). */
export type RegistrationStep = "team_name" | "team_members" | "custom_form" | "payment" | "review";

export interface ProgramTeamConfig {
    enabled?: boolean;
    minMembers?: number;
    // Member field definitions are rendered by MemberFieldsForm (loosely typed there).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    memberFields?: any[];
}

export interface ProgramFeatureFlags {
    rules?: boolean;
    prizepool?: boolean;
}

export interface ProgramMedia {
    url: string;
    caption?: string;
}

/** Shape of the event detail data the page works with (same fields as before + display-only extras). */
export interface ProgramData {
    category?: string;
    title: string;
    tagline?: string;
    content?: string;
    date?: string;
    endDate?: string;
    time?: string;
    regDate?: string;
    posterUrl?: string;
    location: string;
    isEvent: boolean;
    type: string;
    isPaid: boolean;
    paymentAmount: number;
    upiId: string;
    paymentNote: string;
    rules?: string;
    prizepool?: string;
    sponsors?: unknown;
    collaborators?: unknown;
    featureFlags?: ProgramFeatureFlags;
    customFields: FormField[];
    participationType: string;
    teamConfig: ProgramTeamConfig | null;
    postRegistrationLink: string;
    postRegistrationMessage: string;
    externalRegistrationUrl: string;
    isHidden: boolean;
    coordinators: EventCoordinator[];
    brochureUrl: string;
    // Display-only extras (rendered only when present on the document).
    phase: EventPhase;
    organizer: string;
    speakers: EventSpeaker[];
    agenda: EventAgendaItem[];
    media: ProgramMedia[];
    recordingUrl: string;
}

function toMediaList(value: unknown): ProgramMedia[] {
    if (!Array.isArray(value)) return [];
    return value
        .map((item): ProgramMedia | null => {
            if (typeof item === "string") return item ? { url: item } : null;
            if (item && typeof item === "object") {
                const o = item as Record<string, unknown>;
                const url = o.url || o.src || o.imageUrl;
                if (typeof url === "string" && url) {
                    return { url, caption: typeof o.caption === "string" ? o.caption : undefined };
                }
            }
            return null;
        })
        .filter((m): m is ProgramMedia => m !== null);
}

function firstString(...values: unknown[]): string {
    for (const v of values) if (typeof v === "string" && v) return v;
    return "";
}

/** Maps a Firestore `events` doc into {@link ProgramData}. Mirrors the original inline mapping. */
export function mapProgramDoc(ed: DocumentData): ProgramData {
    const whatsapp = ed.whatsappUrl || ed.whatsappLink || ed.whatsappGroup;
    return {
        category: ed.category,
        title: ed.title,
        tagline: ed.tagline,
        content: ed.description,
        date: ed.date,
        endDate: ed.endDate,
        time: ed.time,
        regDate: ed.registrationLastDate,
        posterUrl: ed.posterUrl,
        location: ed.location || "Google Meet / Hybrid",
        isEvent: true,
        type: "Technical Session",
        isPaid: ed.isPaid || false,
        paymentAmount: ed.paymentAmount || 0,
        upiId: ed.upiId || "",
        paymentNote: ed.paymentNote || "",
        rules: ed.rules,
        prizepool: ed.prizepool,
        sponsors: ed.sponsors,
        collaborators: ed.collaborators,
        featureFlags: ed.featureFlags,
        customFields: ed.customFields || [],
        participationType: ed.participationType || "solo",
        teamConfig: ed.teamConfig || null,
        postRegistrationLink: ed.postRegistrationLink || whatsapp || "",
        postRegistrationMessage: ed.postRegistrationMessage || (whatsapp ? "Join Event WhatsApp Group" : ""),
        externalRegistrationUrl: ed.externalRegistrationUrl || "",
        isHidden: ed.isHidden || false,
        coordinators: ed.coordinators || [],
        brochureUrl: ed.brochureUrl || "",
        phase: derivePhase(ed),
        organizer: firstString(ed.organizer, ed.hostedBy) || "GDG on Campus AJCE",
        speakers: Array.isArray(ed.speakers) ? ed.speakers.filter((s: EventSpeaker) => s && s.name) : [],
        agenda: Array.isArray(ed.agenda) ? ed.agenda.filter((a: EventAgendaItem) => a && a.title) : [],
        media: toMediaList(ed.gallery ?? ed.photos ?? ed.galleryUrls ?? ed.mediaUrls),
        recordingUrl: firstString(ed.recordingUrl, ed.recordingLink, ed.youtubeUrl),
    };
}

/** Same closed rule as before: past the registration deadline or past the event start. */
export function isProgramRegistrationClosed(data: ProgramData | null): boolean {
    if (!data?.isEvent) return false;
    const now = new Date();
    if (data.regDate) {
        const regDeadline = new Date(data.regDate);
        if (!isNaN(regDeadline.getTime()) && now > regDeadline) return true;
    }
    if (data.date) {
        const eventDate = new Date(data.date);
        if (!isNaN(eventDate.getTime()) && now > eventDate) return true;
    }
    return false;
}
