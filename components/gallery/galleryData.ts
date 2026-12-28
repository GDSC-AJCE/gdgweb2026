export interface GalleryMemory {
  id: string;
  src: string;
  caption: string;
  category: string;
  albumId?: string;
  storagePath?: string;
  createdAt?: number;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  description?: string;
  coverUrl?: string;
  order: number;
  hidden: boolean;
}

export const ALL_CATEGORY = "All";
const DEFAULT_CATEGORY = "Community";

/** Convert an album title into a URL-friendly slug. */
export function slugifyAlbumTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Map a raw Firestore gallery document into a GalleryMemory (null when it has no image). */
export function toGalleryMemory(id: string, data: Record<string, unknown>): GalleryMemory | null {
  const src = String(data.url || data.src || "").trim();
  if (!src) return null;

  const albumId = typeof data.albumId === "string" && data.albumId.trim() ? data.albumId.trim() : undefined;
  const storagePath =
    typeof data.storagePath === "string" && data.storagePath.trim() ? data.storagePath.trim() : undefined;

  let createdAt: number | undefined;
  const rawCreatedAt = data.createdAt as { toMillis?: () => number } | number | undefined;
  if (typeof rawCreatedAt === "number") {
    if (Number.isFinite(rawCreatedAt)) createdAt = rawCreatedAt;
  } else if (rawCreatedAt && typeof rawCreatedAt.toMillis === "function") {
    createdAt = rawCreatedAt.toMillis();
  }

  return {
    id,
    src,
    caption: String(data.caption || "GDG AJCE event memory"),
    category: String(data.category || DEFAULT_CATEGORY),
    albumId,
    storagePath,
    createdAt,
  };
}

/** Map a raw Firestore galleryAlbums document into a GalleryAlbum (null when it has no title). */
export function toGalleryAlbum(id: string, data: Record<string, unknown>): GalleryAlbum | null {
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) return null;

  const rawSlug = typeof data.slug === "string" ? data.slug.trim() : "";
  const description =
    typeof data.description === "string" && data.description.trim() ? data.description.trim() : undefined;
  const coverUrl = typeof data.coverUrl === "string" && data.coverUrl.trim() ? data.coverUrl.trim() : undefined;
  const order = typeof data.order === "number" && Number.isFinite(data.order) ? data.order : 0;

  return {
    id,
    title,
    slug: rawSlug || slugifyAlbumTitle(title) || id,
    description,
    coverUrl,
    order,
    hidden: Boolean(data.hidden),
  };
}

/** Unique categories in first-seen order, prefixed with "All". */
export function deriveCategories(items: GalleryMemory[]): string[] {
  const seen = new Set<string>();
  items.forEach((item) => seen.add(item.category));
  return [ALL_CATEGORY, ...seen];
}
