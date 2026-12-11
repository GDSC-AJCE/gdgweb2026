"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { 
  Trophy, 
  Flame, 
  Search, 
  ChevronDown, 
  Sparkles, 
  Award, 
  Medal,
  LayoutGrid, 
  ListFilter, 
  X, 
  Sliders,
} from "lucide-react";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { Input } from "@/components/ui/Input";
import { 
  YellowHexagon, 
  BlueWavyRosette, 
  OrangeClover, 
  DaisyStarburst, 
  LimeClover 
} from "@/components/shapes/GoogleLabsShapes";

export interface LeaderboardEntry {
  id: string;
  rank?: number;
  name: string;
  department: string;
  year?: string;
  avatar?: string;
  points: number;
  challengesSolved: number;
  category: "AI & ML" | "Cloud" | "Mobile & Web" | "Open Source";
  season: string;
  badges: string[];
  streakDays?: number;
  bio?: string;
}

const DEFAULT_LEADERBOARD_DATA: LeaderboardEntry[] = [];

const SEASONS = ["Season 2026", "Autumn 2025", "Spring 2025", "All Time"];
const CATEGORIES = ["All Tracks", "AI & ML", "Cloud", "Mobile & Web", "Open Source"];

// Fire celebratory Google-colored confetti
const launchConfetti = (originX = 0.5, originY = 0.5) => {
  try {
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { x: originX, y: originY },
      colors: ["#0078FE", "#1BC96F", "#FEE048", "#EF2E2D"],
      disableForReducedMotion: true,
    });
  } catch {
    // Fallback if canvas is unavailable
  }
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEE048] text-[#010203] text-xs font-mono font-bold">
        <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>#1 Gold</span>
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EF2E2D] text-[#FFFFFF] text-xs font-mono font-bold">
        <Medal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>#2 Silver</span>
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0078FE] text-[#FFFFFF] text-xs font-mono font-bold">
        <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>#3 Bronze</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[#52525B] text-xs font-mono font-bold">
      <span>#{rank}</span>
    </span>
  );
}

export default function LeaderboardTable() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [selectedSeason, setSelectedSeason] = useState("Season 2026");
  const [selectedCategory, setSelectedCategory] = useState("All Tracks");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"points" | "solved" | "streak">("points");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  
  // Interactive State: Competitor Modal & Cheers
  const [selectedCompetitor, setSelectedCompetitor] = useState<LeaderboardEntry | null>(null);
  const [cheers, setCheers] = useState<Record<string, number>>({
    "lead-1": 48,
    "lead-2": 39,
    "lead-3": 31,
    "lead-4": 25,
    "lead-5": 19,
    "lead-6": 16,
    "lead-7": 14,
    "lead-8": 11,
  });
  const [floatingCheer, setFloatingCheer] = useState<string | null>(null);

  // Interactive Simulator State
  const [simCodelabs, setSimCodelabs] = useState(6);
  const [simHackathons, setSimHackathons] = useState(2);
  const [simStudyJams, setSimStudyJams] = useState(3);
  const [simStreak, setSimStreak] = useState(7);
  const [showSimulator, setShowSimulator] = useState(false);

  // Auto-default viewMode to "cards" on mobile (<768px)
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setViewMode("cards");
    }
  }, []);

  // Close competitor modal on Escape key
  useEffect(() => {
    if (!selectedCompetitor) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedCompetitor(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCompetitor]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const q = query(collection(db, "leaderboard"), orderBy("points", "desc"), limit(50));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const fetched: LeaderboardEntry[] = snapshot.docs.map((d, index) => {
            const data = d.data();
            return {
              id: d.id,
              rank: index + 1,
              name: data.name || "GDG Hacker",
              department: data.department || "AJCE Student",
              year: data.year || "",
              avatar: data.avatar || data.photoURL || null,
              points: Number(data.points) || 0,
              challengesSolved: Number(data.challengesSolved) || 0,
              category: data.category || "AI & ML",
              season: data.season || "Season 2026",
              badges: Array.isArray(data.badges) ? data.badges : [],
              streakDays: Number(data.streakDays) || 1,
              bio: data.bio || undefined,
            };
          });
          setEntries(fetched);
        }
      } catch (err) {
        // Retain DEFAULT_LEADERBOARD_DATA on offline/placeholder mode
      }
    };

    fetchLeaderboard();
  }, []);

  const handleCheer = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;
      launchConfetti(x, y);
    } else {
      launchConfetti();
    }

    setCheers((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));

    setFloatingCheer(id);
    setTimeout(() => {
      setFloatingCheer(null);
    }, 900);
  };

  // Filter and Sort Entries
  const filteredEntries = entries
    .filter((item) => {
      const matchesSeason = selectedSeason === "All Time" || item.season === selectedSeason;
      const matchesCategory = selectedCategory === "All Tracks" || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.badges.some((b) => b.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesSeason && matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "points") return b.points - a.points;
      if (sortBy === "solved") return b.challengesSolved - a.challengesSolved;
      if (sortBy === "streak") return (b.streakDays || 0) - (a.streakDays || 0);
      return 0;
    });

  const topThree = filteredEntries.slice(0, 3);

  // Dynamic Simulator Calculation
  const simulatedXP = simCodelabs * 50 + simHackathons * 250 + simStudyJams * 120 + simStreak * 15;
  const simulatedRank =
    simulatedXP >= 2800
      ? "Rank #1 Contender 🥇"
      : simulatedXP >= 2200
      ? "Top 3 Podium Contender 🥈"
      : simulatedXP >= 1500
      ? "Top 10 Chapter Finisher 🏆"
      : "Active Rising Innovator 🚀";

  return (
    <div className="space-y-12 select-none">
      
      {/* 1. TOP PODIUM SHOWCASE (3D-Style Layered Pedestals with Cheering & Confetti) */}
      {topThree.length > 0 && (
        <div className="relative">
          {/* Header Title with Organic Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#FEE048]/25 border border-[#FEE048]/50 flex items-center justify-center">
                <Trophy className="w-4 h-4 text-[#010203]" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.03em] text-[#010203]">
                  Podium of Champions
                </h3>
                <p className="text-xs text-[#52525B]">
                  Sprint leaders eligible for exclusive Google Swag Kits and verified credentials
                </p>
              </div>
            </div>

            {/* Quick Celebrate All Button */}
            <button
              type="button"
              onClick={() => {
                launchConfetti(0.5, 0.35);
              }}
              className="self-start sm:self-auto group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-xs font-semibold text-[#010203] transition active:scale-95 shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FEE048]" aria-hidden="true" />
              <span>Shower Confetti</span>
              <span className="w-2 h-2 rounded-full bg-[#1BC96F] action-dot-expand" />
            </button>
          </div>

          {/* Stepped Pedestals (Order: 2nd on Left, 1st in Center elevated, 3rd on Right) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            
            {/* 2nd Place: Silver / GDG Red */}
            {topThree[1] && (
              <motion.div
                role="button"
                tabIndex={0}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                whileHover={{ y: -6 }}
                onClick={() => setSelectedCompetitor(topThree[1])}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedCompetitor(topThree[1]);
                  }
                }}
                className="group relative bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#EF2E2D] rounded-[36px] p-6 sm:p-7 flex flex-col items-center text-center cursor-pointer transition-all duration-300 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078FE]"
              >
                <div className="absolute top-4 right-4">
                  <RankBadge rank={2} />
                </div>

                <div className="relative mt-5 mb-4 group-hover:scale-105 transition">
                  <CreativeProfileAvatar
                    src={topThree[1].avatar}
                    name={topThree[1].name}
                    seed={topThree[1].id || topThree[1].name}
                    size="custom"
                    className="w-18 h-18 sm:w-20 sm:h-20 border-2 border-[#EF2E2D] shadow-xs"
                  />
                  <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-xs flex items-center justify-center shadow-xs">
                    🥈
                  </span>
                </div>

                <h4 className="text-lg font-bold text-[#010203] group-hover:text-[#EF2E2D] transition">
                  {topThree[1].name}
                </h4>
                <p className="text-xs text-[#52525B] mt-0.5">{topThree[1].department}</p>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[11px] font-mono font-medium text-[#010203] mt-3">
                  <Flame className="w-3 h-3 text-[#EF2E2D]" aria-hidden="true" />
                  <span>{topThree[1].streakDays} Day Streak</span>
                </div>

                {/* Stat Badges */}
                <div className="grid grid-cols-2 gap-3 w-full mt-6 pt-5 border-t border-[rgba(1,2,3,0.12)]">
                  <div className="p-2.5 rounded-2xl bg-[#F7F8FA]">
                    <span className="text-[10px] font-mono uppercase text-[#52525B] block">Points</span>
                    <span className="text-lg font-mono font-extrabold text-[#010203]">
                      {topThree[1].points.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[#F7F8FA]">
                    <span className="text-[10px] font-mono uppercase text-[#52525B] block">Solved</span>
                    <span className="text-lg font-mono font-extrabold text-[#010203]">
                      {topThree[1].challengesSolved}
                    </span>
                  </div>
                </div>

                {/* Cheer High-Five Button */}
                <button
                  type="button"
                  onClick={(e) => handleCheer(topThree[1].id, e)}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="mt-5 w-full py-2.5 px-4 rounded-full bg-[#F7F8FA] hover:bg-[#EF2E2D] text-[#010203] hover:text-white border border-[rgba(1,2,3,0.12)] hover:border-transparent text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer relative"
                >
                  <span>👏 Cheer ({cheers[topThree[1].id] || 0})</span>
                  {floatingCheer === topThree[1].id && (
                    <span className="absolute -top-7 text-xs font-bold text-[#EF2E2D] animate-bounce">
                      +1 Cheer! 🎉
                    </span>
                  )}
                </button>
              </motion.div>
            )}

            {/* 1st Place: Gold / GDG Yellow (Elevated Center Card) */}
            {topThree[0] && (
              <motion.div
                role="button"
                tabIndex={0}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                whileHover={{ y: -8 }}
                onClick={() => setSelectedCompetitor(topThree[0])}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedCompetitor(topThree[0]);
                  }
                }}
                className="group relative bg-[#FFFFFF] border-2 border-[#FEE048] rounded-[40px] p-7 sm:p-9 flex flex-col items-center text-center cursor-pointer transition-all duration-300 md:-translate-y-4 shadow-sm z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078FE]"
              >
                {/* Crown Pill */}
                <div className="px-4 py-1.5 rounded-full bg-[#FEE048] text-[#010203] flex items-center gap-1.5 font-mono font-bold text-xs mb-3 shadow-xs">
                  <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>#1 Season Champion 🥇</span>
                </div>

                <div className="relative mb-4 group-hover:scale-105 transition">
                  <CreativeProfileAvatar
                    src={topThree[0].avatar}
                    name={topThree[0].name}
                    seed={topThree[0].id || topThree[0].name}
                    size="custom"
                    className="w-22 h-22 sm:w-26 sm:h-26 border-4 border-[#FEE048] shadow-md"
                  />
                  <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-sm flex items-center justify-center shadow-xs">
                    👑
                  </span>
                </div>

                <h4 className="text-xl sm:text-2xl font-black text-[#010203] tracking-tight">
                  {topThree[0].name}
                </h4>
                <p className="text-xs text-[#52525B] mt-1">{topThree[0].department}</p>

                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FEE048]/25 border border-[#FEE048]/60 text-xs font-mono font-bold text-[#010203] mt-3">
                  <Flame className="w-3.5 h-3.5 text-[#EF2E2D] fill-[#EF2E2D]" aria-hidden="true" />
                  <span>{topThree[0].streakDays} Day Streak! 🔥</span>
                </div>

                {/* Primary Stats */}
                <div className="grid grid-cols-2 gap-3.5 w-full mt-6 pt-5 border-t border-[rgba(1,2,3,0.12)]">
                  <div className="p-3 rounded-2xl bg-[#F7F8FA]">
                    <span className="text-[10px] font-mono uppercase text-[#52525B] block font-semibold">Total XP</span>
                    <span className="text-2xl font-mono font-black text-[#010203]">
                      {topThree[0].points.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F7F8FA]">
                    <span className="text-[10px] font-mono uppercase text-[#52525B] block font-semibold">Sprints Solved</span>
                    <span className="text-2xl font-mono font-black text-[#010203]">
                      {topThree[0].challengesSolved}
                    </span>
                  </div>
                </div>

                {/* Cheer High-Five Button */}
                <button
                  type="button"
                  onClick={(e) => handleCheer(topThree[0].id, e)}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="mt-6 w-full py-3 px-5 rounded-full bg-[#010203] hover:bg-[#0078FE] text-[#FFFFFF] text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer relative shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FEE048]" aria-hidden="true" />
                  <span>Send Champion High-Five ({cheers[topThree[0].id] || 0})</span>
                  {floatingCheer === topThree[0].id && (
                    <span className="absolute -top-8 text-xs font-bold text-[#FEE048] animate-bounce">
                      +1 Champion High-Five! 🚀
                    </span>
                  )}
                </button>
              </motion.div>
            )}

            {/* 3rd Place: Bronze / GDG Blue */}
            {topThree[2] && (
              <motion.div
                role="button"
                tabIndex={0}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                whileHover={{ y: -6 }}
                onClick={() => setSelectedCompetitor(topThree[2])}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedCompetitor(topThree[2]);
                  }
                }}
                className="group relative bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#0078FE] rounded-[36px] p-6 sm:p-7 flex flex-col items-center text-center cursor-pointer transition-all duration-300 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078FE]"
              >
                <div className="absolute top-4 right-4">
                  <RankBadge rank={3} />
                </div>

                <div className="relative mt-5 mb-4 group-hover:scale-105 transition">
                  <CreativeProfileAvatar
                    src={topThree[2].avatar}
                    name={topThree[2].name}
                    seed={topThree[2].id || topThree[2].name}
                    size="custom"
                    className="w-18 h-18 sm:w-20 sm:h-20 border-2 border-[#0078FE] shadow-xs"
                  />
                  <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-xs flex items-center justify-center shadow-xs">
                    🥉
                  </span>
                </div>

                <h4 className="text-lg font-bold text-[#010203] group-hover:text-[#0078FE] transition">
                  {topThree[2].name}
                </h4>
                <p className="text-xs text-[#52525B] mt-0.5">{topThree[2].department}</p>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[11px] font-mono font-medium text-[#010203] mt-3">
                  <Flame className="w-3 h-3 text-[#0078FE]" aria-hidden="true" />
                  <span>{topThree[2].streakDays} Day Streak</span>
                </div>

                {/* Stat Badges */}
                <div className="grid grid-cols-2 gap-3 w-full mt-6 pt-5 border-t border-[rgba(1,2,3,0.12)]">
                  <div className="p-2.5 rounded-2xl bg-[#F7F8FA]">
                    <span className="text-[10px] font-mono uppercase text-[#52525B] block">Points</span>
                    <span className="text-lg font-mono font-extrabold text-[#010203]">
                      {topThree[2].points.toLocaleString()}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-[#F7F8FA]">
                    <span className="text-[10px] font-mono uppercase text-[#52525B] block">Solved</span>
                    <span className="text-lg font-mono font-extrabold text-[#010203]">
                      {topThree[2].challengesSolved}
                    </span>
                  </div>
                </div>

                {/* Cheer High-Five Button */}
                <button
                  type="button"
                  onClick={(e) => handleCheer(topThree[2].id, e)}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="mt-5 w-full py-2.5 px-4 rounded-full bg-[#F7F8FA] hover:bg-[#0078FE] text-[#010203] hover:text-white border border-[rgba(1,2,3,0.12)] hover:border-transparent text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer relative"
                >
                  <span>👏 Cheer ({cheers[topThree[2].id] || 0})</span>
                  {floatingCheer === topThree[2].id && (
                    <span className="absolute -top-7 text-xs font-bold text-[#0078FE] animate-bounce">
                      +1 Cheer! ⚡
                    </span>
                  )}
                </button>
              </motion.div>
            )}

          </div>
        </div>
      )}

      {/* 2. CONTROLS BAR: Category Pills, Season Dropdown, Search, Sort & View Modes */}
      <div className="bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] p-5 sm:p-6 rounded-[36px] space-y-4 shadow-xs">

        {/* Row 1: Filter pills + right-side controls (selects & view toggle) */}
        <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
          
          {/* Track Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center h-8 px-3.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap flex-shrink-0 ${
                  selectedCategory === cat
                    ? "bg-[#010203] text-[#FFFFFF] shadow-xs"
                    : "bg-[#F7F8FA] text-[#010203] hover:bg-[#010203]/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Right controls: Season, Sort, View toggle — all h-8 */}
          <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
            
            {/* Season Selector */}
            <div className="relative inline-flex items-center">
              <select
                aria-label="Filter by season"
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(e.target.value)}
                className="appearance-none inline-flex items-center h-8 bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[#010203] text-xs font-semibold pl-3.5 pr-8 rounded-full focus:outline-none focus:border-[#0078FE] cursor-pointer leading-none"
              >
                {SEASONS.map((s) => (
                  <option key={s} value={s} className="bg-white text-[#010203]">{s}</option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-[#52525B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>

            {/* Sort Selector */}
            <div className="relative inline-flex items-center">
              <select
                aria-label="Sort leaderboard"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "points" | "solved" | "streak")}
                className="appearance-none inline-flex items-center h-8 bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[#010203] text-xs font-semibold pl-3.5 pr-8 rounded-full focus:outline-none focus:border-[#0078FE] cursor-pointer leading-none"
              >
                <option value="points">Sort: XP</option>
                <option value="solved">Sort: Solved</option>
                <option value="streak">Sort: Streak</option>
              </select>
              <ChevronDown className="w-3 h-3 text-[#52525B] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            </div>

            {/* View Mode Toggle */}
            <div className="inline-flex items-center h-8 bg-[#F7F8FA] px-0.5 rounded-full border border-[rgba(1,2,3,0.12)] gap-0.5">
              <button
                type="button"
                aria-label="Table view"
                aria-pressed={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`h-7 w-7 inline-flex items-center justify-center rounded-full transition cursor-pointer ${
                  viewMode === "table" ? "bg-[#FFFFFF] text-[#010203] shadow-xs" : "text-[#52525B] hover:text-[#010203]"
                }`}
                title="Table View"
              >
                <ListFilter className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Cards view"
                aria-pressed={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`h-7 w-7 inline-flex items-center justify-center rounded-full transition cursor-pointer ${
                  viewMode === "cards" ? "bg-[#FFFFFF] text-[#010203] shadow-xs" : "text-[#52525B] hover:text-[#010203]"
                }`}
                title="Bento Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

          </div>
        </div>

        {/* Row 2: Search Input — icon always vertically centred */}
        <div className="relative flex items-center w-full">
          <Search className="w-4 h-4 text-[#52525B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" aria-hidden="true" />
          <Input
            type="text"
            aria-label="Search competitors"
            placeholder="Search by student name, department, or badge (e.g. Gemini, CSE, Flutter)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full h-11 bg-[#FFFFFF] border-[rgba(1,2,3,0.12)] text-[#010203] text-xs pl-10 ${searchQuery ? "pr-9" : "pr-4"} rounded-xl transition placeholder-[#52525B] shadow-xs`}
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#52525B] hover:bg-[#010203] text-white flex items-center justify-center text-xs transition cursor-pointer"
              title="Clear search"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* 3. LEADERBOARD DISPLAY: TABLE VIEW OR BENTO CARDS VIEW */}
      {viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] overflow-hidden shadow-xs">
          <div className="p-6 border-b border-[rgba(1,2,3,0.12)] flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#010203] tracking-tight">
                All Chapter Standings
              </h3>
              <p className="text-xs text-[#52525B] mt-0.5">
                Showing {filteredEntries.length} student competitors in {selectedSeason} • Click any row for profile details
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-[#1BC96F]/10 border border-[#1BC96F]/25 text-[11px] font-mono font-medium text-[#010203] items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#1BC96F] animate-pulse" />
                Live Firestore Active
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[rgba(1,2,3,0.12)] bg-[#F7F8FA] text-[11px] font-mono uppercase text-[#52525B] tracking-wider">
                  <th className="py-4 px-6">Rank</th>
                  <th className="py-4 px-6">Competitor</th>
                  <th className="py-4 px-6">Track</th>
                  <th className="py-4 px-6 text-center">Solved</th>
                  <th className="py-4 px-6">Badges & Accolades</th>
                  <th className="py-4 px-6 text-right">XP Points</th>
                  <th className="py-4 px-6 text-center">Cheer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(1,2,3,0.08)] text-xs">
                {filteredEntries.map((item, index) => {
                  const rankNum = index + 1;
                  return (
                    <tr
                      key={item.id || index}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedCompetitor(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedCompetitor(item);
                        }
                      }}
                      className="hover:bg-[#F7F8FA] transition-colors group cursor-pointer focus-visible:outline-none focus-visible:bg-[#0078FE]/5"
                    >
                      {/* Rank (icon + text + numeric value) */}
                      <td className="py-4 px-6 font-mono font-semibold whitespace-nowrap">
                        <RankBadge rank={rankNum} />
                      </td>

                      {/* Competitor Name & Dept */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <CreativeProfileAvatar
                            src={item.avatar}
                            name={item.name}
                            seed={item.id || item.name}
                            size="custom"
                            className="w-9 h-9 border border-[rgba(1,2,3,0.12)]"
                          />
                          <div>
                            <div className="font-semibold text-[#010203] group-hover:text-[#0078FE] transition flex items-center gap-1.5">
                              {item.name}
                              {item.streakDays && item.streakDays >= 5 && (
                                <span className="flex items-center text-[10px] text-[#EF2E2D] font-mono font-bold bg-[#EF2E2D]/10 px-2 py-0.5 rounded-full">
                                  <Flame className="w-2.5 h-2.5 fill-[#EF2E2D] mr-0.5" aria-hidden="true" />
                                  {item.streakDays}d
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#52525B] block">
                              {item.department}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Track */}
                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full text-[11px] font-mono font-medium bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[#010203]">
                          {item.category}
                        </span>
                      </td>

                      {/* Solved */}
                      <td className="py-4 px-6 text-center font-mono font-bold text-[#010203]">
                        {item.challengesSolved}
                      </td>

                      {/* Badges */}
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {item.badges.slice(0, 2).map((badge, bIdx) => (
                            <span
                              key={bIdx}
                              className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[#010203]"
                            >
                              {badge}
                            </span>
                          ))}
                          {item.badges.length > 2 && (
                            <span className="text-[10px] font-mono font-medium text-[#52525B] self-center">
                              +{item.badges.length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Points */}
                      <td className="py-4 px-6 text-right font-mono font-extrabold text-[#010203] text-sm">
                        {item.points.toLocaleString()}
                      </td>

                      {/* Micro Cheer */}
                      <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={(e) => handleCheer(item.id, e)}
                          onKeyDown={(e) => e.stopPropagation()}
                          className="px-3 py-1 rounded-full bg-[#F7F8FA] hover:bg-[#1BC96F] hover:text-[#010203] border border-[rgba(1,2,3,0.12)] text-[11px] font-mono font-semibold transition active:scale-95 cursor-pointer"
                        >
                          👏 {cheers[item.id] || 0}
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredEntries.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-14 text-center text-[#52525B]">
                      No competitors found matching your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* BENTO CARDS VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEntries.map((item, index) => {
            const rankNum = index + 1;
            return (
              <motion.div
                key={item.id}
                role="button"
                tabIndex={0}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                onClick={() => setSelectedCompetitor(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedCompetitor(item);
                  }
                }}
                className="bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#0078FE] rounded-[32px] p-6 flex flex-col justify-between cursor-pointer transition shadow-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078FE]"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <RankBadge rank={rankNum} />
                    <span className="px-3 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[11px] font-mono font-medium text-[#010203]">
                      {item.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 mb-4">
                    <CreativeProfileAvatar
                      src={item.avatar}
                      name={item.name}
                      seed={item.id || item.name}
                      size="custom"
                      className="w-12 h-12 border border-[rgba(1,2,3,0.12)]"
                    />
                    <div>
                      <h4 className="text-base font-bold text-[#010203] group-hover:text-[#0078FE] transition">
                        {item.name}
                      </h4>
                      <p className="text-xs text-[#52525B]">{item.department}</p>
                    </div>
                  </div>

                  {/* Badges preview */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {item.badges.slice(0, 3).map((b, bIdx) => (
                      <span
                        key={bIdx}
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[#010203]"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Stats & Cheer */}
                <div className="pt-4 border-t border-[rgba(1,2,3,0.12)] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#52525B] block">Points</span>
                    <span className="text-base font-mono font-extrabold text-[#010203]">
                      {item.points.toLocaleString()} pts
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleCheer(item.id, e)}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="px-3.5 py-1.5 rounded-full bg-[#F7F8FA] hover:bg-[#1BC96F] hover:text-[#010203] border border-[rgba(1,2,3,0.12)] text-xs font-mono font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
                  >
                    <span>👏</span>
                    <span>{cheers[item.id] || 0}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
          {filteredEntries.length === 0 && (
            <div className="col-span-full py-14 text-center bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[32px] text-[#52525B] text-sm">
              No competitors found matching your search or filters.
            </div>
          )}
        </div>
      )}

      {/* 4. GAMIFIED "HOW TO CLIMB THE RANKS" INTERACTIVE POINTS SIMULATOR */}
      <div className="bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-xs font-mono font-medium text-[#010203]">
              <Sliders className="w-3.5 h-3.5 text-[#0078FE]" aria-hidden="true" />
              <span>Interactive Points Simulator</span>
            </div>
            <h3 className="text-2xl font-bold tracking-[-0.03em] text-[#010203]">
              Climb the Season Leaderboard
            </h3>
            <p className="text-xs text-[#52525B] max-w-xl leading-relaxed">
              Test how completing Codelabs, Hackathons, and Google Cloud Study Jams will increase your score.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSimulator(!showSimulator)}
            className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#010203] hover:bg-[#0078FE] text-[#FFFFFF] text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
          >
            <span>{showSimulator ? "Hide Simulator" : "Try Simulator"}</span>
            <span className="w-2 h-2 rounded-full bg-[#FEE048] action-dot-expand" />
          </button>
        </div>

        {showSimulator && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.3 }}
            className="space-y-6 pt-4 border-t border-[rgba(1,2,3,0.12)]"
          >
            {/* 4 Simulator Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Codelabs */}
              <div className="p-4 rounded-[24px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#010203]">Codelabs Solved</span>
                  <span className="font-mono font-bold text-[#EF2E2D]">{simCodelabs} (+{simCodelabs * 50} pts)</span>
                </div>
                <input
                  type="range"
                  aria-label="Codelabs Solved"
                  min="0"
                  max="30"
                  value={simCodelabs}
                  onChange={(e) => setSimCodelabs(Number(e.target.value))}
                  className="w-full accent-[#EF2E2D] cursor-pointer"
                />
                <span className="text-[10px] text-[#52525B] block">50 XP earned per verified Codelab</span>
              </div>

              {/* Hackathons */}
              <div className="p-4 rounded-[24px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#010203]">Hackathons Joined</span>
                  <span className="font-mono font-bold text-[#0078FE]">{simHackathons} (+{simHackathons * 250} pts)</span>
                </div>
                <input
                  type="range"
                  aria-label="Hackathons Joined"
                  min="0"
                  max="6"
                  value={simHackathons}
                  onChange={(e) => setSimHackathons(Number(e.target.value))}
                  className="w-full accent-[#0078FE] cursor-pointer"
                />
                <span className="text-[10px] text-[#52525B] block">250 XP for each submission</span>
              </div>

              {/* Study Jams */}
              <div className="p-4 rounded-[24px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#010203]">Cloud Study Jams</span>
                  <span className="font-mono font-bold text-[#1BC96F]">{simStudyJams} (+{simStudyJams * 120} pts)</span>
                </div>
                <input
                  type="range"
                  aria-label="Cloud Study Jams"
                  min="0"
                  max="10"
                  value={simStudyJams}
                  onChange={(e) => setSimStudyJams(Number(e.target.value))}
                  className="w-full accent-[#1BC96F] cursor-pointer"
                />
                <span className="text-[10px] text-[#52525B] block">120 XP per completed lab quest</span>
              </div>

              {/* Streak Days */}
              <div className="p-4 rounded-[24px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#010203]">Daily Streak</span>
                  <span className="font-mono font-bold text-[#010203]">{simStreak}d (+{simStreak * 15} pts)</span>
                </div>
                <input
                  type="range"
                  aria-label="Daily Streak Days"
                  min="0"
                  max="30"
                  value={simStreak}
                  onChange={(e) => setSimStreak(Number(e.target.value))}
                  className="w-full accent-[#FEE048] cursor-pointer"
                />
                <span className="text-[10px] text-[#52525B] block">15 XP per consecutive sprint day</span>
              </div>

            </div>

            {/* Calculated Results Banner (Dark Contrast Island) */}
            <div className="p-6 rounded-[28px] bg-[#010203] text-[#FFFFFF] border border-[rgba(1,2,3,0.12)] flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="w-12 h-12 rounded-2xl bg-[#FEE048] text-[#010203] flex items-center justify-center text-2xl shrink-0">
                  ⚡
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase text-white/60 block">Projected Standing</span>
                  <h4 className="text-xl font-extrabold text-[#FFFFFF]">
                    {simulatedXP.toLocaleString()} XP Points • {simulatedRank}
                  </h4>
                </div>
              </div>

              <a
                href="/programs"
                className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0078FE] hover:bg-[#0078FE]/90 text-[#FFFFFF] text-xs font-semibold transition active:scale-95 shadow-xs"
              >
                <span>Join Active Sprint</span>
                <span className="w-2 h-2 rounded-full bg-[#FEE048] action-dot-expand" />
              </a>
            </div>
          </motion.div>
        )}
      </div>

      {/* 5. INTERACTIVE COMPETITOR PROFILE MODAL */}
      <AnimatePresence>
        {selectedCompetitor && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCompetitor.name} competitor profile`}
            onClick={() => setSelectedCompetitor(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#010203]/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ duration: 0.25 }}
              className="bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] max-w-lg w-full p-7 sm:p-8 space-y-6 relative shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                type="button"
                aria-label="Close competitor profile"
                onClick={() => setSelectedCompetitor(null)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F7F8FA] hover:bg-[#010203] hover:text-white flex items-center justify-center text-[#010203] transition cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* Profile Header */}
              <div className="flex items-center gap-4">
                <CreativeProfileAvatar
                  src={selectedCompetitor.avatar}
                  name={selectedCompetitor.name}
                  seed={selectedCompetitor.id || selectedCompetitor.name}
                  size="custom"
                  className="w-16 h-16 border-2 border-[rgba(1,2,3,0.12)] shadow-xs"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-[#010203]">
                      {selectedCompetitor.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-[10px] font-mono font-bold text-[#0078FE]">
                      {selectedCompetitor.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#52525B] mt-0.5">{selectedCompetitor.department}</p>
                </div>
              </div>

              {/* Bio if available */}
              {selectedCompetitor.bio && (
                <p className="text-xs text-[#52525B] leading-relaxed bg-[#F7F8FA] p-3.5 rounded-2xl border border-[rgba(1,2,3,0.12)]">
                  "{selectedCompetitor.bio}"
                </p>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-[#F7F8FA] text-center">
                  <span className="text-[10px] font-mono uppercase text-[#52525B] block">Total XP</span>
                  <span className="text-lg font-mono font-black text-[#010203]">
                    {selectedCompetitor.points.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F7F8FA] text-center">
                  <span className="text-[10px] font-mono uppercase text-[#52525B] block">Solved</span>
                  <span className="text-lg font-mono font-black text-[#010203]">
                    {selectedCompetitor.challengesSolved}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#F7F8FA] text-center">
                  <span className="text-[10px] font-mono uppercase text-[#52525B] block">Streak</span>
                  <span className="text-lg font-mono font-black text-[#EF2E2D] flex items-center justify-center gap-1">
                    <Flame className="w-3.5 h-3.5 fill-[#EF2E2D]" aria-hidden="true" />
                    {selectedCompetitor.streakDays}d
                  </span>
                </div>
              </div>

              {/* Badges & Accolades */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#010203] block">Earned Badges & Accolades</span>
                <div className="flex flex-wrap gap-2">
                  {selectedCompetitor.badges.map((badge, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-xs font-medium text-[#010203] flex items-center gap-1.5"
                    >
                      <Award className="w-3 h-3 text-[#FEE048]" aria-hidden="true" />
                      <span>{badge}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Cheer Action in Modal */}
              <div className="pt-4 border-t border-[rgba(1,2,3,0.12)] flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => handleCheer(selectedCompetitor.id, e)}
                  className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#010203] hover:bg-[#0078FE] text-white text-xs font-semibold transition active:scale-95 cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FEE048]" aria-hidden="true" />
                  <span>Send Cheer 👏 ({cheers[selectedCompetitor.id] || 0})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedCompetitor(null)}
                  className="px-4 py-2 rounded-full text-xs font-medium text-[#52525B] hover:text-[#010203] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
