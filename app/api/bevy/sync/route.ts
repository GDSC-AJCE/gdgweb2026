import { NextRequest, NextResponse } from "next/server";

const DEFAULT_CHAPTER_ID = "1808";
const DEFAULT_CHAPTER_SLUG = "gdg-on-campus-amal-jyothi-college-of-engineering-kanjirappally-india";
const BEVY_BASE = "https://gdg.community.dev/api";

function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/[<>]/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function extractSlug(ev: Record<string, any>): string {
  const rel = typeof ev.relative_url === "string" ? ev.relative_url : "";
  const fromRel = rel.split("/").filter(Boolean).pop();
  if (fromRel) return slugify(fromRel);
  if (ev.title) return `${slugify(String(ev.title))}-${ev.id}`;
  return `bevy-event-${ev.id}`;
}

function parseDateAndTime(isoOrNaive?: string | null): { date: string; time: string } {
  if (!isoOrNaive) return { date: "", time: "" };
  const str = String(isoOrNaive);
  const datePart = str.slice(0, 10);
  const timeMatch = /T(\d{2}:\d{2})/.exec(str);
  return {
    date: /^\d{4}-\d{2}-\d{2}$/.test(datePart) ? datePart : "",
    time: timeMatch ? timeMatch[1] : "",
  };
}

function mapEventType(audienceType?: string | null, title?: string | null): string {
  const combined = `${audienceType || ""} ${title || ""}`.toLowerCase();
  if (combined.includes("hackathon")) return "hackathon";
  if (combined.includes("study jam")) return "study-jam";
  if (combined.includes("workshop") || combined.includes("hands-on")) return "workshop";
  if (combined.includes("meetup")) return "meetup";
  return "seminar";
}

function extractPosterUrl(ev: Record<string, any>): string {
  const pic = ev.picture;
  const pictureUrl =
    typeof pic === "string"
      ? pic
      : pic?.url || pic?.thumbnail_url || "";
  const banner = ev.banner;
  const bannerUrl =
    typeof banner === "string"
      ? banner
      : banner?.url || banner?.thumbnail_url || "";

  return String(
    pictureUrl ||
      (typeof ev.thumbnail_url === "string" ? ev.thumbnail_url : "") ||
      bannerUrl ||
      (typeof ev.cropped_banner_url === "string" ? ev.cropped_banner_url : "") ||
      ""
  ).trim();
}

function mapSpeakers(ev: Record<string, any>) {
  if (Array.isArray(ev.speakers) && ev.speakers.length > 0) {
    return ev.speakers
      .map((sp: Record<string, any>) => {
        const name =
          [sp.first_name, sp.last_name].filter(Boolean).join(" ").trim() ||
          String(sp.name || "").trim();
        if (!name) return null;

        const avatarUrl =
          typeof sp.picture === "string"
            ? sp.picture
            : sp.picture?.thumbnail_url || sp.picture?.url || "";
        const role = typeof sp.title === "string" ? sp.title.trim() : "";
        const company = typeof sp.company === "string" ? sp.company.trim() : "";
        const bio = typeof sp.bio === "string" ? stripHtml(sp.bio) : "";
        const linkedin =
          typeof sp.personal_linkedin_page === "string"
            ? sp.personal_linkedin_page.trim()
            : "";
        const twitter =
          typeof sp.personal_twitter === "string"
            ? sp.personal_twitter.trim()
            : "";

        return {
          name,
          ...(role ? { role } : {}),
          ...(company ? { company } : {}),
          ...(avatarUrl ? { avatarUrl } : {}),
          ...(bio ? { bio } : {}),
          ...(linkedin ? { linkedin } : {}),
          ...(twitter ? { twitter } : {}),
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }

  if (ev.speaker) {
    return [
      {
        name: String(ev.speaker),
        ...(ev.company ? { company: String(ev.company) } : {}),
      },
    ];
  }

  return [];
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  if (items.length === 0) return [];
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await fn(items[current]);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker()
  );
  await Promise.all(workers);
  return results;
}

async function fetchBevyJson<T = any>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BEVY_BASE}${path}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "GDG-AJCE-Sync/1.0",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const chapterId = searchParams.get("chapterId")?.trim() || process.env.GDG_BEVY_CHAPTER_ID || DEFAULT_CHAPTER_ID;
  const chapterSlug = searchParams.get("chapterSlug")?.trim() || process.env.GDG_BEVY_CHAPTER_SLUG || DEFAULT_CHAPTER_SLUG;

  const [chapterRaw, eventsRaw, sponsorsRaw, discussionsRaw] = await Promise.all([
    fetchBevyJson<Record<string, any>>(`/chapter/${encodeURIComponent(chapterId)}/`),
    fetchBevyJson<{ results?: Record<string, any>[] }>(
      `/event/?chapter=${encodeURIComponent(chapterId)}&order_by=-start_date&page=1&page_size=50&include_cohosted_events=true&is_test=false`
    ),
    fetchBevyJson<{ results?: Record<string, any>[] }>(
      `/sponsor/?chapter=${encodeURIComponent(chapterId)}&global=false&page_size=100&sponsor_type=sponsor`
    ),
    fetchBevyJson<{ results?: Record<string, any>[] }>(
      `/forum/discussion/for/chapter_slug/${encodeURIComponent(chapterSlug)}/?page_size=10`
    ),
  ]);

  if (!chapterRaw && !eventsRaw) {
    return NextResponse.json(
      { error: "Could not reach gdg.community.dev public API." },
      { status: 502 }
    );
  }

  const chapter = chapterRaw
    ? {
        id: chapterRaw.id ?? Number(chapterId),
        name: chapterRaw.name || "",
        slug: chapterRaw.urlname || chapterSlug,
        url: chapterRaw.url || `https://gdg.community.dev/${chapterSlug}/`,
        city: chapterRaw.city || "",
        country: chapterRaw.country_name || chapterRaw.country || "",
        location: chapterRaw.chapter_location || "",
        description: stripHtml(chapterRaw.description),
        bannerUrl: chapterRaw.cropped_banner_url || chapterRaw.chapter_photos?.[0]?.picture?.url || "",
        socials: {
          facebook: chapterRaw.facebook_page || "",
          instagram: chapterRaw.instagram_handle || "",
          flickr: chapterRaw.flickr_page || "",
        },
        topics: Array.isArray(chapterRaw.topics) ? chapterRaw.topics : [],
      }
    : null;

  const now = Date.now();
  const listResults = eventsRaw?.results || [];
  // The list endpoint omits picture/banner/description/speakers/attendees, so hydrate each event from /event/:id/.
  const detailedEvents = await mapWithConcurrency(listResults, 8, async (ev) => {
    if (!ev?.id) return ev;
    const detail = await fetchBevyJson<Record<string, any>>(
      `/event/${encodeURIComponent(String(ev.id))}/`
    );
    return detail ? { ...ev, ...detail } : ev;
  });

  const events = detailedEvents.map((ev) => {
    const { date, time } = parseDateAndTime(ev.start_date_naive || ev.start_date_iso || ev.start_date);
    const endMs = ev.end_date_iso ? Date.parse(ev.end_date_iso) : 0;
    const startMs = ev.start_date_iso ? Date.parse(ev.start_date_iso) : 0;
    const completed = Boolean(ev.completed) || (endMs > 0 && endMs < now);
    const isOngoing = !completed && startMs > 0 && startMs <= now && (endMs === 0 || endMs >= now);
    const plainDesc = stripHtml(ev.description);
    const shortDesc = stripHtml(ev.description_short);
    const posterUrl = extractPosterUrl(ev);
    const fullUrl =
      ev.url ||
      (ev.relative_url ? `https://gdg.community.dev${ev.relative_url}` : "");
    const attendeeCount =
      ev.total_attendees ??
      ev.rsvp_count ??
      ev.attendees_count ??
      ev.total_rsvps_sold ??
      ev.total_tickets_sold ??
      0;

    return {
      bevyId: ev.id,
      slug: extractSlug(ev),
      title: ev.title || "GDG AJCE Event",
      type: mapEventType(ev.audience_type, ev.title),
      category: ev.audience_type || "Community Event",
      date,
      time,
      location:
        [ev.venue_name, ev.venue_address].filter(Boolean).join(", ") ||
        ev.chapter_location ||
        [ev.city, ev.country].filter(Boolean).join(", ") ||
        (ev.audience_type === "VIRTUAL" ? "Online / Virtual" : "Amal Jyothi College of Engineering"),
      description: plainDesc || shortDesc || ev.title || "",
      tagline: shortDesc || plainDesc.split("\n")[0]?.slice(0, 140) || "",
      posterUrl,
      externalRegistrationUrl: fullUrl,
      speakers: mapSpeakers(ev),
      tags: Array.isArray(ev.tags) ? ev.tags.map(String).filter(Boolean) : [],
      isOngoing,
      isClosed: completed,
      status: "published" as const,
      bevyUrl: fullUrl,
      bevyTicketCount: ev.total_tickets ?? attendeeCount,
      bevyRsvpCount: attendeeCount,
      source: "gdg.community.dev",
    };
  });

  const sponsors = (sponsorsRaw?.results || []).map((sp) => ({
    id: sp.id,
    name: sp.name || "",
    url: sp.url || "",
    logoUrl: sp.logo?.url || sp.logo_url || "",
    sponsorType: sp.sponsor_type || "sponsor",
  }));

  const discussions = (discussionsRaw?.results || []).map((d) => ({
    id: d.id,
    title: d.title || "",
    url: d.url || "",
    createdAt: d.created || d.created_date || "",
  }));

  return NextResponse.json(
    {
      chapter,
      events,
      sponsors,
      discussions,
      fetchedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
