"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import LeaderboardTable from "@/components/leaderboard/LeaderboardTable";
import { Trophy, Flame, Target, Sparkles } from "lucide-react";
import {
  YellowHexagon,
  BlueWavyRosette,
  OrangeClover,
  PinkCloud,
  LimeClover,
  CoralDonut,
  DaisyStarburst,
  GoogleCodeToken,
  PaperCutCloud,
  SmallCloud,
} from "@/components/shapes/GoogleLabsShapes";

// Mascot Interactive Video with Leaderboard Cheer Quotes
function LeaderboardMascot() {
  const [quoteIndex, setQuoteIndex] = useState(0);

  const quotes = [
    "Sprint champions in the house! 🏆",
    "Solve codelabs to climb ranks! ⚡",
    "Top 3 unlock exclusive GDG Swag! 🎁",
    "Daily streaks give bonus XP! 🔥",
    "Let's see who claims #1! 🚀",
  ];

  const handleMascotClick = (e: React.MouseEvent) => {
    try {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { x, y },
        colors: ["#0078FE", "#1BC96F", "#FEE048", "#EF2E2D"],
        disableForReducedMotion: true,
      });
    } catch {
      // fallback
    }
    setQuoteIndex((prev) => (prev + 1) % quotes.length);
  };

  return (
    <div className="relative inline-flex flex-col items-center select-none group">
      {/* Speech Bubble */}
      <motion.button
        type="button"
        onClick={handleMascotClick}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="absolute -top-7 -left-10 sm:-left-16 z-30 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] shadow-md text-xs font-semibold text-[#010203] hover:border-[#0078FE] transition-all cursor-pointer whitespace-nowrap"
        title="Click mascot for cheer & confetti!"
      >
        <span className="w-2 h-2 rounded-full bg-[#1BC96F] animate-pulse" />
        <AnimatePresence mode="wait">
          <motion.span
            key={quoteIndex}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.15 }}
          >
            {quotes[quoteIndex]}
          </motion.span>
        </AnimatePresence>
        <Sparkles className="w-3.5 h-3.5 text-[#FEE048]" />
      </motion.button>

      {/* 2D Mascot Video */}
      <motion.div
        onClick={handleMascotClick}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        className="relative w-[130px] sm:w-[160px] md:w-[190px] aspect-square cursor-pointer"
        title="Click mascot for cheer & confetti!"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-contain pointer-events-none select-none"
        >
          <source src="/mascot.webm" type="video/webm; codecs=vp9" />
          <Image
            src="/mascot-animated.webp"
            alt="GDG AJCE Cheering Mascot"
            width={190}
            height={190}
            unoptimized
            priority
            className="w-full h-full object-contain pointer-events-none select-none"
          />
        </video>
      </motion.div>
    </div>
  );
}

export default function LeaderboardPage() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".lb-header-item", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".lb-stat-card", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.07,
        delay: 0.15,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={mainRef} className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] relative overflow-hidden pb-32 select-none">
      
      {/* FLOATING GOOGLE LABS ORGANIC SHAPES & STORYBOOK CLOUDS */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Clouds */}
        <div className="absolute top-6 left-[6%] hidden sm:block">
          <PaperCutCloud scale={0.85} />
        </div>
        <div className="absolute top-12 right-[8%] hidden sm:block">
          <SmallCloud />
        </div>
        <div className="absolute top-[42%] -left-8">
          <SmallCloud />
        </div>
        <div className="absolute top-[68%] -right-8">
          <PaperCutCloud scale={0.9} />
        </div>

        {/* Left Organic Cluster */}
        <div className="absolute top-10 left-[2%] sm:left-[4%] pointer-events-auto">
          <YellowHexagon />
        </div>
        <div className="absolute top-[28%] left-[1%] sm:left-[3%] hidden sm:block pointer-events-auto">
          <BlueWavyRosette />
        </div>
        <div className="absolute top-[50%] left-[3%] hidden md:block pointer-events-auto">
          <OrangeClover />
        </div>
        <div className="absolute bottom-[20%] left-[2%] hidden sm:block pointer-events-auto">
          <DaisyStarburst />
        </div>

        {/* Right Organic Cluster */}
        <div className="absolute top-12 right-[2%] sm:right-[4%] pointer-events-auto">
          <LimeClover />
        </div>
        <div className="absolute top-[26%] right-[3%] hidden sm:block pointer-events-auto">
          <CoralDonut />
        </div>
        <div className="absolute top-[52%] right-[2%] hidden md:block pointer-events-auto">
          <PinkCloud />
        </div>
        <div className="absolute bottom-[18%] right-[3%] hidden sm:block pointer-events-auto">
          <GoogleCodeToken />
        </div>
      </div>

      <section className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20">
        
        {/* PAGE HEADER: Urbanist Display Typography & Cheering Mascot */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-10 mb-14">
          
          <div className="text-center md:text-left space-y-5 max-w-2xl">
            {/* Pill Chip */}
            <div className="lb-header-item inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-xs font-mono font-medium text-[#010203] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#EF2E2D] animate-pulse" />
              <span>CAMPUS STANDINGS & HALL OF FAME</span>
              <span className="text-[#52525B]">•</span>
              <span className="text-[#52525B]">AJCE CHAPTER</span>
            </div>

            {/* Oversized Display Heading */}
            <h1 className="lb-header-item text-4xl sm:text-6xl md:text-7xl font-bold tracking-[-0.045em] text-[#010203] leading-[1.02]">
              Developer Arena & Leaderboard
            </h1>

            <p className="lb-header-item text-[16px] sm:text-[17px] text-[#52525B] leading-relaxed max-w-xl">
              Real code. Real builders. Compete in monthly hackathons, build Gemini AI prompts, and complete Cloud Study Jams to rack up XP and climb the seasonal ranks.
            </p>
          </div>

          {/* Interactive Mascot on right */}
          <div className="lb-header-item shrink-0 flex items-center justify-center pt-4 md:pt-0">
            <LeaderboardMascot />
          </div>

        </div>

        {/* SEASON OVERVIEW STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7 mb-16">
          
          <div className="lb-stat-card card-interactive bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#0078FE] p-6 sm:p-7 rounded-[2rem] flex items-center gap-4 transition shadow-xs group">
            <div className="w-12 h-12 rounded-2xl bg-[#0078FE]/10 border border-[#0078FE]/20 flex items-center justify-center text-[#0078FE] group-hover:scale-105 transition shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] font-mono uppercase text-[#52525B] block font-semibold">
                Current Season
              </span>
              <span className="text-base sm:text-xl font-bold text-[#010203]">
                Season 2026
              </span>
            </div>
          </div>

          <div className="lb-stat-card card-interactive bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#1BC96F] p-6 sm:p-7 rounded-[2rem] flex items-center gap-4 transition shadow-xs group">
            <div className="w-12 h-12 rounded-2xl bg-[#1BC96F]/10 border border-[#1BC96F]/20 flex items-center justify-center text-[#1BC96F] group-hover:scale-105 transition shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] font-mono uppercase text-[#52525B] block font-semibold">
                Active Builders
              </span>
              <span className="text-base sm:text-xl font-bold text-[#010203]">
                140+ Students
              </span>
            </div>
          </div>

          <div className="lb-stat-card card-interactive bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#FEE048] p-6 sm:p-7 rounded-[2rem] flex items-center gap-4 transition shadow-xs group">
            <div className="w-12 h-12 rounded-2xl bg-[#FEE048]/25 border border-[#FEE048]/50 flex items-center justify-center text-[#010203] group-hover:scale-105 transition shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] font-mono uppercase text-[#52525B] block font-semibold">
                Sprints Completed
              </span>
              <span className="text-base sm:text-xl font-bold text-[#010203]">
                8 Hackathons
              </span>
            </div>
          </div>

          <div className="lb-stat-card card-interactive bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#EF2E2D] p-6 sm:p-7 rounded-[2rem] flex items-center gap-4 transition shadow-xs group">
            <div className="w-12 h-12 rounded-2xl bg-[#EF2E2D]/10 border border-[#EF2E2D]/20 flex items-center justify-center text-[#EF2E2D] group-hover:scale-105 transition shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] font-mono uppercase text-[#52525B] block font-semibold">
                Record Streak
              </span>
              <span className="text-base sm:text-xl font-bold text-[#010203]">
                14 Sprints 🔥
              </span>
            </div>
          </div>

        </div>

        {/* INTERACTIVE LEADERBOARD TABLE & CARDS SUITE */}
        <LeaderboardTable />

      </section>
    </main>
  );
}
