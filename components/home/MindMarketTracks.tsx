"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Play, Pause, ArrowRight, Sparkles, Terminal, Code2 } from "lucide-react";
import { motion } from "framer-motion";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const MANIFESTO_TEXT =
  "We believe the best way to learn engineering is by shipping real software together—zero gatekeeping, pure hands-on craft.";

const ACTIVITY_STEPS = [
  {
    step: "01",
    title: "Learn.",
    desc: "Codelabs & Study Jams",
    color: "#0078FE",
    textOnColor: "#FFFFFF",
  },
  {
    step: "02",
    title: "Build.",
    desc: "Sprints & Hackathons",
    color: "#1BC96F",
    textOnColor: "#010203",
  },
  {
    step: "03",
    title: "Share.",
    desc: "Open Source & Demos",
    color: "#FEE048",
    textOnColor: "#010203",
  },
  {
    step: "04",
    title: "Lead.",
    desc: "Mentorship & Execom",
    color: "#EF2E2D",
    textOnColor: "#FFFFFF",
  },
];

export default function MindMarketTracks() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeNode, setActiveNode] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const manifestoRef = useRef<HTMLParagraphElement>(null);
  const activityRef = useRef<HTMLDivElement>(null);
  const activityLineRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setActiveNode(3);
      return;
    }

    const ctx = gsap.context(() => {
      // Word-by-word opacity/color reveal on the lead manifesto statement
      if (manifestoRef.current) {
        const words = manifestoRef.current.querySelectorAll(".manifesto-word");
        gsap.fromTo(
          words,
          { opacity: 0.22, color: "#52525B" },
          {
            opacity: 1,
            color: "#010203",
            stagger: 0.08,
            ease: "none",
            scrollTrigger: {
              trigger: manifestoRef.current,
              start: "top 85%",
              end: "bottom 55%",
              scrub: 0.5,
            },
          }
        );
      }

      // Scroll-linked GDG Activity Line (Learn. Build. Share. Lead.)
      if (activityRef.current && activityLineRef.current) {
        gsap.fromTo(
          activityLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: activityRef.current,
              start: "top 82%",
              end: "bottom 42%",
              scrub: 0.4,
              onUpdate: (self) => {
                const p = self.progress;
                if (p >= 0.78) setActiveNode(3);
                else if (p >= 0.52) setActiveNode(2);
                else if (p >= 0.25) setActiveNode(1);
                else setActiveNode(0);
              },
            },
          }
        );
      }

      // Staggered card entrances
      gsap.from(".track-bento-card", {
        y: 36,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative w-full bg-transparent py-[clamp(4.5rem,9vw,8rem)] px-5 sm:px-8 lg:px-12 select-none"
    >
      <div className="max-w-[1440px] mx-auto space-y-14 sm:space-y-20">
        {/* ARCHITECTURAL HAIRLINE DIVIDER WITH + CROSSHAIRS + LEAD MANIFESTO */}
        <div className="space-y-8 sm:space-y-10">
          <div className="editorial-divider pt-5 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em] text-[#52525B]" data-crosshairs="true">
            <span>02 // What We Explore</span>
            <span>4 Core Engineering Tracks</span>
          </div>

          <p
            ref={manifestoRef}
            className="text-[26px] sm:text-[36px] md:text-[44px] font-bold tracking-[-0.035em] leading-[1.18] max-w-4xl text-[#010203]"
          >
            {MANIFESTO_TEXT.split(" ").map((word, idx) => (
              <span key={idx} className="manifesto-word inline-block mr-[0.28em]">
                {word}
              </span>
            ))}
          </p>
        </div>

        {/* SCROLL-LINKED GDG ACTIVITY LINE (Learn. Build. Share. Lead.) */}
        <div
          ref={activityRef}
          className="rounded-[2rem] sm:rounded-[2.5rem] bg-[#FFFFFF] border border-[#010203]/12 p-6 sm:p-9 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-7">
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#52525B] font-semibold">
              GDG Activity Line // Scroll-Linked Journey
            </span>
            <span className="text-xs font-mono font-bold text-[#010203]">
              Active Stage: <span style={{ color: ACTIVITY_STEPS[activeNode].color === "#FEE048" ? "#010203" : ACTIVITY_STEPS[activeNode].color }}>{ACTIVITY_STEPS[activeNode].title}</span>
            </span>
          </div>

          <div className="relative">
            {/* Background & Scroll-Animated Connector Line (Desktop) */}
            <div className="hidden md:block absolute top-6 left-8 right-8 h-[3px] bg-[#010203]/10 rounded-full overflow-hidden">
              <div
                ref={activityLineRef}
                className="h-full w-full origin-left rounded-full"
                style={{
                  background: "linear-gradient(90deg, #0078FE 0%, #1BC96F 35%, #FEE048 70%, #EF2E2D 100%)",
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 relative z-10">
              {ACTIVITY_STEPS.map((item, idx) => {
                const isActive = idx <= activeNode;
                const isCurrent = idx === activeNode;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => setActiveNode(idx)}
                    className={`text-left rounded-[1.5rem] p-4 sm:p-5 border transition-all duration-300 cursor-pointer ${
                      isCurrent
                        ? "bg-[#F7F8FA] border-[#010203]/25 shadow-sm -translate-y-0.5"
                        : "bg-[#FFFFFF] border-[#010203]/10 hover:border-[#010203]/25"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="w-11 h-11 rounded-full font-mono text-xs font-bold flex items-center justify-center transition-all duration-300 border"
                        style={{
                          backgroundColor: isActive ? item.color : "#FFFFFF",
                          color: isActive ? item.textOnColor : "#52525B",
                          borderColor: isActive ? item.color : "rgba(1,2,3,0.15)",
                          transform: isCurrent ? "scale(1.08)" : "scale(1)",
                        }}
                      >
                        {item.step}
                      </span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full transition-opacity ${
                          isActive ? "opacity-100" : "opacity-25"
                        }`}
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                    <div className="text-[22px] sm:text-[24px] font-black tracking-[-0.03em] text-[#010203]">
                      {item.title}
                    </div>
                    <div className="text-xs font-mono text-[#52525B] mt-1">
                      {item.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SECTION INTRO */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-2">
          <div className="space-y-2">
            <h2 className="text-[42px] sm:text-[60px] md:text-[72px] font-bold tracking-[-0.04em] text-[#010203] leading-[1.05]">
              Innovation Pathways
            </h2>
          </div>
          <p className="text-[16px] sm:text-[18px] font-normal text-[#52525B] max-w-md leading-relaxed">
            Thoughtfully organized learning tracks with production-grade curriculum, direct Google engineer mentorship, and community code reviews.
          </p>
        </div>

        {/* BENTO GRID (3 COLUMNS: LEFT, CENTER, RIGHT) */}
        <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 items-stretch">
          {/* ===================== COLUMN 1 (LEFT) ===================== */}
          <div className="flex flex-col gap-8 lg:gap-10">
            {/* Card 1: Student Story Quote Card */}
            <div className="track-bento-card card-interactive group rounded-[2.25rem] bg-[#FFFFFF] border border-[#010203]/12 p-7 sm:p-9 flex flex-col justify-between flex-1 min-h-[300px] hover:border-[#1BC96F] transition-colors duration-300 shadow-sm">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[16px] font-bold text-[#010203]">
                      Rahul S., GDG AJCE
                    </div>
                    <div className="text-[13px] text-[#52525B] mt-0.5">
                      On deploying his first full-stack cloud project
                    </div>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#F7F8FA] border border-[#010203]/12 text-[#010203] font-mono text-xs font-bold flex items-center justify-center shrink-0 group-hover:rotate-[360deg] transition-transform duration-700">
                    01
                  </span>
                </div>

                {/* Big Coral Double Quote Marks */}
                <div className="mt-8 mb-4">
                  <svg className="w-12 h-12 text-[#EF2E2D] fill-current" viewBox="0 0 24 24">
                    <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.324 1.533-4.212 3.655-3.998 5.357a3.84 3.84 0 0 1 2.375-.815c2.148 0 3.82 1.637 3.82 3.753 0 2.215-1.78 3.99-3.99 3.99a3.88 3.88 0 0 1-3.547-1.165zm11 0C14.553 16.227 14 15 14 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.324 1.533-4.212 3.655-3.998 5.357a3.84 3.84 0 0 1 2.375-.815c2.148 0 3.82 1.637 3.82 3.753 0 2.215-1.78 3.99-3.99 3.99a3.88 3.88 0 0 1-3.547-1.165z" />
                  </svg>
                </div>

                <h3 className="text-[24px] sm:text-[27px] font-bold text-[#010203] leading-[1.25] tracking-[-0.03em]">
                  Building real software alongside peers completely transformed my engineering journey.
                </h3>
              </div>

              <div className="pt-6 mt-6 border-t border-[#010203]/10 flex items-center justify-between text-xs text-[#52525B] font-medium">
                <span>Student Story</span>
                <span className="font-mono text-[#0078FE] font-bold">#CommunityImpact</span>
              </div>
            </div>

            {/* Card 2: AI & Machine Learning Track (GDG Green) */}
            <div className="track-bento-card card-interactive group rounded-[2.25rem] bg-[#1BC96F] p-7 sm:p-9 relative overflow-hidden flex flex-col justify-between min-h-[240px] shadow-md shadow-[#1BC96F]/15 text-[#010203]">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] text-[#010203] text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-[#1BC96F]" />
                    <span>AI & Machine Learning</span>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#010203]/10 border border-[#010203]/15 text-[#010203] font-mono text-xs font-bold flex items-center justify-center shrink-0 group-hover:rotate-[360deg] transition-transform duration-700">
                    02
                  </span>
                </div>
                <h3 className="text-[22px] sm:text-[24px] font-bold text-[#010203] leading-snug tracking-[-0.02em] max-w-[300px] relative z-10">
                  Build with Gemini, Vertex AI & Multimodal Agents
                </h3>
              </div>

              <div className="pt-8 relative z-10">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#010203] text-[#FFFFFF] text-[14px] font-bold transition-all duration-300 hover:shadow-md hover:scale-[1.02] active:scale-95 group/btn w-fit"
                >
                  <span>Explore Track</span>
                  <span className="w-6 h-6 rounded-full bg-[#FFFFFF] text-[#010203] flex items-center justify-center text-xs group-hover/btn:translate-x-0.5 transition-transform">
                    →
                  </span>
                </Link>
              </div>

              {/* Organic White Cloud/Petal Graphic at Bottom-Right */}
              <div className="absolute -bottom-5 -right-5 pointer-events-none z-0">
                <svg width="150" height="110" viewBox="0 0 150 110" fill="none" className="opacity-90">
                  <ellipse cx="130" cy="100" rx="38" ry="34" fill="#ffffff" fillOpacity="0.25" />
                  <ellipse cx="90" cy="90" rx="34" ry="30" fill="#ffffff" fillOpacity="0.25" />
                  <ellipse cx="55" cy="105" rx="28" ry="24" fill="#ffffff" fillOpacity="0.25" />
                </svg>
              </div>
            </div>
          </div>

          {/* ===================== COLUMN 2 (CENTER) ===================== */}
          <div className="flex flex-col gap-8 lg:gap-10">
            {/* Card 3: Google Cloud & DevOps (GDG Yellow) */}
            <div className="track-bento-card card-interactive group rounded-[2.25rem] bg-[#FEE048] p-7 sm:p-9 relative flex flex-col justify-between min-h-[260px] shadow-md shadow-[#FEE048]/20 text-[#010203]">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] text-[#010203] text-xs font-bold tracking-wide shadow-2xs">
                    <Terminal className="w-3.5 h-3.5 text-[#010203]" />
                    <span>Cloud & DevOps</span>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#010203]/10 border border-[#010203]/15 text-[#010203] font-mono text-xs font-bold flex items-center justify-center shrink-0 group-hover:rotate-[360deg] transition-transform duration-700">
                    03
                  </span>
                </div>
                <h3 className="text-[26px] sm:text-[30px] font-bold text-[#010203] tracking-[-0.03em] leading-tight">
                  Master Google Cloud & Kubernetes
                </h3>
                <p className="text-[15px] sm:text-[16px] text-[#010203]/85 font-medium leading-relaxed mt-3">
                  Earn Google Cloud badges, containerize production services, and architect resilient web services.
                </p>
              </div>

              <div className="pt-7">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#010203] hover:underline transition-all"
                >
                  <span>Explore Cloud Track</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 4: Web & Mobile Engineering (GDG Blue) */}
            <div className="track-bento-card card-interactive group rounded-[2.25rem] bg-[#0078FE] p-7 sm:p-9 text-[#FFFFFF] relative overflow-hidden flex flex-col justify-between flex-1 min-h-[300px] shadow-md shadow-[#0078FE]/15">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF]/20 backdrop-blur-xs text-[#FFFFFF] text-xs font-bold">
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Mobile & Web Track</span>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#FFFFFF]/20 border border-[#FFFFFF]/25 text-[#FFFFFF] font-mono text-xs font-bold flex items-center justify-center shrink-0 group-hover:rotate-[360deg] transition-transform duration-700">
                    04
                  </span>
                </div>
                <h3 className="text-[26px] sm:text-[30px] font-bold text-[#FFFFFF] tracking-[-0.03em] leading-tight">
                  Ship with Jetpack Compose & Flutter
                </h3>
                <p className="text-[15px] sm:text-[16px] text-[#FFFFFF]/90 font-medium leading-relaxed mt-3">
                  Build responsive Android applications and modern Web apps using industry best practices.
                </p>
              </div>

              {/* Tactile Audio / Codelab Simulation Pill */}
              <div className="bg-[#FFFFFF] rounded-full p-2.5 sm:px-4 sm:py-3 flex items-center gap-3 text-[#010203] shadow-sm mt-8 select-none">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? "Pause codelab audio" : "Play codelab audio"}
                  className="w-10 h-10 rounded-full bg-[#0078FE] hover:bg-[#0066D6] flex items-center justify-center text-[#FFFFFF] shrink-0 shadow-sm transition-all active:scale-95 cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <div className="flex-1 min-w-0 pr-1">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-[#010203] truncate">Compose vs Flutter</span>
                    <span className="text-[#52525B] font-mono text-[11px] shrink-0 ml-2">
                      {isPlaying ? "08:14" : "03:45"}
                    </span>
                  </div>

                  {/* Progress track with scrubber dot */}
                  <div className="relative w-full h-1.5 bg-[#F7F8FA] rounded-full overflow-visible flex items-center">
                    <motion.div
                      className="h-full bg-[#0078FE] rounded-full"
                      animate={{ width: isPlaying ? "64%" : "34%" }}
                      transition={{ duration: 0.3 }}
                    />
                    <div
                      className="w-3 h-3 rounded-full bg-[#0078FE] border-2 border-[#FFFFFF] absolute shadow-xs pointer-events-none transition-all duration-300"
                      style={{ left: isPlaying ? "calc(64% - 6px)" : "calc(34% - 6px)" }}
                    />
                  </div>
                </div>

                <span className="text-[11px] font-mono text-[#52525B] shrink-0">12:30</span>
              </div>
            </div>
          </div>

          {/* ===================== COLUMN 3 (RIGHT) ===================== */}
          <div className="flex flex-col gap-8 lg:gap-10">
            {/* Card 5: Open Source & Solution Challenge (GDG Red) */}
            <div className="track-bento-card card-interactive group rounded-[2.25rem] bg-[#EF2E2D] p-7 sm:p-9 text-[#FFFFFF] flex flex-col justify-between min-h-[240px] shadow-md shadow-[#EF2E2D]/15">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#FFFFFF] text-[#010203] text-xs font-bold tracking-wide w-fit shadow-2xs">
                    Global Hackathon
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#FFFFFF]/20 border border-[#FFFFFF]/25 text-[#FFFFFF] font-mono text-xs font-bold flex items-center justify-center shrink-0 group-hover:rotate-[360deg] transition-transform duration-700">
                    05
                  </span>
                </div>
                <h3 className="text-[26px] sm:text-[30px] font-bold text-[#FFFFFF] tracking-[-0.03em] leading-tight">
                  UN Solution Challenge 2026
                </h3>
                <p className="text-[15px] sm:text-[16px] text-[#FFFFFF]/90 font-medium leading-relaxed mt-3">
                  Form sprint teams, solve one of 17 UN Sustainable Development Goals, and represent AJCE globally.
                </p>
              </div>

              <div className="pt-7">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#FFFFFF] hover:underline transition-all"
                >
                  <span>Learn How to Participate</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Card 6: Chapter Impact Stats (Deep Ink Contrast Card #010203) */}
            <div className="track-bento-card card-interactive group rounded-[2.25rem] bg-[#010203] p-7 sm:p-9 text-[#FFFFFF] relative overflow-hidden flex flex-col justify-between flex-1 min-h-[340px] shadow-md border border-[#010203]">
              {/* Organic 4-Color GDG Accent Dots */}
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0078FE]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EF2E2D]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FEE048]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1BC96F]" />
                </div>
                <span className="w-9 h-9 rounded-full bg-[#FFFFFF]/12 border border-[#FFFFFF]/20 text-[#FFFFFF] font-mono text-xs font-bold flex items-center justify-center shrink-0 group-hover:rotate-[360deg] transition-transform duration-700">
                  06
                </span>
              </div>

              {/* 3 Stacked Chapter Impact Stats */}
              <div className="space-y-6 relative z-10 my-auto py-3">
                <div>
                  <div className="text-[30px] sm:text-[34px] font-black text-[#1BC96F] tracking-tight leading-none tabular-nums">
                    1,200+ Members
                  </div>
                  <div className="text-[14px] text-[#FFFFFF]/80 font-medium mt-1.5">
                    Active student developers on campus
                  </div>
                </div>

                <div>
                  <div className="text-[30px] sm:text-[34px] font-black text-[#FEE048] tracking-tight leading-none tabular-nums">
                    45+ Codelabs
                  </div>
                  <div className="text-[14px] text-[#FFFFFF]/80 font-medium mt-1.5">
                    Hands-on build sessions & hack sprints
                  </div>
                </div>

                <div>
                  <div className="text-[30px] sm:text-[34px] font-black text-[#0078FE] tracking-tight leading-none tabular-nums">
                    100% Free
                  </div>
                  <div className="text-[14px] text-[#FFFFFF]/80 font-medium mt-1.5">
                    Open community, zero paywalls
                  </div>
                </div>
              </div>

              <div className="pt-4 relative z-10 border-t border-[#FFFFFF]/15 flex items-center justify-between text-xs text-[#FFFFFF]/70 font-medium">
                <span>Verified Chapter</span>
                <span className="font-mono">GDG AJCE // 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
