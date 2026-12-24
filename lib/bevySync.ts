import { addDoc, collection, doc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface BevySyncSummary {
  created: number;
  updated: number;
  totalEvents: number;
  sponsorsCount: number;
  discussionsCount: number;
  chapterName: string;
}

/**
 * Pulls public chapter info, events, sponsors, and discussions from gdg.community.dev
 * via /api/bevy/sync and upserts them into Firestore without overwriting local custom fields.
 */
export async function syncFromGDGCommunity(createdByUid?: string): Promise<BevySyncSummary> {
  const res = await fetch("/api/bevy/sync", { cache: "no-store" });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error || `Sync failed (${res.status})`);
  }

  const payload = await res.json();
  const events: any[] = Array.isArray(payload.events) ? payload.events : [];
  const sponsors: any[] = Array.isArray(payload.sponsors) ? payload.sponsors : [];
  const discussions: any[] = Array.isArray(payload.discussions) ? payload.discussions : [];
  const chapter = payload.chapter || null;

  // Match existing events by bevyId or slug so re-syncing never duplicates.
  const existingSnap = await getDocs(collection(db, "events"));
  const byBevyId = new Map<number, { id: string; data: Record<string, any> }>();
  const bySlug = new Map<string, { id: string; data: Record<string, any> }>();

  existingSnap.docs.forEach((d) => {
    const data = d.data() as Record<string, any>;
    if (typeof data.bevyId === "number") {
      byBevyId.set(data.bevyId, { id: d.id, data });
    }
    if (typeof data.slug === "string" && data.slug) {
      bySlug.set(data.slug, { id: d.id, data });
    }
  });

  let created = 0;
  let updated = 0;

  for (const ev of events) {
    const match =
      (typeof ev.bevyId === "number" ? byBevyId.get(ev.bevyId) : undefined) ||
      (ev.slug ? bySlug.get(ev.slug) : undefined);

    const baseFields = {
      bevyId: ev.bevyId,
      slug: ev.slug,
      title: ev.title,
      type: ev.type,
      category: ev.category,
      date: ev.date,
      time: ev.time,
      location: ev.location,
      description: ev.description,
      tagline: ev.tagline,
      posterUrl: ev.posterUrl,
      externalRegistrationUrl: ev.externalRegistrationUrl,
      speakers: Array.isArray(ev.speakers) ? ev.speakers : [],
      tags: Array.isArray(ev.tags) ? ev.tags : [],
      isOngoing: ev.isOngoing,
      isClosed: ev.isClosed,
      status: ev.status,
      bevyUrl: ev.bevyUrl,
      bevyTicketCount: ev.bevyTicketCount,
      bevyRsvpCount: ev.bevyRsvpCount,
      source: "gdg.community.dev",
      lastSyncedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (match) {
      // Preserve local-only fields (custom poster, description, tagline, speakers, tags) only when non-empty.
      const existingPoster =
        typeof match.data.posterUrl === "string" ? match.data.posterUrl.trim() : "";
      const existingDesc =
        typeof match.data.description === "string" ? match.data.description.trim() : "";
      const existingTagline =
        typeof match.data.tagline === "string" ? match.data.tagline.trim() : "";
      const existingSpeakers =
        Array.isArray(match.data.speakers) && match.data.speakers.length > 0
          ? match.data.speakers
          : null;
      const existingTags =
        Array.isArray(match.data.tags) && match.data.tags.length > 0
          ? match.data.tags
          : null;

      const patch: Record<string, any> = {
        ...baseFields,
        posterUrl: existingPoster || baseFields.posterUrl,
        description: existingDesc || baseFields.description,
        tagline: existingTagline || baseFields.tagline,
        speakers: existingSpeakers || baseFields.speakers,
        tags: existingTags || baseFields.tags,
      };
      await setDoc(doc(db, "events", match.id), patch, { merge: true });
      updated += 1;
    } else {
      await addDoc(collection(db, "events"), {
        ...baseFields,
        createdAt: serverTimestamp(),
        ...(createdByUid ? { createdBy: createdByUid } : {}),
      });
      created += 1;
    }
  }

  await setDoc(
    doc(db, "settings", "gdgCommunity"),
    {
      chapter,
      sponsors,
      discussions,
      syncedEventCount: events.length,
      lastSyncedAt: serverTimestamp(),
      ...(createdByUid ? { syncedBy: createdByUid } : {}),
    },
    { merge: true }
  );

  return {
    created,
    updated,
    totalEvents: events.length,
    sponsorsCount: sponsors.length,
    discussionsCount: discussions.length,
    chapterName: chapter?.name || "GDG on Campus AJCE",
  };
}
