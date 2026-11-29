"use client";

import React, { useState, useEffect, useMemo } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import {
  PREVIOUS_GDSC_GALLERY,
  GALLERY_CATEGORIES,
  GalleryCategory,
  GalleryItem,
} from "@/lib/data/GalleryData";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
  Images,
  ArrowUpRight,
} from "lucide-react";

export default function GalleryPage() {
  const { isSectionEnabled } = useSiteVisibility();
  const [galleryImages, setGalleryImages] = useState<GalleryItem[]>(PREVIOUS_GDSC_GALLERY);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, "gallery"), orderBy("createdAt", "desc"))
        );
        if (!snap.empty) {
          const remoteItems: GalleryItem[] = snap.docs
            .map((d) => {
              const data = d.data();
              const rawCat = data.category as GalleryItem["category"] | undefined;
              const category: GalleryItem["category"] =
                rawCat && ["Workshops", "Hackathons", "Keynotes", "Community"].includes(rawCat)
                  ? rawCat
                  : "Community";
              return {
                id: d.id,
                src: data.url || data.src || "",
                caption: data.caption || "GDG AJCE Event Memory",
                category,
              };
            })
            .filter((item) => Boolean(item.src));

          if (remoteItems.length > 0) {
            const seen = new Set(remoteItems.map((r) => r.src));
            const merged = [
              ...remoteItems,
              ...PREVIOUS_GDSC_GALLERY.filter((item) => !seen.has(item.src)),
            ];
            setGalleryImages(merged);
          }
        }
      } catch {
        // Keep curated chapter archive fallback
      }
    };

    fetchGallery();
  }, []);

  const filteredImages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return galleryImages.filter((item) => {
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const matchesSearch =
        !q ||
        item.caption.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [galleryImages, activeCategory, searchQuery]);

  const selectedImage =
    selectedIndex !== null && filteredImages[selectedIndex]
      ? filteredImages[selectedIndex]
      : null;

  const handlePrev = () => {
    if (selectedIndex === null || filteredImages.length === 0) return;
    setSelectedIndex((selectedIndex - 1 + filteredImages.length) % filteredImages.length);
  };

  const handleNext = () => {
    if (selectedIndex === null || filteredImages.length === 0) return;
    setSelectedIndex((selectedIndex + 1) % filteredImages.length);
  };

  const handleDownload = (src: string, filename = "gdg-ajce-memory.jpg") => {
    const link = document.createElement("a");
    link.href = src;
    link.download = filename;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <PageVisibilityGuard pageId="gallery">
      <main className="min-h-screen bg-[#f8fafc] text-[#0f172a] relative overflow-hidden pb-28 select-none">
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 sm:pt-16">
          {/* Editorial Header & Filter Bar */}
          {isSectionEnabled("gallery", "header") && (
            <div className="mb-12 space-y-8">
              <div className="flex items-center justify-between border-t border-slate-200 pt-5 text-[11px] font-mono uppercase tracking-widest text-[#64748b]">
                <span>Archive / Visuals</span>
                <span>{String(filteredImages.length).padStart(2, "0")} Moments</span>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <h1 className="text-4xl sm:text-6xl md:text-[68px] font-bold text-[#0f172a] tracking-[-0.045em] leading-[0.98]">
                  Chapter Memories
                </h1>
                <p className="text-sm sm:text-base text-[#64748b] leading-relaxed max-w-md">
                  Campus conferences, hands-on workshops, hackathon sprints, and Google developer community sessions.
                </p>
              </div>

              {/* Minimal Hairline Filter Row */}
              <div className="border-y border-slate-200 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {GALLERY_CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <Button
                        key={category}
                        type="button"
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        onClick={() => {
                          setActiveCategory(category);
                          setSelectedIndex(null);
                        }}
                        className={`rounded-full px-4 h-8 text-xs font-semibold cursor-pointer ${
                          isActive
                            ? "bg-[#0f172a] hover:bg-slate-800 text-white"
                            : "text-[#64748b] hover:text-[#0f172a] hover:bg-slate-200/50"
                        }`}
                      >
                        {category}
                      </Button>
                    );
                  })}
                </div>

                <div className="relative w-full md:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSelectedIndex(null);
                    }}
                    placeholder="Filter by caption or tag..."
                    className="pl-9 h-9 rounded-full border-slate-200 bg-white text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Editorial Masonry Grid */}
          {isSectionEnabled("gallery", "masonryGrid") && (
            <>
              {filteredImages.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-[24px] p-12 text-center max-w-md mx-auto space-y-3">
                  <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                    <Images className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-[#0f172a]">No matching photos</h2>
                  <p className="text-xs text-[#64748b]">
                    Try switching categories or clearing your search filter.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveCategory("All");
                      setSearchQuery("");
                    }}
                    className="rounded-full mt-2"
                  >
                    Reset Filters
                  </Button>
                </div>
              ) : (
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-7 space-y-8">
                  {filteredImages.map((image, i) => (
                    <figure
                      key={image.id || `${image.src}-${i}`}
                      onClick={() => setSelectedIndex(i)}
                      className="break-inside-avoid group cursor-pointer space-y-2.5 transform-gpu"
                    >
                      <div className="relative overflow-hidden rounded-[20px] border border-slate-200/90 bg-slate-100">
                        <img
                          src={image.src}
                          alt={image.caption}
                          className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-300 ease-out"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/10 transition-colors" />
                        <span className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white text-[#0f172a] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                      <figcaption className="flex items-baseline justify-between gap-3 px-0.5">
                        <span className="text-xs sm:text-sm font-medium text-[#0f172a] line-clamp-1">
                          <span className="font-mono text-[11px] text-[#64748b] mr-2">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          {image.caption}
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748b] shrink-0">
                          {image.category}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </>
          )}

          {/* @/components/ui Dialog Lightbox */}
          <Dialog
            open={selectedIndex !== null}
            onOpenChange={(open) => {
              if (!open) setSelectedIndex(null);
            }}
          >
            <DialogContent className="max-w-4xl w-[95vw] p-0 overflow-hidden bg-white border border-slate-200 rounded-[24px]">
              {selectedImage && (
                <div>
                  <div className="relative bg-[#0f172a] flex items-center justify-center max-h-[72vh] overflow-hidden">
                    <img
                      src={selectedImage.src}
                      alt={selectedImage.caption}
                      className="w-full max-h-[72vh] object-contain"
                    />

                    {filteredImages.length > 1 && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={handlePrev}
                          aria-label="Previous photo"
                          className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 hover:bg-white border-slate-200 text-[#0f172a] shadow-md cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={handleNext}
                          aria-label="Next photo"
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 hover:bg-white border-slate-200 text-[#0f172a] shadow-md cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
                    <DialogHeader className="space-y-1 text-left">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748b]">
                        {selectedImage.category}
                        {selectedIndex !== null ? ` • ${selectedIndex + 1} / ${filteredImages.length}` : ""}
                      </span>
                      <DialogTitle className="text-base sm:text-lg font-bold text-[#0f172a]">
                        {selectedImage.caption}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-[#64748b]">
                        GDG on Campus • Amal Jyothi College of Engineering
                      </DialogDescription>
                    </DialogHeader>

                    <Button
                      type="button"
                      onClick={() => handleDownload(selectedImage.src, `${selectedImage.id}.jpg`)}
                      className="rounded-full bg-[#0f172a] hover:bg-[#2563EB] text-white px-5 h-10 text-xs font-semibold shrink-0 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 mr-1.5" />
                      <span>Download</span>
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </main>
    </PageVisibilityGuard>
  );
}
