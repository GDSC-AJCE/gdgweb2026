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
import { Badge } from "@/components/ui/Badge";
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
  Expand,
} from "lucide-react";

const CATEGORY_COLORS: Record<GalleryItem["category"], string> = {
  Workshops: "bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20",
  Hackathons: "bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20",
  Keynotes: "bg-[#F59E0B]/15 text-[#B45309] border-[#F59E0B]/30",
  Community: "bg-[#10B981]/10 text-[#059669] border-[#10B981]/20",
};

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
            // Merge Firestore photos with curated chapter archive (deduped by src)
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
          {/* Header & Controls */}
          {isSectionEnabled("gallery", "header") && (
            <div className="mb-12 space-y-8">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <h1 className="text-4xl sm:text-6xl font-bold text-[#0f172a] tracking-[-0.04em] leading-[1.05]">
                  Chapter Memories
                </h1>
                <p className="text-base sm:text-lg text-[#64748b] leading-relaxed">
                  Highlights from our campus conferences, hands-on workshops, hackathon sprints, and Google developer community sessions.
                </p>
              </div>

              {/* Filter & Search Bento Bar */}
              <div className="bg-white border border-slate-200 rounded-[24px] p-3 sm:p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                            ? "bg-[#2563EB] hover:bg-[#1d4ed8] text-white"
                            : "text-[#64748b] hover:text-[#0f172a] hover:bg-slate-100"
                        }`}
                      >
                        {category}
                      </Button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative flex-1 md:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setSelectedIndex(null);
                      }}
                      placeholder="Search photos..."
                      className="pl-9 h-9 rounded-full border-slate-200 bg-[#f8fafc] focus:bg-white text-xs"
                    />
                  </div>
                  <Badge variant="outline" className="font-mono text-[11px] shrink-0 hidden sm:inline-flex">
                    {filteredImages.length} {filteredImages.length === 1 ? "photo" : "photos"}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* Masonry Bento Grid */}
          {isSectionEnabled("gallery", "masonryGrid") && (
            <>
              {filteredImages.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-[28px] p-12 text-center max-w-md mx-auto space-y-3 shadow-2xs">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                    <Images className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[#0f172a]">No matching photos</h2>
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
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                  {filteredImages.map((image, i) => (
                    <div
                      key={image.id || `${image.src}-${i}`}
                      onClick={() => setSelectedIndex(i)}
                      className="break-inside-avoid group rounded-[28px] overflow-hidden cursor-pointer bg-white border border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-md transition-[box-shadow,border-color,transform] duration-200 transform-gpu hover:-translate-y-0.5"
                    >
                      <div className="relative overflow-hidden bg-slate-100">
                        <img
                          src={image.src}
                          alt={image.caption}
                          className="w-full h-auto object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                          loading="lazy"
                        />
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="w-8 h-8 rounded-full bg-white/95 border border-slate-200 text-[#0f172a] flex items-center justify-center shadow-xs">
                            <Expand className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                      <div className="p-4 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
                        <p className="text-xs sm:text-sm font-semibold text-[#0f172a] line-clamp-1">
                          {image.caption}
                        </p>
                        <Badge
                          variant="outline"
                          className={`text-[10px] shrink-0 ${CATEGORY_COLORS[image.category]}`}
                        >
                          {image.category}
                        </Badge>
                      </div>
                    </div>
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
            <DialogContent className="max-w-4xl w-[95vw] p-0 overflow-hidden bg-white border border-slate-200 rounded-[28px]">
              {selectedImage && (
                <div>
                  <div className="relative bg-[#0f172a] flex items-center justify-center max-h-[70vh] overflow-hidden">
                    <img
                      src={selectedImage.src}
                      alt={selectedImage.caption}
                      className="w-full max-h-[70vh] object-contain"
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
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${CATEGORY_COLORS[selectedImage.category]}`}
                        >
                          {selectedImage.category}
                        </Badge>
                        {selectedIndex !== null && (
                          <span className="text-[11px] font-mono text-[#64748b]">
                            {selectedIndex + 1} / {filteredImages.length}
                          </span>
                        )}
                      </div>
                      <DialogTitle className="text-base sm:text-lg font-bold text-[#0f172a]">
                        {selectedImage.caption}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-[#64748b]">
                        Google Developer Groups on Campus • Amal Jyothi College of Engineering
                      </DialogDescription>
                    </DialogHeader>

                    <Button
                      type="button"
                      onClick={() => handleDownload(selectedImage.src, `${selectedImage.id}.jpg`)}
                      className="rounded-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white px-5 h-10 text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <Download className="w-4 h-4 mr-1.5" />
                      <span>Download Photo</span>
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
