"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Camera, Sparkles } from "lucide-react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { PREVIOUS_GDSC_GALLERY, GalleryItem } from "@/lib/data/GalleryData";
import { Button } from "@/components/ui/Button";

interface PreviewMemory {
  id: string;
  src?: string;
  caption: string;
  category: string;
  accent: string;
  textOnAccent: string;
  spanClass: string;
}

const GDG_ACCENTS = [
  { accent: "#0078FE", textOnAccent: "#FFFFFF" },
  { accent: "#1BC96F", textOnAccent: "#010203" },
  { accent: "#FEE048", textOnAccent: "#010203" },
  { accent: "#EF2E2D", textOnAccent: "#FFFFFF" },
];

const BENTO_SPANS = [
  "md:col-span-2 md:row-span-2 min-h-[280px] md:min-h-[380px]",
  "md:col-span-1 min-h-[220px]",
  "md:col-span-1 min-h-[220px]",
  "md:col-span-1 min-h-[220px]",
  "md:col-span-1 min-h-[220px]",
  "md:col-span-2 min-h-[220px]",
];

const LOCAL_FALLBACK_MEMORIES: PreviewMemory[] = [
  {
    id: "fallback-1",
    caption: "Build with AI — Gemini & Vertex AI Hands-on Lab",
    category: "AI SPRINT",
    accent: "#0078FE",
    textOnAccent: "#FFFFFF",
    spanClass: BENTO_SPANS[0],
  },
  {
    id: "fallback-2",
    caption: "Cloud Study Jam Cohort & Badge Ceremony",
    category: "CLOUD",
    accent: "#1BC96F",
    textOnAccent: "#010203",
    spanClass: BENTO_SPANS[1],
  },
  {
    id: "fallback-3",
    caption: "Solution Challenge Ideation & Team Pitch",
    category: "HACKATHON",
    accent: "#FEE048",
    textOnAccent: "#010203",
    spanClass: BENTO_SPANS[2],
  },
  {
    id: "fallback-4",
    caption: "Android Compose Camp Live Coding",
    category: "ANDROID",
    accent: "#EF2E2D",
    textOnAccent: "#FFFFFF",
    spanClass: BENTO_SPANS[3],
  },
  {
    id: "fallback-5",
    caption: "Open Source Contribution Night at AJCE",
    category: "OPEN SOURCE",
    accent: "#0078FE",
    textOnAccent: "#FFFFFF",
    spanClass: BENTO_SPANS[4],
  },
  {
    id: "fallback-6",
    caption: "GDG on Campus AJCE Execom & Community Demo Day",
    category: "COMMUNITY",
    accent: "#1BC96F",
    textOnAccent: "#010203",
    spanClass: BENTO_SPANS[5],
  },
];

function mapToPreviewMemories(items: GalleryItem[]): PreviewMemory[] {
  return items.slice(0, 6).map((item, idx) => {
    const color = GDG_ACCENTS[idx % GDG_ACCENTS.length];
    return {
      id: item.id || `memory-${idx}`,
      src: item.src,
      caption: item.caption || "GDG AJCE Event Memory",
      category: (item.category || "CHAPTER MEMORY").toUpperCase(),
      accent: color.accent,
      textOnAccent: color.textOnAccent,
      spanClass: BENTO_SPANS[idx % BENTO_SPANS.length],
    };
  });
}

export default function MindMarketGalleryPreview() {
  const [memories, setMemories] = useState<PreviewMemory[]>(() =>
    PREVIOUS_GDSC_GALLERY.length > 0
      ? mapToPreviewMemories(PREVIOUS_GDSC_GALLERY)
      : LOCAL_FALLBACK_MEMORIES
  );
  const rootRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchGalleryPreview = async () => {
      try {
        const q = query(
          collection(db, "gallery"),
          orderBy("createdAt", "desc"),
          limit(6)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const fetched: GalleryItem[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                src: data.url || data.src || "",
                caption: data.caption || "GDG AJCE Event Memory",
                category: data.category || "CHAPTER MEMORY",
              };
            })
            .filter((item) => Boolean(item.src));

          if (fetched.length > 0) {
            setMemories(mapToPreviewMemories(fetched));
          }
        }
      } catch (err) {
        console.warn("Using curated gallery preview fallback:", err);
      }
    };

    fetchGalleryPreview();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".gallery-preview-header", {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".gallery-bento-card", {
        y: 34,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [memories.length]);

  return (
    <section
      ref={rootRef}
      className="relative w-full bg-transparent py-[clamp(4.5rem,9vw,8rem)] px-5 sm:px-8 lg:px-12 select-none"
    >
      <div className="max-w-[1440px] mx-auto space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-3">
            <div className="gallery-preview-header inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#52525B] font-semibold">
              <Camera className="w-3.5 h-3.5 text-[#0078FE]" />
              <span>04 // Chapter Moments</span>
            </div>
            <h2 className="gallery-preview-header text-[42px] sm:text-[60px] md:text-[72px] font-bold tracking-[-0.04em] text-[#010203] leading-[1.05]">
              Inside the Chapter
            </h2>
          </div>

          <div className="gallery-preview-header flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="text-[15px] sm:text-[17px] font-normal text-[#52525B] max-w-sm leading-relaxed">
              Snapshots from hack sprints, study jams, and demo days at Amal Jyothi.
            </p>
            <Button
              asChild
              size="lg"
              className="rounded-full bg-[#010203] hover:bg-[#010203]/90 text-[#FFFFFF] font-bold px-6 shrink-0"
            >
              <Link href="/gallery">
                <span>View Full Gallery</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Bold Rounded Bento Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 lg:gap-6 auto-rows-fr"
        >
          {memories.map((item, idx) => (
            <Link
              key={item.id}
              href="/gallery"
              className={`gallery-bento-card card-interactive group relative overflow-hidden rounded-[2rem] bg-[#FFFFFF] border border-[#010203]/12 shadow-sm flex flex-col justify-between ${item.spanClass}`}
            >
              {item.src ? (
                <>
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#010203]/85 via-[#010203]/25 to-transparent" />
                </>
              ) : (
                <div className="absolute inset-0 bg-[#FFFFFF] gdg-grid-bg opacity-90">
                  <div
                    className="absolute -right-10 -top-10 w-40 h-40 rounded-full opacity-20 blur-xl transition-transform duration-500 group-hover:scale-125"
                    style={{ backgroundColor: item.accent }}
                  />
                  <div
                    className="absolute -left-8 -bottom-8 w-28 h-28 rounded-full opacity-15"
                    style={{ backgroundColor: item.accent }}
                  />
                </div>
              )}

              {/* Top Tag + Arrow */}
              <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase shadow-2xs"
                  style={{
                    backgroundColor: item.accent,
                    color: item.textOnAccent,
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{item.category}</span>
                </span>

                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-200 ${
                    item.src
                      ? "bg-[#FFFFFF]/90 border-[#FFFFFF] text-[#010203] group-hover:bg-[#0078FE] group-hover:text-[#FFFFFF] group-hover:border-[#0078FE]"
                      : "bg-[#FFFFFF] border-[#010203]/12 text-[#010203] group-hover:bg-[#010203] group-hover:text-[#FFFFFF]"
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              {/* Bottom Caption */}
              <div className="relative z-10 p-5 sm:p-6 pt-0 mt-auto">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-widest opacity-70"
                    style={{ color: item.src ? "#FFFFFF" : "#52525B" }}
                  >
                    0{idx + 1} // AJCE
                  </span>
                </div>
                <h3
                  className={`text-[18px] sm:text-[21px] font-bold leading-snug tracking-[-0.02em] ${
                    item.src ? "text-[#FFFFFF]" : "text-[#010203]"
                  }`}
                >
                  {item.caption}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
