"use client";

import React, { useRef, useState, useEffect } from "react";
import MindMarketHero from "@/components/home/MindMarketHero";
import OngoingEventsSection from "@/components/home/OngoingEventsSection";
import MindMarketTracks from "@/components/home/MindMarketTracks";
import MindMarketCommunity from "@/components/home/MindMarketCommunity";
import MindMarketGalleryPreview from "@/components/home/MindMarketGalleryPreview";
import MindMarketContact from "@/components/home/MindMarketContact";
import ScrollDrawnPath from "@/components/home/ScrollDrawnPath";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [config, setConfig] = useState({
    showHero: true,
    showEvents: true,
    showTracks: true,
    showCommunity: true,
    showGallery: true,
    showContact: true,
  });

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const docRef = doc(db, "settings", "homepage");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setConfig({
            showHero: data.showHero ?? true,
            showEvents: data.showEvents ?? true,
            showTracks: data.showTracks ?? true,
            showCommunity: data.showCommunity ?? true,
            showGallery: data.showGallery ?? true,
            showContact: data.showContact ?? true,
          });
        }
      } catch (e) {
        console.error("Error fetching homepage config:", e);
      }
    };
    fetchConfig();
  }, []);

  return (
    <div ref={containerRef} className="relative min-h-screen w-full bg-[#FFFFFF] gdg-grid-bg overflow-x-hidden">
      {/* Scroll-Driven Animated Line starting from the letter 'E' in 'AJCE' */}
      <ScrollDrawnPath containerRef={containerRef} />

      {/* 1. Hero on Pure White Grid Canvas (#FFFFFF) with GDG Connection Nodes & Mascot */}
      {config.showHero && (
        <div className="relative z-10">
          <MindMarketHero />
        </div>
      )}

      {/* 2. Ongoing & Live Events Showcase (Deep Ink #010203 Contrast Island) */}
      {config.showEvents && (
        <div className="relative z-10">
          <OngoingEventsSection />
        </div>
      )}

      {/* 3. Innovation Pathways & Scroll-linked GDG Activity Line */}
      {config.showTracks && (
        <div className="relative z-10">
          <MindMarketTracks />
        </div>
      )}

      {/* 4. Impact Numbers, Chapter Arena Leaderboard & Execom Preview */}
      {config.showCommunity && (
        <div className="relative z-10">
          <MindMarketCommunity />
        </div>
      )}

      {/* 5. Chapter Moments Bento Gallery Preview */}
      {config.showGallery && (
        <div className="relative z-10">
          <MindMarketGalleryPreview />
        </div>
      )}

      {/* 6. Join GDG CTA & Direct Connect Dispatch Desk */}
      {config.showContact && (
        <div className="relative z-10">
          <MindMarketContact />
        </div>
      )}
    </div>
  );
}
