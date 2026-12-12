import { PREVIOUS_GDSC_GALLERY } from "@/lib/data/GalleryData";

export interface GalleryMemory {
  id: string;
  src: string;
  caption: string;
  category: string;
}

export const ALL_CATEGORY = "All";
const DEFAULT_CATEGORY = "Community";

/**
 * Local chapter photos in public/assets/gallery (captions from gallery-manifest.json).
 * Used when neither Firestore nor PREVIOUS_GDSC_GALLERY provide items.
 */
const LOCAL_GALLERY: GalleryMemory[] = [
  { id: "gallery-side-01", src: "/assets/gallery/gallery-side-01.jpg", caption: "Interactive hands-on tech workshop", category: "Workshops" },
  { id: "gallery-portrait-01", src: "/assets/gallery/gallery-portrait-01.jpg", caption: "GDSC AJCE team portrait session", category: "Community" },
  { id: "gallery-side-02", src: "/assets/gallery/gallery-side-02.jpg", caption: "Collaborative coding & hackathon sprint", category: "Hackathons" },
  { id: "gallery-top-01", src: "/assets/gallery/gallery-top-01.jpg", caption: "Auditorium keynote & orientation session", category: "Talks" },
  { id: "gallery-portrait-02", src: "/assets/gallery/gallery-portrait-02.jpg", caption: "Community member networking", category: "Community" },
  { id: "gallery-top-03", src: "/assets/gallery/gallery-top-03.jpg", caption: "Tech talk & speaker presentation", category: "Talks" },
  { id: "gallery-side-03", src: "/assets/gallery/gallery-side-03.jpg", caption: "Audience & attendees at a campus event", category: "Community" },
  { id: "gallery-top-02", src: "/assets/gallery/gallery-top-02.jpg", caption: "GDSC AJCE chapter gathering & showcase", category: "Community" },
];

export const FALLBACK_MEMORIES: GalleryMemory[] =
  PREVIOUS_GDSC_GALLERY.length > 0
    ? PREVIOUS_GDSC_GALLERY.map((item) => ({
        id: item.id,
        src: item.src,
        caption: item.caption,
        category: item.category || DEFAULT_CATEGORY,
      }))
    : LOCAL_GALLERY;

/** Map a raw Firestore gallery document into a GalleryMemory (null when it has no image). */
export function toGalleryMemory(id: string, data: Record<string, unknown>): GalleryMemory | null {
  const src = String(data.url || data.src || "");
  if (!src) return null;
  return {
    id,
    src,
    caption: String(data.caption || "GDG AJCE event memory"),
    category: String(data.category || DEFAULT_CATEGORY),
  };
}

/** Unique categories in first-seen order, prefixed with "All". */
export function deriveCategories(items: GalleryMemory[]): string[] {
  const seen = new Set<string>();
  items.forEach((item) => seen.add(item.category));
  return [ALL_CATEGORY, ...seen];
}

/** Items whose category or caption mentions the keyword (e.g. "workshop"). */
export function matchCollection(items: GalleryMemory[], keyword: string): GalleryMemory[] {
  const needle = keyword.toLowerCase();
  return items.filter((item) => `${item.category} ${item.caption}`.toLowerCase().includes(needle));
}
