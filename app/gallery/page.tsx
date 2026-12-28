"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Camera, FolderOpen, Maximize2, X } from "lucide-react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import PageHero, { type HeroPhoto } from "@/components/site/PageHero";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import VisibleSection from "@/components/site/VisibleSection";
import SiteSection from "@/components/site/SiteSection";
import { CardGridSkeleton, SiteEmpty } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import GalleryLightbox from "@/components/gallery/GalleryLightbox";
import {
  ALL_CATEGORY,
  toGalleryAlbum,
  toGalleryMemory,
  type GalleryAlbum,
  type GalleryMemory,
} from "@/components/gallery/galleryData";
import { cn } from "@/lib/utils";

interface LightboxState {
  items: GalleryMemory[];
  index: number | null;
}

interface VisibleAlbum extends GalleryAlbum {
  cover: string;
  photoCount: number;
}

export default function GalleryPage() {
  const [galleryImages, setGalleryImages] = useState<GalleryMemory[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState>({ items: [], index: null });

  // Pause smooth scrolling (Lenis) while the lightbox is open.
  useBodyScrollLock(lightbox.index !== null);

  useEffect(() => {
    let cancelled = false;

    async function loadGallery() {
      try {
        const [{ db }, { collection, getDocs, query, orderBy }] = await Promise.all([
          import("@/lib/firebase"),
          import("firebase/firestore"),
        ]);

        const [photosRes, albumsRes] = await Promise.allSettled([
          getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc"))),
          getDocs(query(collection(db, "galleryAlbums"), orderBy("order", "asc"))),
        ]);

        if (cancelled) return;

        if (photosRes.status === "fulfilled") {
          const items = photosRes.value.docs
            .map((d) => toGalleryMemory(d.id, d.data()))
            .filter((item): item is GalleryMemory => item !== null);
          setGalleryImages(items);
        } else {
          console.warn("Failed to load gallery photos:", photosRes.reason);
        }

        if (albumsRes.status === "fulfilled") {
          const loadedAlbums = albumsRes.value.docs
            .map((d) => toGalleryAlbum(d.id, d.data()))
            .filter((album): album is GalleryAlbum => album !== null);
          setAlbums(loadedAlbums);
        } else {
          console.warn("Failed to load gallery albums:", albumsRes.reason);
        }
      } catch (err) {
        console.warn("Failed to initialize gallery query:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadGallery();
    return () => {
      cancelled = true;
    };
  }, []);

  const albumMap = useMemo(() => {
    const map = new Map<string, GalleryAlbum>();
    for (const album of albums) {
      map.set(album.id, album);
    }
    return map;
  }, [albums]);

  const enrichedImages = useMemo(
    () =>
      galleryImages.map((item) => {
        const album = item.albumId ? albumMap.get(item.albumId) : undefined;
        return album ? { ...item, category: album.title } : item;
      }),
    [galleryImages, albumMap]
  );

  const visibleAlbums: VisibleAlbum[] = useMemo(() => {
    return albums
      .filter((album) => !album.hidden)
      .map((album) => {
        const albumPhotos = enrichedImages.filter((photo) => photo.albumId === album.id);
        if (albumPhotos.length === 0) return null;
        return {
          ...album,
          cover: album.coverUrl || albumPhotos[0].src,
          photoCount: albumPhotos.length,
        };
      })
      .filter((album): album is VisibleAlbum => album !== null);
  }, [albums, enrichedImages]);

  const activeAlbum = useMemo(
    () => (selectedAlbumId ? visibleAlbums.find((a) => a.id === selectedAlbumId) ?? null : null),
    [selectedAlbumId, visibleAlbums]
  );

  const filteredImages = useMemo(
    () =>
      selectedAlbumId === null
        ? enrichedImages
        : enrichedImages.filter((item) => item.albumId === selectedAlbumId),
    [enrichedImages, selectedAlbumId]
  );

  const featuredImage = enrichedImages[0] ?? null;
  const heroPhotos: HeroPhoto[] = enrichedImages.slice(0, 5).map((m) => ({ src: m.src, alt: m.caption }));

  const openLightbox = (items: GalleryMemory[], index: number) => setLightbox({ items, index });

  const handleSelectAlbum = (albumId: string | null) => {
    setSelectedAlbumId(albumId);
    if (albumId !== null) {
      const archiveEl = document.getElementById("archive");
      archiveEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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
                  onClick={() => openLightbox(enrichedImages, 0)}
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
                    <Button variant="blue" size="square" onClick={() => openLightbox(enrichedImages, 0)}>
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
          {visibleAlbums.length > 0 && (
            <SiteSection
              id="albums"
              kicker="Albums"
              title="Browse by event."
              description="Select an album to filter the archive in place."
            >
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {visibleAlbums.map((album) => {
                  const isSelected = selectedAlbumId === album.id;
                  return (
                    <button
                      key={album.id}
                      type="button"
                      onClick={() => handleSelectAlbum(isSelected ? null : album.id)}
                      aria-pressed={isSelected}
                      data-interactive="true"
                      className={cn(
                        "site-card group flex flex-col overflow-hidden text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-g-blue",
                        isSelected && "ring-2 ring-g-blue border-g-blue/40"
                      )}
                    >
                      <span className="relative aspect-[16/10] w-full overflow-hidden bg-site-fill">
                        <Image
                          src={album.cover}
                          alt={album.title}
                          fill
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                      </span>
                      <span className="flex flex-1 flex-col justify-between gap-3 border-t border-site-line bg-white p-5">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="site-title text-[20px] leading-tight text-site-ink">{album.title}</span>
                            <Badge variant={isSelected ? "tag-blue" : "tag-outline"} className="shrink-0">
                              {album.photoCount} {album.photoCount === 1 ? "photo" : "photos"}
                            </Badge>
                          </div>
                          {album.description && (
                            <p className="mt-2 line-clamp-2 text-[14px] leading-6 text-site-body">{album.description}</p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-g-blue">
                          <FolderOpen className="h-3.5 w-3.5" aria-hidden />
                          {isSelected ? "Showing album · click to clear" : "Open album"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </SiteSection>
          )}

          <SiteSection
            id="archive"
            kicker="Archive"
            title={activeAlbum ? activeAlbum.title : "Every album, one grid."}
            description={
              activeAlbum?.description || "Filter by album. Select any photo to open it full size."
            }
          >
            <div role="group" aria-label="Filter photos by album" className="mb-8 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={selectedAlbumId === null ? "blue" : "frame"}
                size="square"
                aria-pressed={selectedAlbumId === null}
                onClick={() => setSelectedAlbumId(null)}
                className="h-10 px-4 text-[14px]"
              >
                {ALL_CATEGORY}
              </Button>
              {visibleAlbums.map((album) => {
                const isSelected = selectedAlbumId === album.id;
                return (
                  <Button
                    key={album.id}
                    type="button"
                    variant={isSelected ? "blue" : "frame"}
                    size="square"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedAlbumId(album.id)}
                    className="h-10 px-4 text-[14px]"
                  >
                    {album.title}
                  </Button>
                );
              })}
              {selectedAlbumId !== null && (
                <Button
                  type="button"
                  variant="frame"
                  size="square"
                  onClick={() => setSelectedAlbumId(null)}
                  className="h-10 px-3 text-[13px] text-site-muted"
                >
                  <X className="h-3.5 w-3.5" /> Clear filter
                </Button>
              )}
            </div>

            {loading ? (
              <CardGridSkeleton count={6} cardClassName="min-h-[220px]" />
            ) : filteredImages.length === 0 ? (
              <SiteEmpty
                title={activeAlbum ? `No photos in ${activeAlbum.title} yet` : "No photos in the archive yet"}
                description="Captured a great moment at a GDG AJCE workshop or hackathon? Send it to our media desk to be featured in the archive."
                action={
                  selectedAlbumId !== null && (
                    <Button variant="frame" size="square" onClick={() => setSelectedAlbumId(null)}>
                      View all photos
                    </Button>
                  )
                }
              />
            ) : (
              <GalleryGrid
                label={`${activeAlbum ? activeAlbum.title : ALL_CATEGORY} photos`}
                items={filteredImages}
                onOpen={(i) => openLightbox(filteredImages, i)}
              />
            )}
          </SiteSection>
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
