"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import GoogleLabsMemberCard from "@/components/cards/GoogleLabsMemberCard";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { GDG_EXECOM_2026, GDG_ALUMNI_2025, GDG_ALUMNI_2024, ExecomMember } from "@/lib/data/TeamData";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowUpRight,
  Users,
  Code2,
  Rocket,
  ChevronDown,
  Mail,
  MapPin,
  Phone,
  Terminal,
  Sparkles,
  Globe,
} from "lucide-react";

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
      step: "01 // CONNECT",
      title: "Meet & Collaborate",
      description:
        "Meet peers across campus who are enthusiastic about developer tools. Everyone is invited, regardless of their academic specialization.",
      icon: Users,
      accentBg: "bg-[#2563EB]/10 text-[#2563EB]",
      stepColor: "text-[#2563EB]",
    },
    {
      step: "02 // LEARN",
      title: "Acquire Practical Skills",
      description:
        "Through hands-on workshops, study jams, technical talks, and project sprints, learn modern tools and ship real software.",
      icon: Code2,
      accentBg: "bg-[#10B981]/10 text-[#10B981]",
      stepColor: "text-[#10B981]",
    },
    {
      step: "03 // GROW",
      title: "Solve Real Problems",
      description:
        "Build impactful solutions for regional communities using Google technologies, expand your network, and mentor fellow builders.",
      icon: Rocket,
      accentBg: "bg-[#EF4444]/10 text-[#EF4444]",
      stepColor: "text-[#EF4444]",
    },
  ];

  return (
    <PageVisibilityGuard pageId="about">
      <main className="min-h-screen bg-[#f8fafc] text-[#0f172a] relative overflow-hidden pb-28 select-none">
        <section className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 sm:pt-16">
          {/* 1. Hero & Who We Are Bento */}
          {isSectionEnabled("about", "hero") && (
            <div className="mb-20 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                {/* Left: Story & Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="lg:col-span-7 space-y-5"
                >
                  <Badge
                    variant="outline"
                    className="font-mono text-[11px] uppercase tracking-wider text-[#2563EB] border-[#2563EB]/30 bg-[#2563EB]/5 px-3 py-1"
                  >
                    GDG on Campus • Amal Jyothi
                  </Badge>

                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#0f172a] tracking-[-0.04em] leading-[1.04]">
                    Build solutions using Google technology.
                  </h1>

                  <p className="text-base sm:text-lg text-[#64748b] leading-relaxed max-w-2xl">
                    We are a student developer community at Amal Jyothi College of Engineering learning together, sharing expertise, and building real-world software across AI, Cloud, Android, Web, and Open Source.
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <a
                      href="https://gdsc.community.dev/amal-jyothi-college-of-engineering-kanjirappally"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button className="rounded-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white px-6 h-11 text-xs sm:text-sm font-semibold cursor-pointer shadow-xs">
                        <span>Official Chapter Page</span>
                        <ArrowUpRight className="w-4 h-4 ml-1.5" />
                      </Button>
                    </a>
                    <a
                      href="https://chat.whatsapp.com/I283WPrqz0yGAfmqL1Bb8o"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="outline"
                        className="rounded-full border-slate-200 bg-white hover:bg-slate-50 text-[#0f172a] px-6 h-11 text-xs sm:text-sm font-semibold cursor-pointer"
                      >
                        Join WhatsApp Community
                      </Button>
                    </a>
                  </div>
                </motion.div>

                {/* Right: 2x2 Chapter Snapshot Bento Grid */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.06 }}
                  className="lg:col-span-5 grid grid-cols-2 gap-3.5 sm:gap-4"
                >
                  <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-2xs space-y-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-lg sm:text-xl font-bold text-[#0f172a]">All Branches</p>
                      <p className="text-xs text-[#64748b] leading-snug mt-0.5">
                        Open to every student developer, designer &amp; builder
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-2xs space-y-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#10B981]/10 text-[#10B981] flex items-center justify-center">
                      <Terminal className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-lg sm:text-xl font-bold text-[#0f172a]">Hands-On Labs</p>
                      <p className="text-xs text-[#64748b] leading-snug mt-0.5">
                        Weekly talks, study jams &amp; project sprints beyond class
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-2xs space-y-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#F59E0B]/10 text-[#F59E0B] flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-lg sm:text-xl font-bold text-[#0f172a]">Google Stack</p>
                      <p className="text-xs text-[#64748b] leading-snug mt-0.5">
                        Gemini AI, Cloud, Firebase, Android &amp; Modern Web
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-[24px] bg-white border border-slate-200 shadow-2xs space-y-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#EF4444]/10 text-[#EF4444] flex items-center justify-center">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-lg sm:text-xl font-bold text-[#0f172a]">100% Free</p>
                      <p className="text-xs text-[#64748b] leading-snug mt-0.5">
                        Community-led learning &amp; global GDG network access
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          )}

          {/* 2. Core Three Pillars */}
          {isSectionEnabled("about", "pillars") && (
            <div className="mb-24">
              <div className="text-center mb-10 space-y-2">
                <h2 className="text-3xl sm:text-4xl font-bold text-[#0f172a] tracking-[-0.03em]">
                  Our Core Pillars
                </h2>
                <p className="text-sm sm:text-base text-[#64748b]">
                  How student developers build and learn at Amal Jyothi
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {pillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.step}
                      className="p-7 sm:p-8 rounded-[28px] bg-white border border-slate-200 shadow-2xs hover:shadow-sm transition-shadow space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-mono font-bold ${pillar.stepColor}`}>
                          {pillar.step}
                        </span>
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${pillar.accentBg}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-[#0f172a] tracking-tight">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-[#64748b] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Team Hierarchy & Showcase */}
          {isSectionEnabled("about", "execom") && (
            <div id="execom" className="mb-24 scroll-mt-24">
              <div className="text-center mb-12 space-y-3">
                <h2 className="text-3xl sm:text-5xl font-bold text-[#0f172a] tracking-[-0.035em]">
                  Executive Committee &amp; Leads
                </h2>
                <p className="text-sm sm:text-base text-[#64748b] max-w-2xl mx-auto">
                  The student organizers, track architects, and community leads driving our workshops and initiatives.
                </p>

                <div className="flex justify-center gap-2 pt-4 flex-wrap">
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
                <div className="p-12 rounded-[28px] bg-white border border-slate-200 text-center space-y-2 max-w-md mx-auto shadow-2xs">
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

          {/* 4. Interactive FAQ Accordion */}
          {isSectionEnabled("about", "faq") && (
            <div className="mb-24 max-w-4xl mx-auto">
              <div className="text-center mb-10 space-y-2">
                <h2 className="text-3xl sm:text-4xl font-bold text-[#0f172a] tracking-[-0.03em]">
                  Frequently Asked Questions
                </h2>
                <p className="text-sm sm:text-base text-[#64748b]">
                  Everything you need to know about joining and building with GDG AJCE
                </p>
              </div>

              <div className="space-y-3">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-[24px] bg-white border border-slate-200 shadow-2xs overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full px-6 sm:px-7 py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 transition-colors"
                      >
                        <span className="text-base sm:text-lg font-semibold text-[#0f172a]">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#64748b] shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#2563EB]" : ""
                          }`}
                        />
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
                            <div className="px-6 sm:px-7 pb-5 pt-1 text-sm text-[#64748b] leading-relaxed border-t border-slate-100">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Chapter Information & Contact Box */}
          {isSectionEnabled("about", "contactBox") && (
            <div className="p-7 sm:p-10 rounded-[28px] bg-white border border-slate-200 shadow-xs max-w-4xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="text-xl sm:text-2xl font-bold text-[#0f172a] tracking-tight">
                  Get in touch with the Chapter
                </h3>
                <div className="space-y-1 text-sm text-[#64748b]">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>Amal Jyothi College of Engineering, Kanjirappally, Kerala, India</span>
                  </p>
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <a
                      href="mailto:dsc@amaljyothi.ac.in"
                      className="inline-flex items-center gap-1.5 text-[#2563EB] font-medium hover:underline"
                    >
                      <Mail className="w-4 h-4" />
                      <span>dsc@amaljyothi.ac.in</span>
                    </a>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-[#64748b]" />
                      <span>+91 9778 130 551</span>
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href="https://www.instagram.com/gdscajce/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    variant="outline"
                    className="rounded-full border-slate-200 bg-white hover:bg-slate-50 text-[#0f172a] px-5 h-10 text-xs font-semibold cursor-pointer"
                  >
                    Instagram
                  </Button>
                </a>
                <a
                  href="https://www.linkedin.com/in/gdsc-amal-jyothi-a74979256/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="rounded-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white px-5 h-10 text-xs font-semibold cursor-pointer">
                    LinkedIn
                  </Button>
                </a>
              </div>
            </div>
          )}
        </section>
      </main>
    </PageVisibilityGuard>
  );
}
