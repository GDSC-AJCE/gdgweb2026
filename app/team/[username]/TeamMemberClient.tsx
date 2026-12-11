"use client";

import React, { useState, useEffect, useRef } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, query, where, collection, getDocs, limit } from "firebase/firestore";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import Link from "next/link";
import {
    FaGithub, FaLinkedin, FaInstagram, FaTwitter, FaBehance,
    FaDribbble, FaGlobe, FaYoutube
} from "react-icons/fa";
import {
    ArrowLeft as ArrowLeftIcon,
    Globe as GlobeAltIcon,
    Sparkles as SparklesIcon,
    User as UserCircleIcon
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { Button, Badge } from "@/components/ui";

import {
    SiReact, SiNextdotjs, SiTailwindcss, SiTypescript, SiJavascript,
    SiPython, SiNodedotjs, SiFirebase, SiPostgresql, SiFigma,
    SiDocker, SiPrisma, SiRust, SiGo, SiCplusplus, SiC,
    SiGraphql, SiMongodb, SiGooglecloud, SiFlutter, SiAndroid
} from "react-icons/si";
import LoadingSpinner from "@/components/LoadingSpinner";

const SOCIAL_ICONS: Record<string, { icon: React.ElementType; label: string }> = {
    github: { icon: FaGithub, label: "GitHub" },
    linkedin: { icon: FaLinkedin, label: "LinkedIn" },
    instagram: { icon: FaInstagram, label: "Instagram" },
    twitter: { icon: FaTwitter, label: "Twitter" },
    behance: { icon: FaBehance, label: "Behance" },
    dribbble: { icon: FaDribbble, label: "Dribbble" },
    youtube: { icon: FaYoutube, label: "YouTube" },
};

const TECH_ICONS: Record<string, React.ElementType> = {
    react: SiReact,
    nextjs: SiNextdotjs,
    next: SiNextdotjs,
    tailwind: SiTailwindcss,
    tailwindcss: SiTailwindcss,
    typescript: SiTypescript,
    js: SiJavascript,
    javascript: SiJavascript,
    python: SiPython,
    node: SiNodedotjs,
    nodejs: SiNodedotjs,
    firebase: SiFirebase,
    postgres: SiPostgresql,
    postgresql: SiPostgresql,
    figma: SiFigma,
    docker: SiDocker,
    prisma: SiPrisma,
    rust: SiRust,
    go: SiGo,
    golang: SiGo,
    cpp: SiCplusplus,
    "c++": SiCplusplus,
    c: SiC,
    graphql: SiGraphql,
    mongodb: SiMongodb,
    gcp: SiGooglecloud,
    googlecloud: SiGooglecloud,
    flutter: SiFlutter,
    android: SiAndroid,
};

export default function TeamMemberClient({ username }: { username: string }) {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const mainRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!username) return;
        const fetchProfile = async () => {
            try {
                const q = query(
                    collection(db, "coreProfiles"),
                    where("username", "==", username.toLowerCase().trim()),
                    limit(1)
                );
                const querySnap = await getDocs(q);

                if (!querySnap.empty) {
                    setProfile(querySnap.docs[0].data());
                } else {
                    const directDocRef = doc(db, "coreProfiles", username);
                    const directDocSnap = await getDoc(directDocRef);
                    if (directDocSnap.exists()) {
                        setProfile(directDocSnap.data());
                    }
                }
            } catch (e) {
                console.error("Error fetching profile:", e);
            }
            setLoading(false);
        };
        fetchProfile();
    }, [username]);

    useEffect(() => {
        if (loading || !profile || prefersReducedMotion() || !mainRef.current) return;
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
            tl.from(".profile-header-stagger", {
                y: 22,
                opacity: 0,
                duration: 0.65,
                stagger: 0.08,
                clearProps: "transform",
            })
                .from(
                    ".profile-bio-stagger",
                    {
                        y: 20,
                        opacity: 0,
                        duration: 0.6,
                        stagger: 0.08,
                        clearProps: "transform",
                    },
                    "-=0.35"
                )
                .from(
                    ".profile-sidebar-stagger",
                    {
                        y: 20,
                        opacity: 0,
                        duration: 0.6,
                        stagger: 0.08,
                        clearProps: "transform",
                    },
                    "-=0.45"
                )
                .from(
                    ".profile-projects-stagger",
                    {
                        y: 22,
                        opacity: 0,
                        duration: 0.6,
                        stagger: 0.08,
                        clearProps: "transform",
                    },
                    "-=0.35"
                );
        }, mainRef);
        return () => ctx.revert();
    }, [loading, profile]);

    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    if (loading) {
        return <LoadingSpinner text="Retrieving organizer credentials..." />;
    }

    if (!profile) {
        return (
            <main className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] flex items-center justify-center p-6 relative">
                <div className="gdg-box p-10 sm:p-14 text-center max-w-md w-full space-y-6">
                    <div className="w-20 h-20 mx-auto rounded-3xl bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] flex items-center justify-center">
                        <UserCircleIcon className="w-10 h-10 text-[#52525B]" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.04em] text-[#010203]">
                            Organizer Not Found
                        </h1>
                        <p className="text-[#52525B] text-sm">
                            No Google Developer Groups organizer registered under{" "}
                            <span className="text-[#0078FE] font-mono font-semibold">@{username}</span>
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Button asChild variant="default" size="default" className="bg-[#010203] text-white hover:bg-[#010203]/90">
                            <Link href="/team">
                                <ArrowLeftIcon className="w-4 h-4" /> Back to Team
                            </Link>
                        </Button>
                        <Button asChild variant="outline" size="default">
                            <Link href="/">Home</Link>
                        </Button>
                    </div>
                </div>
            </main>
        );
    }

    const {
        displayName, bio, avatarUrl, bannerUrl, motto,
        socialLinks = [], customLinks = [], batchYears = [],
        cardBgColor, skills, nowSection,
        featuredProjects = [], widgets = []
    } = profile;

    const uname = profile.username || username;
    const accentColor = cardBgColor || "#0078FE";

    const allSocials = [
        ...socialLinks.filter((l: any) => l.platform && l.url).map((l: any) => ({
            icon: SOCIAL_ICONS[l.platform]?.icon || FaGlobe,
            label: SOCIAL_ICONS[l.platform]?.label || l.platform,
            url: l.url,
        })),
        ...customLinks.filter((l: any) => l.url?.trim() && l.label?.trim()).map((l: any) => ({
            icon: FaGlobe, label: l.label, url: l.url,
        })),
    ];

    return (
        <main
            ref={mainRef}
            className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] flex items-start justify-center p-3 pt-24 sm:p-6 sm:pt-32 lg:p-10 lg:pt-36 relative overflow-hidden pb-28"
        >
            <div
                className="relative z-10 w-full max-w-[1360px] rounded-[32px] sm:rounded-[40px] overflow-hidden border border-[rgba(1,2,3,0.12)] bg-[#FFFFFF] shadow-xs group/card"
                onMouseMove={handleMouseMove}
            >
                {/* Dynamic radial glow on cursor */}
                <div
                    className="absolute inset-0 z-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{
                        background: `radial-gradient(640px circle at ${mousePos.x}px ${mousePos.y}px, ${accentColor}14, transparent 50%)`,
                    }}
                />

                {/* Banner Section */}
                <div className="profile-header-stagger relative w-full h-48 sm:h-64 lg:h-72 overflow-hidden z-[2] border-b border-[rgba(1,2,3,0.08)]">
                    {bannerUrl ? (
                        <img
                            src={bannerUrl}
                            alt="Banner"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <div className="w-full h-full bg-[#010203] relative overflow-hidden flex items-center justify-center">
                            {/* GDG 4-color geometric accents in banner */}
                            <div className="absolute inset-0 opacity-30 flex items-center justify-around pointer-events-none">
                                <div className="w-32 h-32 rounded-full bg-[#0078FE] -translate-y-6 blur-md" />
                                <div className="w-40 h-40 rounded-[40px] bg-[#1BC96F] translate-y-8 blur-md" />
                                <div className="w-36 h-36 rounded-full bg-[#FEE048] -translate-y-4 blur-md" />
                                <div className="w-44 h-44 rounded-[50px] bg-[#EF2E2D] translate-y-10 blur-md" />
                            </div>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] via-transparent to-black/15" />
                </div>

                <div className="relative z-10 flex flex-col p-6 sm:p-10 lg:p-14 mt-[-4.25rem] sm:mt-[-5.25rem]">
                    {/* Top Identity bar */}
                    <div className="profile-header-stagger flex flex-col sm:flex-row items-end sm:items-start justify-between gap-6 mb-12">
                        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-6 w-full">
                            <div
                                className="w-32 h-32 sm:w-40 sm:h-40 rounded-[28px] overflow-hidden border-4 shadow-md shrink-0 z-20 relative bg-[#F7F8FA]"
                                style={{ borderColor: accentColor }}
                            >
                                <CreativeProfileAvatar
                                    src={avatarUrl}
                                    name={displayName}
                                    size="custom"
                                    showBorder={false}
                                    className="w-full h-full rounded-2xl"
                                />
                            </div>

                            <div className="flex flex-col gap-2 text-right sm:text-left flex-1 min-w-0">
                                <div className="flex items-center justify-end sm:justify-start gap-3 flex-wrap">
                                    <h1 className="font-extrabold tracking-[-0.04em] text-3xl sm:text-4xl lg:text-5xl truncate text-[#010203]">
                                        {displayName}
                                    </h1>
                                    {batchYears.length > 0 && (
                                        <Badge
                                            variant="outline"
                                            className="font-mono text-[10px] uppercase tracking-widest bg-[#F7F8FA] text-[#010203] border-[rgba(1,2,3,0.12)]"
                                        >
                                            Batch {batchYears[0]}
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex items-center justify-end sm:justify-start gap-3 text-[#52525B] flex-wrap">
                                    <span className="font-mono text-sm tracking-wide text-[#0078FE] font-semibold">
                                        @{uname}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-[rgba(1,2,3,0.2)]" />
                                    <span className="text-xs uppercase font-mono tracking-widest text-[#52525B]">
                                        GDG Organizer & Core
                                    </span>
                                </div>
                                {motto && (
                                    <p className="mt-1 text-sm italic text-[#52525B]">
                                        &ldquo;{motto}&rdquo;
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                            {allSocials.map((social, i) => {
                                const Icon = social.icon;
                                return (
                                    <a
                                        key={i}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-10 h-10 rounded-2xl flex items-center justify-center border border-[rgba(1,2,3,0.12)] bg-[#F7F8FA] hover:bg-[#010203] hover:text-white text-[#010203] transition-all hover:scale-105"
                                        title={social.label}
                                    >
                                        <Icon className="w-4 h-4" />
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    {/* Bio & Information Grid */}
                    <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
                        <div className="flex-1 space-y-8">
                            <div className="profile-bio-stagger p-6 sm:p-8 rounded-[28px] bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] space-y-4">
                                <span className="text-[11px] uppercase tracking-[0.2em] font-mono text-[#52525B] font-bold">
                                    01 // BIOGRAPHY
                                </span>
                                <div className="prose max-w-none text-[#010203] text-sm sm:text-base leading-relaxed">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {bio || "This organizer has not written a public bio yet."}
                                    </ReactMarkdown>
                                </div>
                            </div>

                            {nowSection && (
                                <div className="profile-bio-stagger p-6 sm:p-8 rounded-[28px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] space-y-4">
                                    <div className="flex items-center gap-2">
                                        <SparklesIcon className="w-4 h-4 text-[#FEE048]" />
                                        <span className="text-[11px] uppercase tracking-[0.2em] font-mono text-[#52525B] font-bold">
                                            02 // CURRENT FOCUS & PROJECTS
                                        </span>
                                    </div>
                                    <div className="text-[#010203] text-sm sm:text-base leading-relaxed">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {nowSection}
                                        </ReactMarkdown>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Widgets & Skills */}
                        <div className="w-full lg:w-[380px] shrink-0 space-y-8">
                            {skills && (
                                <div className="profile-sidebar-stagger space-y-3">
                                    <span className="text-[11px] uppercase tracking-[0.2em] font-mono text-[#52525B] font-bold">
                                        EXPERTISE & TECHNOLOGIES
                                    </span>
                                    <div className="flex flex-wrap gap-2.5 p-5 rounded-[28px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)]">
                                        {skills
                                            .split(",")
                                            .map((s: any) => s.trim())
                                            .filter(Boolean)
                                            .map((s: string, idx: number) => {
                                                const normalized = s.toLowerCase().replace(/[^a-z0-9]/g, "");
                                                const Icon = TECH_ICONS[normalized] || TECH_ICONS[s.toLowerCase()];
                                                return (
                                                    <div
                                                        key={idx}
                                                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-xs font-mono text-[#010203]"
                                                    >
                                                        {Icon && <Icon className="w-3.5 h-3.5 text-[#0078FE]" />}
                                                        <span>{s}</span>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                </div>
                            )}

                            {/* Widgets */}
                            {widgets.map((widget: any, i: number) => (
                                <div key={i} className="profile-sidebar-stagger space-y-4">
                                    {widget.type === "quote" && widget.data?.text && (
                                        <div className="p-6 rounded-[28px] bg-[#010203] text-white relative overflow-hidden">
                                            <p className="text-sm font-medium italic text-white/90 mb-3">
                                                &ldquo;{widget.data.text}&rdquo;
                                            </p>
                                            {widget.data.author && (
                                                <p className="text-[11px] font-mono text-[#FEE048] uppercase tracking-widest text-right">
                                                    — {widget.data.author}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {widget.type === "spotify" && widget.data?.url && (
                                        <div className="p-4 rounded-[28px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)]">
                                            <span className="text-[10px] font-mono uppercase tracking-widest text-[#52525B] block mb-2">
                                                Playlist / Theme
                                            </span>
                                            <iframe
                                                style={{ borderRadius: "16px" }}
                                                src={`https://open.spotify.com/embed/${widget.data.url.split(".com/")[1]?.split("?")[0]}?utm_source=generator&theme=0`}
                                                width="100%"
                                                height="152"
                                                frameBorder="0"
                                                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Featured Projects */}
                    {featuredProjects.length > 0 && (
                        <div className="mt-14 pt-10 border-t border-[rgba(1,2,3,0.12)] space-y-6">
                            <div className="profile-projects-stagger flex items-center gap-2">
                                <GlobeAltIcon className="w-4 h-4 text-[#1BC96F]" />
                                <span className="text-[11px] uppercase tracking-[0.2em] font-mono text-[#52525B] font-bold">
                                    FEATURED PROJECTS & OPEN SOURCE
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {featuredProjects.map((proj: any, i: number) => (
                                    <a
                                        key={i}
                                        href={proj.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="profile-projects-stagger group p-5 rounded-[28px] bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] hover:border-[#0078FE] transition-all hover:-translate-y-0.5"
                                    >
                                        {proj.imageUrl && (
                                            <div className="w-full aspect-video rounded-2xl overflow-hidden bg-[#FFFFFF] mb-4 border border-[rgba(1,2,3,0.12)]">
                                                <img
                                                    src={proj.imageUrl}
                                                    alt={proj.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>
                                        )}
                                        <h3 className="font-bold text-[#010203] text-base mb-1 group-hover:text-[#0078FE] transition-colors">
                                            {proj.title}
                                        </h3>
                                        <p className="text-xs sm:text-sm text-[#52525B] line-clamp-2">
                                            {proj.description}
                                        </p>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex items-center justify-between mt-14 pt-6 border-t border-[rgba(1,2,3,0.12)]">
                        <Button asChild variant="outline" size="sm">
                            <Link href="/team">
                                <ArrowLeftIcon className="w-3.5 h-3.5" /> Back to Team
                            </Link>
                        </Button>
                        <Button asChild variant="ghost" size="sm">
                            <Link href="/">GDG AJCE Home</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </main>
    );
}
