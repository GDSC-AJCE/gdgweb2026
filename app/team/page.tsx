"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import GoogleLabsMemberCard from "@/components/cards/GoogleLabsMemberCard";
import {
  GDG_EXECOM_2026,
  GDG_ALUMNI_2025,
  GDG_ALUMNI_2024,
  type ExecomMember,
} from "@/lib/data/TeamData";
import {
  publicCohortLabel,
  resolveCohortStatus,
  subscribeCohortStatuses,
  cohortRange,
  type CohortStatusMap,
} from "@/lib/execom-cohorts";
import { Button, Badge } from "@/components/ui";
import {
  Users,
  Sparkles,
  Code2,
  Palette,
  Megaphone,
  Settings2,
  ArrowRight,
  Award,
  History,
} from "lucide-react";

const ROLE_OVERVIEW = [
  {
    id: "technical",
    code: "01 // TECHNICAL",
    title: "Technical",
    accent: "#0078FE",
    badgeText: "AI · WEB · CLOUD · ANDROID",
    icon: Code2,
    description:
      "Lead hands-on study jams, build open-source campus tools, and mentor peers across Gemini AI, Next.js, Firebase, Cloud, and Kotlin.",
  },
  {
    id: "design",
    code: "02 // DESIGN",
    title: "Design",
    accent: "#1BC96F",
    badgeText: "UI/UX · SYSTEMS · MOTION",
    icon: Palette,
    description:
      "Shape the visual language of GDG AJCE—crafting event identities, interactive web experiences, Material Design 3 systems, and editorial assets.",
  },
  {
    id: "community",
    code: "03 // COMMUNITY",
    title: "Community",
    accent: "#FEE048",
    badgeText: "OUTREACH · CONTENT · GROWTH",
    icon: Megaphone,
    description:
      "Connect student developers across departments, run campus outreach, curate developer stories, and welcome first-time builders into the chapter.",
  },
  {
    id: "operations",
    code: "04 // OPERATIONS",
    title: "Operations",
    accent: "#EF2E2D",
    badgeText: "EVENTS · LOGISTICS · PARTNERS",
    icon: Settings2,
    description:
      "Orchestrate hackathons, speaker logistics, venue readiness, ticketing verification, and seamless execution for every flagship program.",
  },
] as const;

function isCoordinatorOrMentor(member: ExecomMember): boolean {
  const role = (member.role || "").toLowerCase();
  const team = (member.team || "").toLowerCase();
  return (
    team.includes("leadership") ||
    role.includes("organiser") ||
    role.includes("organizer") ||
    role.includes("lead") ||
    role.includes("coordinator") ||
    role.includes("mentor") ||
    role.includes("faculty") ||
    role.includes("advisor")
  );
}

export default function TeamPage() {
  const [coreMembers, setCoreMembers] = useState<ExecomMember[]>(() => [
    ...GDG_EXECOM_2026.map((m) => ({ ...m, year: m.year || "2026" })),
    ...GDG_ALUMNI_2025.map((m) => ({ ...m, year: "2025" })),
    ...GDG_ALUMNI_2024.map((m) => ({ ...m, year: "2024" })),
  ]);
  const [cohortStatuses, setCohortStatuses] = useState<CohortStatusMap>({});
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>("All");
  const [selectedArchiveYear, setSelectedArchiveYear] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => subscribeCohortStatuses(setCohortStatuses), []);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const snap = await getDocs(collection(db, "coreProfiles"));
        if (!snap.empty) {
          const fetchedMap = new Map<string, ExecomMember>();
          snap.docs.forEach((d) => {
            const data = d.data();
            const socials =
              (data.socialLinks as Array<{ platform?: string; url?: string }>) || [];
            const liSocial = socials.find(
              (s) => s.platform?.toLowerCase() === "linkedin"
            )?.url;
            const ghSocial = socials.find(
              (s) => s.platform?.toLowerCase() === "github"
            )?.url;

            const member: ExecomMember = {
              id: d.id,
              name: data.name || data.displayName || "GDG Member",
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
                  typeof member.sortOrder === "number"
                    ? member.sortOrder
                    : existing.sortOrder,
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
                  sortOrder:
                    typeof f.sortOrder === "number" ? f.sortOrder : local.sortOrder,
                }
              : f;
          });

          const finalTeam = [...merged];
          GDG_EXECOM_2026.forEach((local) => {
            const localKey = (local.email || local.username || local.name)
              .toLowerCase()
              .replace(/[^a-z0-9]/g, "");
            if (!fetchedMap.has(localKey)) {
              finalTeam.push({ ...local, year: local.year || "2026" });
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
        }
      } catch (err) {
        console.error("Failed to fetch team:", err);
      }
    };
    fetchTeam();
  }, []);

  const visibleCohorts = useMemo(() => {
    return Array.from(
      new Set(["2026", "2025", "2024", ...coreMembers.map((m) => m.year || "2026")])
    )
      .filter((y) => resolveCohortStatus(y, cohortStatuses) !== "upcoming")
      .sort((a, b) => b.localeCompare(a));
  }, [coreMembers, cohortStatuses]);

  const currentCohort =
    visibleCohorts.find((y) => resolveCohortStatus(y, cohortStatuses) === "current") ??
    visibleCohorts[0] ??
    "2026";

  const previousCohorts = useMemo(
    () =>
      visibleCohorts.filter(
        (y) => resolveCohortStatus(y, cohortStatuses) === "previous"
      ),
    [visibleCohorts, cohortStatuses]
  );

  const activeArchiveYear =
    selectedArchiveYear && previousCohorts.includes(selectedArchiveYear)
      ? selectedArchiveYear
      : previousCohorts[0] ?? "2025";

  const currentMembers = useMemo(
    () => coreMembers.filter((m) => (m.year || "2026") === currentCohort),
    [coreMembers, currentCohort]
  );

  const coordinatorsAndMentors = useMemo(
    () => currentMembers.filter(isCoordinatorOrMentor),
    [currentMembers]
  );

  const teamFilterOptions = useMemo(() => {
    const teams = Array.from(
      new Set(
        currentMembers
          .map((m) => m.team?.trim())
          .filter((t): t is string => Boolean(t))
      )
    );
    return ["All", ...teams];
  }, [currentMembers]);

  const filteredCoreMembers = useMemo(() => {
    if (selectedTeamFilter === "All") return currentMembers;
    return currentMembers.filter(
      (m) => (m.team || "").toLowerCase() === selectedTeamFilter.toLowerCase()
    );
  }, [currentMembers, selectedTeamFilter]);

  const archiveMembers = useMemo(
    () => coreMembers.filter((m) => (m.year || "2026") === activeArchiveYear),
    [coreMembers, activeArchiveYear]
  );

  useEffect(() => {
    if (prefersReducedMotion() || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".team-hero-item", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".team-mentor-card", {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".team-mentors-section",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".team-role-card", {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".team-roles-grid",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".team-cta-island", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".team-cta-island",
          start: "top 88%",
          once: true,
        },
      });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !mainRef.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".team-core-card");
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 20,
          opacity: 0,
          duration: 0.5,
          stagger: 0.04,
          ease: "power3.out",
          clearProps: "transform",
        });
      }
      ScrollTrigger.refresh();
    }, mainRef);
    return () => ctx.revert();
  }, [selectedTeamFilter, currentMembers.length]);

  return (
    <main
      ref={mainRef}
      className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] relative overflow-hidden pb-28 select-none"
    >
      {/* 1. CURRENT EXECOM HERO */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-[clamp(3rem,6vw,5rem)]">
        <div className="gdg-grid items-end">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 space-y-6">
            <div className="team-hero-item">
              <Badge
                variant="outline"
                className="px-4 py-1.5 bg-[#FFFFFF] border-[rgba(1,2,3,0.12)] text-[#010203] font-mono text-xs uppercase tracking-widest"
              >
                <span className="w-2 h-2 rounded-full bg-[#1BC96F]" />
                <span>EXECOM {cohortRange(currentCohort)} // AMAL JYOTHI</span>
              </Badge>
            </div>

            <h1 className="team-hero-item text-[clamp(2.75rem,7vw,5.75rem)] font-extrabold text-[#010203] tracking-[-0.05em] leading-[0.94]">
              The builders behind GDG on Campus AJCE.
            </h1>

            <p className="team-hero-item text-base sm:text-lg text-[#52525B] leading-relaxed max-w-2xl">
              Student organizers, track leads, designers, and community operators driving workshops, study jams, and open-source engineering across Amal Jyothi College of Engineering.
            </p>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <div className="team-hero-item gdg-box p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#52525B]">
                  ACTIVE ROSTER
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#0078FE]" />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <p className="font-mono text-3xl font-bold text-[#010203]">
                    {currentMembers.length}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#52525B] mt-1">
                    Core Organizers
                  </p>
                </div>
                <div>
                  <p className="font-mono text-3xl font-bold text-[#0078FE]">
                    {coordinatorsAndMentors.length}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#52525B] mt-1">
                    Leads & Mentors
                  </p>
                </div>
              </div>
              <div className="pt-2 flex flex-wrap gap-2.5">
                <Button asChild variant="google" size="sm">
                  <Link href="#core-team">
                    Explore Roster <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/about">About Chapter</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COORDINATORS & MENTORS SECTION */}
      {coordinatorsAndMentors.length > 0 && (
        <section className="team-mentors-section relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(2.5rem,5vw,4.5rem)]">
          <div className="rounded-[40px] md:rounded-[52px] bg-[#010203] text-white p-6 sm:p-10 lg:p-14 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] uppercase tracking-widest text-[#FEE048]">
                  <Award className="w-3.5 h-3.5" />
                  <span>COORDINATORS & TRACK MENTORS</span>
                </div>
                <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.04em] leading-tight">
                  Chapter Leadership & Leads
                </h2>
              </div>
              <p className="text-sm sm:text-base text-white/70 max-w-md">
                Organizers and domain leads mentoring student squads, coordinating curriculum, and steering campus initiatives.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {coordinatorsAndMentors.map((member, idx) => (
                <div key={member.id || member.username || idx} className="team-mentor-card">
                  <GoogleLabsMemberCard member={member} index={idx} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. CORE TEAM GRID */}
      <section
        id="core-team"
        className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3.5rem,7vw,6rem)] scroll-mt-24"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#0078FE] font-semibold">
              <Users className="w-4 h-4" />
              <span>FULL EXECUTIVE COMMITTEE // {cohortRange(currentCohort)}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold text-[#010203] tracking-[-0.04em]">
              Core Team Directory
            </h2>
          </div>

          {/* Team Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {teamFilterOptions.map((teamName) => {
              const active = selectedTeamFilter === teamName;
              return (
                <Button
                  key={teamName}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  onClick={() => setSelectedTeamFilter(teamName)}
                  className={
                    active
                      ? "bg-[#010203] text-white hover:bg-[#010203]/90"
                      : "bg-[#FFFFFF] border-[rgba(1,2,3,0.12)] text-[#010203] hover:bg-[#F7F8FA]"
                  }
                >
                  {teamName}
                </Button>
              );
            })}
          </div>
        </div>

        {filteredCoreMembers.length === 0 ? (
          <div className="gdg-box p-12 text-center space-y-2 max-w-md mx-auto">
            <p className="text-base font-bold text-[#010203]">No members in this filter</p>
            <p className="text-sm text-[#52525B]">
              Try selecting another team track to view active organizers.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-7">
            {filteredCoreMembers.map((member, idx) => (
              <div
                key={member.id || member.username || `${member.name}-${idx}`}
                className="team-core-card"
              >
                <GoogleLabsMemberCard member={member} index={idx} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. MEMBER ROLES OVERVIEW */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vw,5rem)]">
        <div className="space-y-3 mb-10">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
            CHAPTER STRUCTURE
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold text-[#010203] tracking-[-0.04em]">
            How Our Core Roles Operate
          </h2>
        </div>

        <div className="team-roles-grid gdg-grid">
          {ROLE_OVERVIEW.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.id}
                className="team-role-card col-span-4 md:col-span-4 lg:col-span-6 gdg-box p-7 sm:p-9 flex flex-col justify-between gap-6 hover:border-[#010203]/30 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className="font-mono text-xs font-bold tracking-widest"
                      style={{ color: role.accent === "#FEE048" ? "#010203" : role.accent }}
                    >
                      {role.code}
                    </span>
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center border border-[rgba(1,2,3,0.12)]"
                      style={{ backgroundColor: `${role.accent}18` }}
                    >
                      <Icon
                        className="w-5 h-5"
                        style={{ color: role.accent === "#FEE048" ? "#010203" : role.accent }}
                      />
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-[#010203] tracking-[-0.03em]">
                    {role.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
                    {role.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[rgba(1,2,3,0.08)] flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
                    {role.badgeText}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: role.accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. PREVIOUS TEAMS ARCHIVE */}
      {previousCohorts.length > 0 && (
        <section
          id="archive"
          className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-[clamp(3rem,6vw,5rem)]"
        >
          <div className="gdg-box p-7 sm:p-10 lg:p-12 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#52525B]">
                  <History className="w-4 h-4 text-[#1BC96F]" />
                  <span>ALUMNI & LEGACY COHORTS</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#010203] tracking-[-0.04em]">
                  Previous Teams Archive
                </h2>
                <p className="text-sm sm:text-base text-[#52525B] max-w-xl">
                  Honoring the past executive committees who established and scaled GDG on Campus at Amal Jyothi.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {previousCohorts.map((yearKey) => {
                  const status = resolveCohortStatus(yearKey, cohortStatuses);
                  const label = publicCohortLabel(yearKey, status);
                  const isActive = activeArchiveYear === yearKey;
                  return (
                    <Button
                      key={yearKey}
                      type="button"
                      size="sm"
                      variant={isActive ? "default" : "outline"}
                      onClick={() => setSelectedArchiveYear(yearKey)}
                      className={
                        isActive
                          ? "bg-[#010203] text-white hover:bg-[#010203]/90"
                          : "bg-[#FFFFFF] border-[rgba(1,2,3,0.12)] text-[#010203]"
                      }
                    >
                      {label}
                    </Button>
                  );
                })}
              </div>
            </div>

            {archiveMembers.length === 0 ? (
              <div className="rounded-[24px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] p-10 text-center space-y-2">
                <p className="font-mono text-xs uppercase tracking-widest text-[#52525B]">
                  ARCHIVE // {cohortRange(activeArchiveYear)}
                </p>
                <p className="text-base font-bold text-[#010203]">
                  Alumni roster records are being indexed
                </p>
                <p className="text-sm text-[#52525B] max-w-md mx-auto">
                  Profiles for the {cohortRange(activeArchiveYear)} cohort will appear here as soon as they are published from the Execom archive.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {archiveMembers.map((member, idx) => (
                  <GoogleLabsMemberCard
                    key={member.id || member.username || idx}
                    member={member}
                    index={idx}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. JOIN-THE-TEAM CTA */}
      <section className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="team-cta-island rounded-[40px] md:rounded-[56px] bg-[#010203] text-white p-8 sm:p-14 lg:p-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] uppercase tracking-widest text-[#1BC96F]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CALL FOR BUILDERS & ORGANIZERS</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.04em] leading-[1.02]">
              Ready to help lead the next cohort at AJCE?
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Whether you write systems code, craft interfaces, organize events, or mentor peers, there is a place for you on the GDG AJCE Execom.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Button asChild variant="google" size="lg">
              <Link href="/execom">
                Execom Portal <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:border-white/30"
            >
              <Link href="/contact">Contact Chapter</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
