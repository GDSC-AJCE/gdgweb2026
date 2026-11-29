"use client";

import React, { useRef } from "react";
import MindMarketHero from "@/components/home/MindMarketHero";
import OngoingEventsSection from "@/components/home/OngoingEventsSection";
import MindMarketTracks from "@/components/home/MindMarketTracks";
import MindMarketCommunity from "@/components/home/MindMarketCommunity";
import MindMarketContact from "@/components/home/MindMarketContact";
import ScrollDrawnPath from "@/components/home/ScrollDrawnPath";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isSectionEnabled } = useSiteVisibility();

  return (
    <PageVisibilityGuard pageId="home">
      <div ref={containerRef} className="relative min-h-screen w-full bg-[#f8fafc] overflow-x-hidden">
        {/* Scroll-Driven Animated Line starting from the letter 'E' in 'AJCE' */}
        {isSectionEnabled("home", "scrollPath") && (
          <ScrollDrawnPath containerRef={containerRef} />
        )}

        {/* 1. Hero on Modern Slate Canvas (#f8fafc) with Bold Display & Paper-Cut Characters */}
        {isSectionEnabled("home", "hero") && (
          <div className="relative z-10">
            <MindMarketHero />
          </div>
        )}

        {/* 2. Ongoing & Live Events Showcase (Reference Pattern Mockup) */}
        {isSectionEnabled("home", "events") && (
          <div className="relative z-10">
            <OngoingEventsSection />
          </div>
        )}

        {/* 3. Innovation Pathways on Cream Paper (#f5f1e4) with 50px White Cards */}
        {isSectionEnabled("home", "tracks") && (
          <div className="relative z-10">
            <MindMarketTracks />
          </div>
        )}

        {/* 4. Chapter Arena Leaderboard & Credentials in 50px White Cards */}
        {isSectionEnabled("home", "community") && (
          <div className="relative z-10">
            <MindMarketCommunity />
          </div>
        )}

        {/* 5. Direct Connect & Dispatch Desk (Contact Section) */}
        {isSectionEnabled("home", "contact") && (
          <div className="relative z-10">
            <MindMarketContact />
          </div>
        )}
      </div>
    </PageVisibilityGuard>
  );
}
