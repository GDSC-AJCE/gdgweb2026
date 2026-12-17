"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Award, Users, ArrowUpRight } from "lucide-react";
import GoogleLabsMemberCard from "@/components/cards/GoogleLabsMemberCard";
import { GDG_EXECOM_2026 } from "@/lib/data/TeamData";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

interface Contributor {
  rank: number;
  name: string;
  dept: string;
  points: number;
  badge: string;
  dotColor: string;
  streak?: number;
}

const CURATED_CONTRIBUTORS: Contributor[] = [
  { rank: 1, name: "Rahul S.", dept: "CSE '26", points: 2840, badge: "Cloud Architect", dotColor: "#0078FE", streak: 18 },
  { rank: 2, name: "Ananya P.", dept: "AI & DS '26", points: 2590, badge: "Gemini Hero", dotColor: "#1BC96F", streak: 14 },
  { rank: 3, name: "Kevin M.", dept: "ECE '25", points: 2310, badge: "Flutter Lead", dotColor: "#FEE048", streak: 11 },
  { rank: 4, name: "Devika R.", dept: "IT '26", points: 2150, badge: "Open Source Star", dotColor: "#EF2E2D", streak: 9 },
];

const IMPACT_NUMBERS = [
  {
    value: 1200,
    suffix: "+",
    label: "Active Builders",
    sub: "Student developers across AJCE",
    bg: "bg-[#FFFFFF] text-[#010203] border-[#010203]/12",
    subClass: "text-[#52525B]",
  },
  {
    value: 45,
    suffix: "+",
    label: "Events Run",
    sub: "Codelabs, hackathons & study jams",
    bg: "bg-[#1BC96F] text-[#010203] border-[#1BC96F]",
    subClass: "text-[#010203]/80",
  },
  {
    value: 80,
    suffix: "+",
    label: "Projects Shipped",
    sub: "Deployed solutions & open source",
    bg: "bg-[#0078FE] text-[#FFFFFF] border-[#0078FE]",
    subClass: "text-[#FFFFFF]/90",
  },
  {
    value: 4,
    suffix: "",
    label: "Core Tracks",
    sub: "AI, Cloud, Android & Web",
    bg: "bg-[#FEE048] text-[#010203] border-[#FEE048]",
    subClass: "text-[#010203]/80",
  },
];

export default function MindMarketCommunity() {
  const [activeTab, setActiveTab] = useState<"xp" | "streaks" | "badges">("xp");
  const [cheers, setCheers] = useState<Record<string, number>>({});
  const [execomMembers, setExecomMembers] = useState<any[]>(GDG_EXECOM_2026.slice(0, 4));
  const [contributors, setContributors] = useState<Contributor[]>(CURATED_CONTRIBUTORS);

  const rootRef = useRef<HTMLElement>(null);
  const impactRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const execomGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCommunityData = async () => {
      try {
        const snap = await getDocs(collection(db, "coreProfiles"));
        if (!snap.empty) {
          const fetched = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          fetched.sort((a: any, b: any) => {
            const orderA = typeof a.sortOrder === "number" ? a.sortOrder : 9999;
            const orderB = typeof b.sortOrder === "number" ? b.sortOrder : 9999;
            return orderA - orderB;
          });
          if (fetched.length > 0) {
            setExecomMembers(fetched);
          }
        }
      } catch (err) {
        console.warn("Using default Execom team:", err);
      }

      try {
        const q = query(collection(db, "leaderboard"), orderBy("points", "desc"), limit(4));
        const leadSnap = await getDocs(q);
        if (!leadSnap.empty) {
          const fetchedLead: Contributor[] = leadSnap.docs.map((d, idx) => {
            const data = d.data();
            return {
              rank: idx + 1,
              name: data.name || "Student Builder",
              dept: data.department || "AJCE '26",
              points: Number(data.points) || 1000,
              badge:
                Array.isArray(data.badges) && data.badges.length > 0
                  ? data.badges[0]
                  : "Active Innovator",
              dotColor:
                idx === 0
                  ? "#0078FE"
                  : idx === 1
                  ? "#1BC96F"
                  : idx === 2
                  ? "#FEE048"
                  : "#EF2E2D",
              streak: Number(data.streakDays) || 7,
            };
          });
          if (fetchedLead.length > 0) {
            setContributors(fetchedLead);
          }
        }
      } catch (err) {
        console.warn("Using curated contributors:", err);
      }
    };

    fetchCommunityData();
  }, []);

  // GSAP ScrollTrigger animations (Impact Numbers count-up, Split cards, Execom stagger)
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // 1. Impact Numbers strip stagger + count-up
      gsap.from(".impact-stat-card", {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: impactRef.current,
          start: "top 82%",
          once: true,
        },
      });

      gsap.utils.toArray<HTMLElement>(".impact-counter").forEach((el) => {
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || "";
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: impactRef.current,
            start: "top 82%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val).toLocaleString()}${suffix}`;
          },
        });
      });

      // 2. Community header & split cards
      gsap.from(".community-split-card", {
        y: 34,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: splitRef.current,
          start: "top 80%",
          once: true,
        },
      });

      // 3. Execom 4-col stagger
      gsap.from(".execom-card-item", {
        y: 32,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: execomGridRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // GSAP fade/slide on tab switch
  useEffect(() => {
    if (prefersReducedMotion() || !listRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".leaderboard-row",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.05, ease: "power2.out", clearProps: "transform" }
      );
    }, listRef);
    return () => ctx.revert();
  }, [activeTab]);

  const handleCheer = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { x, y },
        colors: ["#0078FE", "#EF2E2D", "#FEE048", "#1BC96F"],
        disableForReducedMotion: true,
      });
    } catch {
      // fallback
    }

    setCheers((prev) => ({
      ...prev,
      [name]: (prev[name] || 0) + 1,
    }));
  };

  return (
    <section
      ref={rootRef}
      className="relative w-full bg-transparent py-[clamp(4.5rem,9vw,8rem)] px-5 sm:px-8 lg:px-12 select-none"
    >
      <div className="max-w-[1440px] mx-auto space-y-24 sm:space-y-32">
        {/* 1. IMPACT NUMBERS STRIP */}
        <div className="space-y-10 sm:space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#52525B] font-semibold">
                03 // Community Impact
              </div>
              <h2 className="text-[42px] sm:text-[60px] md:text-[72px] font-bold tracking-[-0.04em] text-[#010203] leading-[1.05]">
                Real Builders. Real Code.
              </h2>
            </div>
            <p className="text-[16px] sm:text-[18px] font-normal text-[#52525B] max-w-md leading-relaxed">
              Our campus community ranks among the most active developer chapters in Kerala. Earn badges, build portfolio solutions, and celebrate peer milestones.
            </p>
          </div>

          <div
            ref={impactRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
          >
            {IMPACT_NUMBERS.map((item) => (
              <div
                key={item.label}
                className={`impact-stat-card card-interactive rounded-[2rem] border p-7 sm:p-8 flex flex-col justify-between min-h-[180px] shadow-sm ${item.bg}`}
              >
                <div
                  className="impact-counter text-[42px] sm:text-[50px] font-black tracking-[-0.04em] leading-none tabular-nums"
                  data-target={item.value}
                  data-suffix={item.suffix}
                >
                  {item.value.toLocaleString()}
                  {item.suffix}
                </div>
                <div className="pt-6">
                  <div className="text-[17px] font-bold tracking-tight">{item.label}</div>
                  <div className={`text-xs sm:text-[13px] mt-1 font-medium ${item.subClass}`}>
                    {item.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. 2-COLUMN SPLIT: Leaderboard (Left) + Credential & Solution Challenge (Right) */}
        <div ref={splitRef} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* LEFT: ARENA LEADERBOARD CARD */}
          <div className="community-split-card lg:col-span-7 rounded-[2.5rem] bg-[#FFFFFF] border border-[#010203]/12 p-6 sm:p-8 lg:p-10 flex flex-col justify-between shadow-sm">
            <div className="space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-[26px] sm:text-[34px] font-bold text-[#010203] tracking-[-0.03em]">
                    Chapter Leaderboard
                  </h3>
                </div>

                {/* Interactive Highlights Pill Selector */}
                <div className="flex items-center bg-[#F7F8FA] p-1 rounded-[50px] border border-[#010203]/12 self-start sm:self-auto overflow-x-auto no-scrollbar shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab("xp")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                      activeTab === "xp"
                        ? "bg-[#FFFFFF] text-[#010203] shadow-xs"
                        : "text-[#52525B] hover:text-[#010203]"
                    }`}
                  >
                    Top XP ⚡
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("streaks")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                      activeTab === "streaks"
                        ? "bg-[#FFFFFF] text-[#010203] shadow-xs"
                        : "text-[#52525B] hover:text-[#010203]"
                    }`}
                  >
                    Streaks 🔥
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("badges")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                      activeTab === "badges"
                        ? "bg-[#FFFFFF] text-[#010203] shadow-xs"
                        : "text-[#52525B] hover:text-[#010203]"
                    }`}
                  >
                    Badges 🎖️
                  </button>
                </div>
              </div>

              {/* Contributor List with Interactive Cheer */}
              <div ref={listRef} className="space-y-3.5 pt-2">
                {contributors.map((c) => (
                  <div
                    key={c.name}
                    className="leaderboard-row flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-4 sm:p-5 rounded-[1.5rem] bg-[#F7F8FA] hover:bg-[#010203]/[0.03] border border-[#010203]/10 transition-colors group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#FFFFFF] text-[#010203] font-mono text-xs font-bold flex items-center justify-center border border-[#010203]/12 shadow-2xs shrink-0">
                        0{c.rank}
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-[16px] font-bold text-[#010203] group-hover:text-[#0078FE] transition truncate">
                          {c.name}
                        </h4>
                        <span className="text-xs text-[#52525B] font-medium block truncate">
                          {c.dept} •{" "}
                          {activeTab === "streaks" ? `${c.streak} Day Streak 🔥` : c.badge}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-auto">
                      <span className="font-mono text-sm font-bold text-[#010203] tabular-nums">
                        {c.points} pts
                      </span>

                      <button
                        type="button"
                        onClick={(e) => handleCheer(c.name, e)}
                        className="px-3 py-1.5 rounded-full bg-[#FFFFFF] hover:bg-[#1BC96F] hover:text-[#010203] border border-[#010203]/12 text-xs font-semibold text-[#010203] transition active:scale-95 cursor-pointer shadow-xs"
                        title="Cheer this student!"
                      >
                        👏 {cheers[c.name] || 0}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Card Action */}
            <div className="pt-8 mt-8 border-t border-[#010203]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <Link
                href="/leaderboard"
                className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-[50px] bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 hover:border-[#010203]/30 text-[#010203] text-[15px] font-bold transition-all duration-300 hover:-translate-y-[1px] active:scale-95 shadow-2xs w-fit"
              >
                <span>View Full Standings & Simulator</span>
                <span className="w-2 h-2 rounded-full bg-[#1BC96F] action-dot-expand" />
              </Link>
              <span className="text-xs font-mono text-[#52525B] font-semibold">
                Live Community Standings
              </span>
            </div>
          </div>

          {/* RIGHT: CREDENTIALS & SOLUTION CHALLENGE CARDS */}
          <div className="lg:col-span-5 flex flex-col gap-8 lg:gap-10">
            {/* CARD 1: VERIFIED SKILL BADGES */}
            <div className="community-split-card card-interactive rounded-[2.5rem] bg-[#FFFFFF] border border-[#010203]/12 p-7 sm:p-8 flex flex-col justify-between flex-1 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[50px] bg-[#F7F8FA] border border-[#010203]/12 text-xs font-semibold text-[#010203]">
                    <Award className="w-3.5 h-3.5 text-[#0078FE]" />
                    <span>Skill Verification</span>
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0078FE]" />
                </div>

                <h3 className="text-[24px] sm:text-[28px] font-bold text-[#010203] tracking-[-0.03em] leading-snug">
                  Official Google Skill Badges
                </h3>
                <p className="text-[15px] text-[#52525B] leading-relaxed font-normal">
                  Earn verifiable, shareable Google Cloud & AI credentials directly credited to your Google Developer Profile.
                </p>

                <div className="grid grid-cols-2 gap-3.5 pt-2">
                  <div className="p-4 rounded-[1.25rem] bg-[#F7F8FA] border border-[#010203]/10">
                    <div className="text-[22px] font-bold text-[#010203] tabular-nums">120+</div>
                    <div className="text-xs text-[#52525B] font-medium">Cloud Badges Issued</div>
                  </div>
                  <div className="p-4 rounded-[1.25rem] bg-[#F7F8FA] border border-[#010203]/10">
                    <div className="text-[22px] font-bold text-[#010203] tabular-nums">98%</div>
                    <div className="text-xs text-[#52525B] font-medium">Lab Completion Rate</div>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#010203]/10 flex items-center justify-between">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 text-[15px] font-bold text-[#010203] pb-0.5 border-b border-[#010203]/25 hover:border-[#0078FE] hover:text-[#0078FE] transition-colors"
                >
                  <span>Explore Study Jams</span>
                  <ArrowUpRight className="w-4 h-4 text-[#52525B]" />
                </Link>
              </div>
            </div>

            {/* CARD 2: GOOGLE SOLUTION CHALLENGE */}
            <div className="community-split-card card-interactive rounded-[2.5rem] bg-[#FFFFFF] border border-[#010203]/12 p-7 sm:p-8 flex flex-col justify-between flex-1 shadow-sm">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[50px] bg-[#F7F8FA] border border-[#010203]/12 text-xs font-semibold text-[#010203]">
                    <Users className="w-3.5 h-3.5 text-[#1BC96F]" />
                    <span>Global Competition</span>
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1BC96F]" />
                </div>

                <h3 className="text-[24px] sm:text-[28px] font-bold text-[#010203] tracking-[-0.03em] leading-snug">
                  UN Solution Challenge 2026
                </h3>
                <p className="text-[15px] text-[#52525B] leading-relaxed font-normal">
                  Join cross-department teams solving one of the 17 UN Sustainable Development Goals using Google Cloud, Flutter, and Vertex AI.
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#010203]/10 flex items-center justify-between gap-3">
                <Link
                  href="/programs"
                  className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-[50px] bg-[#EF2E2D] hover:bg-[#D92625] text-[#FFFFFF] text-[14px] font-bold transition-all duration-300 hover:-translate-y-[1px] active:scale-95 shadow-md shadow-[#EF2E2D]/20"
                >
                  <span>Submit Your Team</span>
                  <span className="w-2 h-2 rounded-full bg-[#FFFFFF] action-dot-expand" />
                </Link>
                <span className="text-xs font-mono text-[#52525B] font-semibold">
                  Amal Jyothi Chapter
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. EXECOM LEADERSHIP SHOWCASE */}
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
            <div>
              <h2 className="text-[36px] sm:text-[50px] md:text-[60px] font-bold tracking-[-0.04em] text-[#010203] leading-[1.08]">
                Meet the Execom
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-[15px] font-normal text-[#52525B] max-w-xs leading-relaxed hidden sm:block">
                The organizers, track leads, and student innovators driving community initiatives.
              </p>
              <Link
                href="/about#execom"
                className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-[50px] bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 hover:border-[#010203]/30 text-[#010203] text-[15px] font-bold transition-all duration-300 hover:-translate-y-[1px] active:scale-95 shadow-2xs"
              >
                <span>All {execomMembers.length} Leads</span>
                <ArrowUpRight className="w-4 h-4 text-[#52525B] group-hover:text-[#010203] transition-colors" />
              </Link>
            </div>
          </div>

          {/* 4 Featured Google Labs Cards */}
          <div
            ref={execomGridRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8"
          >
            {execomMembers.slice(0, 4).map((member, idx) => (
              <div key={member.username || member.name || idx} className="execom-card-item">
                <GoogleLabsMemberCard member={member} index={idx} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
