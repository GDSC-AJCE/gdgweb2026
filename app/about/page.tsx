"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import GoogleLabsMemberCard from "@/components/cards/GoogleLabsMemberCard";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { GDG_EXECOM_2026, GDG_ALUMNI_2025, GDG_ALUMNI_2024, ExecomMember } from "@/lib/data/TeamData";
import { Button } from "@/components/ui/Button";
import { ArrowUpRight, ChevronRight, Plus, Minus } from "lucide-react";

const FAQS = [
  {
    q: "What is GDSC / GDG on Campus?",
    a: "Google Developer Student Clubs (now Google Developer Groups on Campus) are university-based community groups for students interested in Google developer technologies. Students from all undergraduate or postgraduate programs with an interest in growing as a developer can join.",
  },
  {
    q: "What are the benefits of joining?",
    a: "Professional growth through hands-on technical workshops, study jams, and community leadership, plus network growth with student builders, community organizers, and industry experts.",
  },
  {
    q: "Is it only for students in computer science?",
    a: "No! Students from all programs and departments who are interested in growing as a developer, designer, or builder can join GDG.",
  },
  {
    q: "How do I join GDG AJCE and is it free?",
    a: "You can join GDG AJCE through our official chapter page or WhatsApp community, and it is 100% free of cost.",
  },
];

export default function AboutPage() {
  const { isSectionEnabled } = useSiteVisibility();
  const [activeTab, setActiveTab] = useState<string>("2026");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [coreMembers, setCoreMembers] = useState<ExecomMember[]>(GDG_EXECOM_2026);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const snap = await getDocs(collection(db, "coreProfiles"));
        if (!snap.empty) {
          const fetchedMap = new Map<string, ExecomMember>();
          snap.docs.forEach((d) => {
            const data = d.data();
            const socials = (data.socialLinks as Array<{ platform?: string; url?: string }>) || [];
            const liSocial = socials.find((s) => s.platform?.toLowerCase() === "linkedin")?.url;
            const ghSocial = socials.find((s) => s.platform?.toLowerCase() === "github")?.url;

            const member: ExecomMember = {
              id: d.id,
              name: data.name || "GDG Member",
              role: data.role || "Core Lead",
              team: data.team || undefined,
              track: data.track || "Google Technologies",
              image: data.photoURL || data.avatarUrl || data.image || null,
              username: data.username || d.id,
              dept: data.dept || "CSE",
              year: data.year || "2026",
              email: data.email || undefined,
              linkedin: data.linkedin || liSocial || undefined,
              github: data.github || ghSocial || undefined,
              sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : undefined,
            };

            const key = (member.email || member.username || member.name)
              .toLowerCase()
              .replace(/[^a-z0-9]/g, "");
            if (fetchedMap.has(key)) {
              const existing = fetchedMap.get(key)!;
              fetchedMap.set(key, {
                ...existing,
                ...member,
                id: member.id || existing.id,
                sortOrder:
                  typeof member.sortOrder === "number" ? member.sortOrder : existing.sortOrder,
              });
            } else {
              fetchedMap.set(key, member);
            }
          });

          const merged = Array.from(fetchedMap.values()).map((f) => {
            const local = GDG_EXECOM_2026.find(
              (m) =>
                m.name.toLowerCase() === f.name.toLowerCase() ||
                m.username?.toLowerCase() === f.username?.toLowerCase() ||
                (m.email && f.email && m.email.toLowerCase() === f.email.toLowerCase())
            );
            return local
              ? {
                  ...local,
                  ...f,
                  image: f.image || local.image,
                  linkedin: f.linkedin || local.linkedin,
                  github: f.github || local.github,
                  team: f.team || local.team,
                  role: f.role || local.role,
                  track: f.track || local.track,
                  year: f.year || local.year || "2026",
                  sortOrder: typeof f.sortOrder === "number" ? f.sortOrder : local.sortOrder,
                }
              : f;
          });

          const finalTeam = [...merged];
          GDG_EXECOM_2026.forEach((local) => {
            const localKey = (local.email || local.username || local.name)
              .toLowerCase()
              .replace(/[^a-z0-9]/g, "");
            if (!fetchedMap.has(localKey)) {
              finalTeam.push(local);
            }
          });

          GDG_ALUMNI_2025.forEach((local) => {
            if (
              !finalTeam.some(
                (m) =>
                  m.name.toLowerCase() === local.name.toLowerCase() ||
                  m.username?.toLowerCase() === local.username?.toLowerCase()
              )
            ) {
              finalTeam.push({ ...local, year: "2025" });
            }
          });

          GDG_ALUMNI_2024.forEach((local) => {
            if (
              !finalTeam.some(
                (m) =>
                  m.name.toLowerCase() === local.name.toLowerCase() ||
                  m.username?.toLowerCase() === local.username?.toLowerCase()
              )
            ) {
              finalTeam.push({ ...local, year: "2024" });
            }
          });

          const cleanTeam = finalTeam.filter(
            (m) => (m.email || "").toLowerCase().trim() !== "dsc@amaljyothi.ac.in"
          );

          cleanTeam.sort((a, b) => {
            const orderA = typeof a.sortOrder === "number" ? a.sortOrder : 9999;
            const orderB = typeof b.sortOrder === "number" ? b.sortOrder : 9999;
            if (orderA !== orderB) return orderA - orderB;
            return a.name.localeCompare(b.name);
          });

          if (cleanTeam.length > 0) {
            setCoreMembers(cleanTeam);
          }
        } else {
          const localData = [
            ...GDG_EXECOM_2026.map((m) => ({ ...m, year: "2026" })),
            ...GDG_ALUMNI_2025.map((m) => ({ ...m, year: "2025" })),
            ...GDG_ALUMNI_2024.map((m) => ({ ...m, year: "2024" })),
          ];
          setCoreMembers(localData);
        }
      } catch (err) {
        console.error("Failed to fetch team:", err);
      }
    };
    fetchTeam();
  }, []);

  const cohortYears = Array.from(
    new Set(["2026", "2025", "2024", ...coreMembers.map((m) => m.year || "2026")])
  ).sort((a, b) => b.localeCompare(a));

  const visibleMembers = coreMembers.filter((m) => (m.year || "2026") === activeTab);

  const pillars = [
    {
      index: "01",
      tag: "CONNECT",
      squareColor: "bg-[#2563EB]",
      title: "Meet & Collaborate",
      description:
        "Meet peers across campus who care about craft and developer tools. Every branch and skill level is welcome.",
    },
    {
      index: "02",
      tag: "LEARN",
      squareColor: "bg-[#10B981]",
      title: "Acquire Practical Skills",
      description:
        "Go beyond lecture slides with weekly workshops, cloud study jams, technical talks, and live build sprints.",
    },
    {
      index: "03",
      tag: "GROW",
      squareColor: "bg-[#EF4444]",
      title: "Solve Real Problems",
      description:
        "Ship software for regional communities using Google technologies, grow your network, and mentor fellow builders.",
    },
  ];

  return (
    <PageVisibilityGuard pageId="about">
      <main className="min-h-screen bg-[#f8fafc] text-[#0f172a] relative overflow-hidden pb-28 select-none">
        <section className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
          {/* 1. Hipuku-Inspired Editorial Hero + 3 Fanned Interactive Cards */}
          {isSectionEnabled("about", "hero") && (
            <div
              className="relative mb-24 rounded-[32px] border border-slate-200/80 bg-white/70 px-6 sm:px-12 py-12 sm:py-16 overflow-hidden"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(15, 23, 42, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.035) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                {/* Left: Bold Colored "Hello" + Expressive Editorial Copy */}
                <div className="lg:col-span-6 space-y-6">
                  <motion.h1
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="text-[54px] sm:text-[76px] md:text-[88px] font-black tracking-[-0.045em] leading-[0.9] text-[#0f172a] select-none"
                  >
                    <span>Helloooo</span>
                    <span className="text-[#4285F4]">.</span>
                    <span className="text-[#EA4335]">.</span>
                    <span className="text-[#34A853]">.</span>
                  </motion.h1>

                  <div className="space-y-4 text-lg sm:text-[21px] font-semibold text-[#0f172a] leading-[1.45] tracking-[-0.015em]">
                    <p>
                      We design, build, and ship software together at Amal Jyothi. Most of that is{" "}
                      <Link
                        href="/programs"
                        className="text-[#4285F4] underline decoration-[#4285F4]/50 decoration-2 underline-offset-4 hover:decoration-[#4285F4]"
                      >
                        hands-on codelabs
                      </Link>
                      , the{" "}
                      <Link
                        href="/programs/ongoing"
                        className="text-[#EA4335] underline decoration-[#EA4335]/50 decoration-2 underline-offset-4 hover:decoration-[#EA4335]"
                      >
                        live sprints
                      </Link>{" "}
                      that bring builders together, and the{" "}
                      <Link
                        href="/leaderboard"
                        className="text-[#34A853] underline decoration-[#34A853]/50 decoration-2 underline-offset-4 hover:decoration-[#34A853]"
                      >
                        community
                      </Link>{" "}
                      behind both.
                    </p>
                    <p>
                      Our workshops cover{" "}
                      <span className="text-[#34A853] underline decoration-[#34A853]/40 decoration-2 underline-offset-4">
                        Gemini AI
                      </span>
                      , cloud architecture on{" "}
                      <span className="text-[#4285F4] underline decoration-[#4285F4]/40 decoration-2 underline-offset-4">
                        Google Cloud
                      </span>
                      , and campus moments in our{" "}
                      <Link
                        href="/gallery"
                        className="text-[#EA4335] underline decoration-[#EA4335]/50 decoration-2 underline-offset-4 hover:decoration-[#EA4335]"
                      >
                        chapter gallery
                      </Link>
                      .
                    </p>
                  </div>

                  {/* Curved Hand-Drawn Arrow + Secondary Chapter Note */}
                  <div className="pt-4 flex items-start gap-4">
                    <svg
                      viewBox="0 0 64 40"
                      className="w-12 h-8 text-slate-400 shrink-0 mt-1 hidden sm:block"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M6 6 C 14 26, 38 28, 56 32"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M49 27 L 57 32 L 49 36"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div className="space-y-4">
                      <p className="text-xs sm:text-sm text-[#64748b] leading-relaxed max-w-md font-normal">
                        Google Developer Groups on Campus at Amal Jyothi College of Engineering, Kanjirappally. Open to students from every branch, 100% free.
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href="https://gdsc.community.dev/amal-jyothi-college-of-engineering-kanjirappally"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button className="rounded-full bg-[#0f172a] hover:bg-[#2563EB] text-white px-5 h-9 text-xs font-semibold transition-colors cursor-pointer">
                            <span>Chapter Page</span>
                            <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        </a>
                        <a
                          href="https://chat.whatsapp.com/I283WPrqz0yGAfmqL1Bb8o"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button
                            variant="outline"
                            className="rounded-full border-slate-300 bg-white hover:bg-slate-50 text-[#0f172a] px-5 h-9 text-xs font-semibold cursor-pointer"
                          >
                            Join WhatsApp
                          </Button>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: 3 Fanned Photo Cards (Connect / Learn / Grow) */}
                <div className="lg:col-span-6 flex items-center justify-center pt-4 lg:pt-0">
                  <div className="relative flex items-center justify-center w-full max-w-[540px] py-4">
                    {/* Card 1: Connect */}
                    <div className="w-40 sm:w-48 h-56 sm:h-64 rounded-[22px] bg-white border-2 border-[#4285F4]/35 shadow-md p-2 flex flex-col justify-between -rotate-6 -mr-6 hover:rotate-0 hover:-translate-y-2 hover:z-20 transition-all duration-300 overflow-hidden">
                      <div className="relative flex-1 rounded-[16px] overflow-hidden bg-slate-100">
                        <img
                          src="/assets/gallery/gallery-portrait-01.jpg"
                          alt="Connect with GDG AJCE peers"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="pt-2 px-1.5 pb-1 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0f172a]">Connect</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#4285F4]" />
                      </div>
                    </div>

                    {/* Card 2: Learn (Center Elevated) */}
                    <div className="relative z-10 w-44 sm:w-52 h-60 sm:h-72 rounded-[24px] bg-white border-2 border-[#34A853]/45 shadow-xl p-2 flex flex-col justify-between hover:-translate-y-2 transition-all duration-300 overflow-hidden">
                      <div className="relative flex-1 rounded-[18px] overflow-hidden bg-slate-100">
                        <img
                          src="/assets/gallery/gallery-top-01.jpg"
                          alt="Learn at GDG AJCE workshops and keynotes"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="pt-2.5 px-1.5 pb-1 flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-bold text-[#0f172a]">Learn</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#34A853]" />
                      </div>
                    </div>

                    {/* Card 3: Grow */}
                    <div className="w-40 sm:w-48 h-56 sm:h-64 rounded-[22px] bg-white border-2 border-[#EA4335]/35 shadow-md p-2 flex flex-col justify-between rotate-6 -ml-6 hover:rotate-0 hover:-translate-y-2 hover:z-20 transition-all duration-300 overflow-hidden">
                      <div className="relative flex-1 rounded-[16px] overflow-hidden bg-slate-100">
                        <img
                          src="/assets/gallery/gallery-side-02.jpg"
                          alt="Grow through hackathons and sprints"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="pt-2 px-1.5 pb-1 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0f172a]">Grow</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#EA4335]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Team Hierarchy & Showcase */}
          {isSectionEnabled("about", "execom") && (
            <div id="execom" className="mb-24 scroll-mt-24">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-t border-slate-200 pt-8">
                <div className="space-y-1.5 max-w-xl">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#64748b] block">
                    Leadership
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-bold text-[#0f172a] tracking-[-0.035em]">
                    Executive Committee &amp; Leads
                  </h2>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {cohortYears.map((yearKey) => {
                    const label =
                      yearKey === "2026"
                        ? "Cohort 2025-26"
                        : yearKey === "2025"
                        ? "Alumni 2024-25"
                        : yearKey === "2024"
                        ? "Alumni 2023-24"
                        : `Alumni ${parseInt(yearKey, 10) - 1 || yearKey}-${yearKey.slice(-2)}`;
                    const isActive = activeTab === yearKey;
                    return (
                      <Button
                        key={yearKey}
                        type="button"
                        variant={isActive ? "default" : "outline"}
                        onClick={() => setActiveTab(yearKey)}
                        className={`rounded-full px-5 h-9 text-xs font-semibold cursor-pointer ${
                          isActive
                            ? "bg-[#0f172a] hover:bg-slate-800 text-white"
                            : "bg-white border-slate-200 text-[#0f172a] hover:bg-slate-50"
                        }`}
                      >
                        {label}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {visibleMembers.length === 0 ? (
                <div className="p-12 rounded-[24px] bg-white border border-slate-200 text-center space-y-2 max-w-md mx-auto shadow-2xs">
                  <p className="text-sm font-semibold text-[#0f172a]">
                    No profiles found for this cohort
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Past roster records for this cohort will appear here once uploaded.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {visibleMembers.map((member, idx) => (
                    <GoogleLabsMemberCard
                      key={member.id || member.username || idx}
                      member={member}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. Editorial Split FAQ */}
          {isSectionEnabled("about", "faq") && (
            <div className="mb-8 border-t border-slate-200 pt-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                <div className="lg:col-span-4 space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#64748b] block">
                    FAQ
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#0f172a] tracking-[-0.035em] leading-tight">
                    Questions &amp; Answers
                  </h2>
                  <p className="text-sm text-[#64748b] leading-relaxed">
                    Quick answers about joining and participating in GDG on Campus AJCE.
                  </p>
                </div>

                <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
                  {FAQS.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={item.q}>
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                        >
                          <span className="text-base sm:text-lg font-semibold text-[#0f172a] group-hover:text-[#2563EB] transition-colors">
                            {item.q}
                          </span>
                          <span className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center shrink-0 text-[#0f172a] group-hover:border-[#2563EB] transition-colors">
                            {isOpen ? (
                              <Minus className="w-3.5 h-3.5 text-[#2563EB]" />
                            ) : (
                              <Plus className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <p className="pb-5 text-sm sm:text-base text-[#64748b] leading-relaxed pr-10">
                                {item.a}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </PageVisibilityGuard>
  );
}
