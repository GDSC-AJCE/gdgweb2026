"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Camera, Maximize2 } from "lucide-react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import PageHero, { type HeroPhoto } from "@/components/site/PageHero";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import VisibleSection from "@/components/site/VisibleSection";
import SiteSection from "@/components/site/SiteSection";
import { SiteEmpty } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import GalleryLightbox from "@/components/gallery/GalleryLightbox";
import {
  ALL_CATEGORY,
  FALLBACK_MEMORIES,
  deriveCategories,
  matchCollection,
  toGalleryMemory,
  type GalleryMemory,
} from "@/components/gallery/galleryData";

const COLLECTION_PREVIEW = 4;
const COLLECTIONS = [
  {
    key: "events-hackathons",
    keywords: ["workshop", "study jam", "hackathon", "sprint", "event"],
    kicker: "Collection",
    title: "Workshops, hackathons & events",
    tag: "tag-green" as const,
  },
];

interface LightboxState {
  items: GalleryMemory[];
  index: number | null;
}

export default function GalleryPage() {
  const [galleryImages, setGalleryImages] = useState<GalleryMemory[]>(FALLBACK_MEMORIES);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORY);
  const [lightbox, setLightbox] = useState<LightboxState>({ items: [], index: null });
  // Pause smooth scrolling (Lenis) while the lightbox is open.
  useBodyScrollLock(lightbox.index !== null);

  useEffect(() => {
    // Query Firestore gallery collection; keep local memories when empty or offline.
    import("@/lib/firebase").then(({ db }) => {
      import("firebase/firestore").then(({ collection, getDocs, query, orderBy }) => {
        getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc")))
          .then((snap) => {
            if (snap.empty) return;
            const items = snap.docs
              .map((d) => toGalleryMemory(d.id, d.data()))
              .filter((item): item is GalleryMemory => item !== null);
            if (items.length > 0) setGalleryImages(items);
          })
          .catch((err) => console.warn("Using local gallery memories:", err));
      });
    });
  }, []);

  const categories = useMemo(() => deriveCategories(galleryImages), [galleryImages]);
  const filteredImages = useMemo(
    () =>
      selectedCategory === ALL_CATEGORY
        ? galleryImages
        : galleryImages.filter((item) => item.category === selectedCategory),
    [galleryImages, selectedCategory]
  );
  const collections = useMemo(
    () =>
      COLLECTIONS.map((c) => {
        const matched = new Map<string, GalleryMemory>();
        for (const kw of c.keywords) {
          for (const item of matchCollection(galleryImages, kw)) {
            matched.set(item.id, item);
          }
        }
        return { ...c, items: Array.from(matched.values()) };
      }).filter((c) => c.items.length > 0),
    [galleryImages]
  );

  const featuredImage = galleryImages[0] ?? null;
  const heroPhotos: HeroPhoto[] = galleryImages.slice(0, 5).map((m) => ({ src: m.src, alt: m.caption }));

  const openLightbox = (items: GalleryMemory[], index: number) => setLightbox({ items, index });

  return (
    <PageVisibilityGuard pageId="gallery">
      <div className="bg-white">
        <VisibleSection page="gallery" id="header">
          <PageHero
            kicker="Gallery"
            title="Moments from the chapter."
            tone="blue"
            description="Highlights from our study jams, late-night code sprints, hackathons and Google codelabs, captured by the campus media crew."
            photos={heroPhotos.length >= 3 ? heroPhotos : undefined}
          >
            <Button asChild variant="blue" size="square">
              <a href="#archive">
                Browse the archive <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild variant="frame" size="square" className="bg-white">
              <Link href="/contact">Submit media</Link>
            </Button>
          </PageHero>
        </VisibleSection>

        <VisibleSection page="gallery" id="featured">
          {featuredImage && (
            <SiteSection id="featured" kicker="Featured moment" title="From the latest event.">
              <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.6fr_1fr]">
                <button
                  type="button"
                  onClick={() => openLightbox(galleryImages, 0)}
                  aria-label={`Open featured photo: ${featuredImage.caption}`}
                  className="site-card group relative aspect-[16/10] overflow-hidden"
                  data-interactive="true"
                >
                  <Image
                    src={featuredImage.src}
                    alt={featuredImage.caption}
                    fill
                    sizes="(min-width: 1024px) 680px, 100vw"
                    className="object-cover"
                    priority
                  />
                </button>
                <article className="site-card flex flex-col justify-between gap-8 p-7 sm:p-9">
                  <div>
                    <Badge variant="tag-yellow">{featuredImage.category}</Badge>
                    <h3 className="site-title mt-5 text-[27px] leading-[1.05] sm:text-[32px]">{featuredImage.caption}</h3>
                    <p className="mt-4 text-[15px] leading-7 text-site-body">
                      Every sprint, study jam and demo day, captured by our campus media crew. Open the photo for the full
                      view, or browse the archive by album below.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="blue" size="square" onClick={() => openLightbox(galleryImages, 0)}>
                      <Maximize2 /> View photo
                    </Button>
                    <Button asChild variant="frame" size="square">
                      <Link href="/contact">
                        <Camera /> Submit media
                      </Link>
                    </Button>
                  </div>
                </article>
              </div>
            </SiteSection>
          )}
        </VisibleSection>

        <VisibleSection page="gallery" id="masonryGrid">
          <SiteSection
            id="archive"
            kicker="Archive"
            title="Every album, one grid."
            description="Filter by album. Select any photo to open it full size."
          >
            <div role="group" aria-label="Filter photos by album" className="mb-8 flex flex-wrap gap-2">
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <Button
                    key={category}
                    type="button"
                    variant={isSelected ? "blue" : "frame"}
                    size="square"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCategory(category)}
                    className="h-10 px-4 text-[14px]"
                  >
                    {category}
                  </Button>
                );
              })}
            </div>

            {filteredImages.length === 0 ? (
              <SiteEmpty
                title={`No ${selectedCategory === ALL_CATEGORY ? "" : `${selectedCategory.toLowerCase()} `}photos yet`}
                description="Captured a great moment at a GDG AJCE workshop or hackathon? Send it to our media desk to be featured in the archive."
                action={
                  selectedCategory !== ALL_CATEGORY && (
                    <Button variant="frame" size="square" onClick={() => setSelectedCategory(ALL_CATEGORY)}>
                      View all albums
                    </Button>
                  )
                }
              />
            ) : (
              <GalleryGrid
                label={`${selectedCategory} photos`}
                items={filteredImages}
                onOpen={(i) => openLightbox(filteredImages, i)}
              />
            )}
          </SiteSection>

          {collections.map((c) => (
            <SiteSection
              key={c.key}
              id={`collection-${c.key}`}
              kicker={c.kicker}
              title={c.title}
              action={<Badge variant={c.tag}>{c.items.length} photos</Badge>}
            >
              <GalleryGrid
                uniform
                label={c.title}
                items={c.items.slice(0, COLLECTION_PREVIEW)}
                onOpen={(i) => openLightbox(c.items, i)}
              />
            </SiteSection>
          ))}
        </VisibleSection>

        <VisibleSection page="gallery" id="submit">
          <SiteSection id="submit-media">
            <div className="site-card flex flex-col gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="flex items-start gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-site-control bg-tag-green" aria-hidden>
                  <Camera className="h-5 w-5 text-site-ink" />
                </span>
                <div>
                  <p className="site-kicker text-site-muted">Community contributions</p>
                  <h2 className="site-title mt-2 text-[26px] leading-tight sm:text-[32px]">
                    Have photos from a GDG AJCE event?
                  </h2>
                  <p className="mt-2 max-w-[520px] text-[15px] leading-6 text-site-body">
                    Share your Google Drive album or event snapshots with the chapter media team.
                  </p>
                </div>
              </div>
              <Button asChild variant="blue" size="square-lg" className="shrink-0">
                <Link href="/contact">
                  Submit media <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </SiteSection>
        </VisibleSection>

        <GalleryLightbox
          items={lightbox.items}
          index={lightbox.index}
          onIndexChange={(index) => setLightbox((prev) => ({ ...prev, index }))}
        />
      </div>
    </PageVisibilityGuard>
  );
}
