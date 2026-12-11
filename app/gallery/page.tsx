"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { XMarkIcon, ArrowDownTrayIcon, PhotoIcon } from "@heroicons/react/24/outline";
import { ArrowRight, Camera, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

import { PREVIOUS_GDSC_GALLERY } from "@/lib/data/GalleryData";

interface GalleryMemory {
    src: string;
    caption: string;
    category?: string;
}

const GALLERY_CATEGORIES = ["All", "Workshops", "Hackathons", "Community"] as const;
type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

const FALLBACK_MEMORIES: GalleryMemory[] = PREVIOUS_GDSC_GALLERY.map(item => ({
    src: item.src,
    caption: item.caption,
    category: item.category || "Community",
}));

export default function GalleryPage() {
    const [galleryImages, setGalleryImages] = useState<GalleryMemory[]>(FALLBACK_MEMORIES);
    const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>("All");
    const [selectedImage, setSelectedImage] = useState<GalleryMemory | null>(null);
    const mainRef = useRef<HTMLElement>(null);
    useBodyScrollLock(!!selectedImage);

    useEffect(() => {
        // Query Firestore gallery collection if populated in user's database
        import("@/lib/firebase").then(({ db }) => {
            import("firebase/firestore").then(({ collection, getDocs, query, orderBy }) => {
                getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc")))
                    .then((snap) => {
                        if (!snap.empty) {
                            const items: GalleryMemory[] = snap.docs.map((d) => ({
                                src: d.data().url || d.data().src,
                                caption: d.data().caption || "GDG AJCE Event Memory",
                                category: d.data().category || "Community",
                            })).filter(item => Boolean(item.src));
                            if (items.length > 0) {
                                setGalleryImages(items);
                            }
                        }
                    })
                    .catch(() => {
                        // Keep default GDG-themed memories
                    });
            });
        });
    }, []);

    useEffect(() => {
        if (!selectedImage) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSelectedImage(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selectedImage]);

    useEffect(() => {
        if (prefersReducedMotion() || !mainRef.current) return;
        const ctx = gsap.context(() => {
            gsap.from(".gallery-header-item", {
                y: 22,
                opacity: 0,
                duration: 0.7,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform",
            });
        }, mainRef);
        return () => ctx.revert();
    }, []);

    const filteredImages = galleryImages.filter((item) => {
        if (selectedCategory === "All") return true;
        const target = selectedCategory.toLowerCase().replace(/s$/, "");
        const raw = `${item.category || ""} ${item.caption || ""}`.toLowerCase();
        return raw.includes(target);
    });

    const featuredImage = filteredImages[0] || galleryImages[0] || null;

    useEffect(() => {
        if (prefersReducedMotion() || !mainRef.current) return;
        const ctx = gsap.context(() => {
            const tiles = gsap.utils.toArray<HTMLElement>(".gallery-tile");
            if (tiles.length > 0) {
                gsap.from(tiles, {
                    y: 26,
                    opacity: 0,
                    duration: 0.6,
                    stagger: 0.05,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: ".gallery-masonry",
                        start: "top 88%",
                        once: true,
                    },
                });
            }
            ScrollTrigger.refresh();
        }, mainRef);
        return () => ctx.revert();
    }, [filteredImages.length]);

    const handleDownload = (e: React.MouseEvent, src: string) => {
        e.stopPropagation();
        const link = document.createElement('a');
        link.href = src;
        link.download = 'gdg-ajce-memory.jpg';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <main ref={mainRef} className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] relative overflow-hidden pb-32 select-none">
            <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 sm:pt-24">
                {/* Header */}
                <div className="text-center mb-12 space-y-5">
                    <div className="gallery-header-item inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-xs font-mono font-medium text-[#010203] shadow-xs">
                        <PhotoIcon className="w-3.5 h-3.5 text-[#0078FE]" />
                        <span>VISUAL ARCHIVE</span>
                    </div>
                    <h1 className="gallery-header-item text-4xl sm:text-6xl font-bold text-[#010203] tracking-[-0.04em] leading-[1.05]">
                        Chapter Memories
                    </h1>
                    <p className="gallery-header-item text-[16px] sm:text-[17px] text-[#52525B] max-w-2xl mx-auto leading-relaxed">
                        Highlights from our developer conferences, late-night code sprints, hackathons, and Google ecosystem codelabs.
                    </p>
                </div>

                {/* Featured Event Moment Bento Banner (Dark Contrast Island) */}
                <div className="gallery-header-item mb-12 bg-[#010203] text-[#FFFFFF] rounded-[36px] sm:rounded-[44px] border border-[rgba(1,2,3,0.12)] p-7 sm:p-10 grid lg:grid-cols-[1.2fr_1fr] gap-8 items-center overflow-hidden shadow-xs">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono uppercase tracking-wider text-[#FEE048]">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Featured Event Moment</span>
                        </div>
                        <h2 className="text-2xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1]">
                            {featuredImage ? featuredImage.caption : "Build With AI & Campus DevFest Moments"}
                        </h2>
                        <p className="text-sm text-white/70 max-w-xl leading-relaxed">
                            Every sprint, study jam, and demo day captured by our campus media crew. Browse highlights by track or share your own event photography with the chapter.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            {featuredImage && (
                                <Button
                                    type="button"
                                    onClick={() => setSelectedImage(featuredImage)}
                                    className="bg-[#0078FE] hover:bg-[#0078FE]/90 text-white text-xs font-semibold rounded-full"
                                >
                                    Inspect Highlight
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Button>
                            )}
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition border border-white/15"
                            >
                                <Camera className="w-3.5 h-3.5 text-[#1BC96F]" />
                                <span>Submit Media</span>
                            </Link>
                        </div>
                    </div>

                    <div className="relative rounded-[28px] overflow-hidden border border-white/15 bg-white/5 aspect-[16/10] flex items-center justify-center">
                        {featuredImage ? (
                            <img
                                src={featuredImage.src}
                                alt={featuredImage.caption}
                                onClick={() => setSelectedImage(featuredImage)}
                                className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-500"
                            />
                        ) : (
                            <div className="p-8 text-center space-y-2">
                                <Camera className="w-10 h-10 text-[#FEE048] mx-auto" />
                                <p className="text-xs font-mono text-white/70">GDG AJCE MEDIA ARCHIVE • SEASON 2026</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Filterable Album / Category Pills */}
                <div className="gallery-header-item flex flex-wrap items-center justify-center gap-2 mb-12">
                    {GALLERY_CATEGORIES.map((category) => {
                        const isSelected = selectedCategory === category;
                        return (
                            <button
                                key={category}
                                type="button"
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                                    isSelected
                                        ? "bg-[#010203] text-[#FFFFFF] border-[#010203] shadow-xs"
                                        : "bg-[#FFFFFF] text-[#010203] border-[rgba(1,2,3,0.12)] hover:bg-[#F7F8FA]"
                                }`}
                            >
                                {category}
                            </button>
                        );
                    })}
                </div>

                {/* Masonry Grid or Empty State */}
                {filteredImages.length === 0 ? (
                    <div className="text-center py-20 bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] p-12 max-w-xl mx-auto shadow-xs space-y-4 mb-16">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#0078FE]">
                            <PhotoIcon className="w-7 h-7" />
                        </div>
                        <h3 className="text-2xl font-bold text-[#010203] tracking-tight">
                            No {selectedCategory === "All" ? "" : `${selectedCategory} `}Photos Yet
                        </h3>
                        <p className="text-sm text-[#52525B]">
                            Captured a great moment at a GDG AJCE workshop or hackathon? Send it to our media desk to be featured in the archive.
                        </p>
                        {selectedCategory !== "All" && (
                            <Button
                                type="button"
                                onClick={() => setSelectedCategory("All")}
                                className="bg-[#010203] hover:bg-[#0078FE] text-white text-xs font-semibold"
                            >
                                View All Albums
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="gallery-masonry columns-1 sm:columns-2 lg:columns-3 gap-7 space-y-7 mb-16">
                        {filteredImages.map((image, i) => (
                            <div
                                key={`${image.src}-${i}`}
                                role="button"
                                tabIndex={0}
                                onClick={() => setSelectedImage(image)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault();
                                        setSelectedImage(image);
                                    }
                                }}
                                className="gallery-tile card-interactive break-inside-avoid relative group rounded-[32px] overflow-hidden cursor-pointer bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#0078FE] shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078FE]"
                            >
                                <img
                                    src={image.src}
                                    alt={image.caption}
                                    className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#010203]/85 via-[#010203]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-5">
                                    {image.category && (
                                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#FEE048] mb-1">
                                            {image.category}
                                        </span>
                                    )}
                                    <span className="text-xs font-semibold text-white tracking-wide">{image.caption}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Submit-Media CTA Bento Card */}
                <div className="bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#1BC96F]/10 border border-[#1BC96F]/25 flex items-center justify-center text-[#1BC96F] shrink-0">
                            <Camera className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[11px] font-mono uppercase tracking-wider text-[#52525B] block">Community Contributions</span>
                            <h3 className="text-lg sm:text-xl font-bold text-[#010203]">Have photos or clips from a GDG AJCE event?</h3>
                            <p className="text-xs sm:text-sm text-[#52525B]">Share your Google Drive album or event snapshots with our chapter media team.</p>
                        </div>
                    </div>
                    <Button asChild size="lg" className="bg-[#010203] hover:bg-[#0078FE] text-white text-xs font-semibold shrink-0">
                        <Link href="/contact">
                            <span>Submit Media</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </Button>
                </div>

                {/* Lightbox Modal */}
                {selectedImage && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedImage.caption}
                        onClick={() => setSelectedImage(null)}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#010203]/80 backdrop-blur-sm"
                    >
                        <button
                            type="button"
                            aria-label="Close image preview"
                            onClick={() => setSelectedImage(null)}
                            className="absolute top-6 right-6 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors z-50 cursor-pointer"
                        >
                            <XMarkIcon className="w-6 h-6" />
                        </button>

                        <div
                            className="relative max-w-5xl max-h-[85vh] w-full h-full flex items-center justify-center rounded-[32px] overflow-hidden bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={selectedImage.src}
                                alt={selectedImage.caption}
                                className="w-full h-full object-contain"
                            />

                            <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-[#010203]/90 via-[#010203]/60 to-transparent flex justify-between items-center gap-4">
                                <div>
                                    <h3 className="text-sm sm:text-base font-medium text-white">{selectedImage.caption}</h3>
                                    <p className="text-xs font-mono text-white/70">Google Developer Groups on Campus • AJCE</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => handleDownload(e, selectedImage.src)}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-[#FFFFFF] text-[#010203] text-xs font-semibold rounded-full hover:bg-[#FEE048] transition-colors shadow-sm cursor-pointer shrink-0"
                                >
                                    <ArrowDownTrayIcon className="w-4 h-4" />
                                    Download
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
