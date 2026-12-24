"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Mail, Check } from "lucide-react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import CreativeEventPoster from "@/components/programs/CreativeEventPoster";

interface OngoingEventItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  tag: string;
  date?: string;
  endDate?: string;
  registrationLastDate?: string;
  isOngoing?: boolean;
  status?: string;
  isHidden?: boolean;
  artIndex: number;
  posterUrl?: string;
}

const SHOWCASE_EVENTS: OngoingEventItem[] = [
  {
    id: "solution-challenge-2026",
    slug: "solution-challenge-2026",
    title: "Google Solution Challenge 2026",
    description:
      "Build an impactful project addressing the UN 17 Sustainable Development Goals using Google Cloud, Vertex AI, and Flutter.",
    tag: "GLOBAL INITIATIVE",
    artIndex: 0,
  },
  {
    id: "build-with-ai-sprint",
    slug: "build-with-ai-sprint",
    title: "Build with AI: Gemini & GenAI Sprint",
    description:
      "Hands-on build sprint integrating Gemini 1.5 Pro, function calling, and multimodal agents into real apps.",
    tag: "LIVE SPRINT",
    artIndex: 1,
  },
  {
    id: "cloud-study-jam-bootcamp",
    slug: "cloud-study-jam-bootcamp",
    title: "Cloud Study Jam & Kubernetes Bootcamp",
    description:
      "Earn Google Cloud skill badges, deploy containerized workloads, and master production-grade architecture.",
    tag: "STUDY JAM",
    artIndex: 2,
  },
  {
    id: "android-compose-camp",
    slug: "android-compose-camp",
    title: "Android Compose & Modern Kotlin",
    description:
      "Master modern declarative Android UI with Jetpack Compose, Kotlin Coroutines, and clean architecture.",
    tag: "WORKSHOP",
    artIndex: 3,
  },
];

export default function OngoingEventsSection() {
  const [events, setEvents] = useState<OngoingEventItem[]>(SHOWCASE_EVENTS);
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);

  // Fetch live ongoing events from Firestore
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const now = new Date();

        const liveEvents: OngoingEventItem[] = snapshot.docs
          .map((doc, idx) => {
            const data = doc.data();
            return {
              id: doc.id,
              slug: data.slug || doc.id,
              title: data.title,
              description:
                data.tagline ||
                (data.description ? data.description.substring(0, 95) + "..." : ""),
              tag:
                data.status === "ongoing" || data.isOngoing
                  ? "LIVE NOW"
                  : "REGISTRATION OPEN",
              date: data.date,
              endDate: data.endDate,
              registrationLastDate: data.registrationLastDate,
              isOngoing: data.isOngoing || false,
              status: data.status || "upcoming",
              isHidden: data.isHidden || false,
              artIndex: idx % 4,
              posterUrl: data.posterUrl,
            };
          })
          .filter((event) => {
            if (event.isHidden) return false;
            if (event.isOngoing || event.status === "ongoing" || event.status === "live")
              return true;

            if (event.date) {
              const start = new Date(event.date);
              const end = event.endDate
                ? new Date(event.endDate)
                : new Date(start.getTime() + 86400000);
              if (!isNaN(start.getTime()) && now >= start && now <= end) return true;
            }

            if (event.registrationLastDate) {
              const regEnd = new Date(event.registrationLastDate);
              if (!isNaN(regEnd.getTime()) && now <= regEnd) return true;
            }
            return false;
          });

        if (liveEvents.length > 0) {
          setEvents(liveEvents);
        }
      } catch (err) {
        console.warn("Using curated fallback events:", err);
      }
    };

    fetchEvents();
  }, []);

  // GSAP ScrollTrigger Stagger Entrance
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".events-left-stagger", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top 78%",
          once: true,
        },
      });

      gsap.from(".ongoing-event-card", {
        y: 44,
        scale: 0.96,
        opacity: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: scrollRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [events.length]);

  const handleScroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 374;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setSubscribing(true);
    try {
      await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "homepage_ongoing_events" }),
      });
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 5000);
      setEmail("");
    } catch {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 5000);
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <section
      ref={rootRef}
      className="relative w-full bg-transparent px-3 sm:px-5 py-6 sm:py-10 select-none overflow-hidden"
    >
      <div className="bg-[#010203] text-[#FFFFFF] rounded-[2.5rem] md:rounded-[3.5rem] py-[clamp(4.5rem,9vw,8rem)] px-6 sm:px-10 lg:px-16 max-w-[1440px] mx-auto shadow-xl border border-[#FFFFFF]/10">
        {/* TOP / TWO-COLUMN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* ===================== LEFT COLUMN (HEADLINE & SUBSCRIBE) ===================== */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-10">
            <div className="space-y-6">
              {/* Editorial Label */}
              <div className="events-left-stagger inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/15 text-[11px] font-mono uppercase tracking-[0.14em] text-[#1BC96F] font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#1BC96F] animate-pulse" />
                <span>01 // Live Chapter Sprints</span>
              </div>

              {/* 3-Line Display Headline */}
              <h2 className="events-left-stagger text-[44px] sm:text-[54px] md:text-[62px] font-bold text-[#FFFFFF] leading-[1.02] tracking-[-0.04em]">
                Build <span className="text-[#1BC96F]">Bold.</span>
                <br />
                Code <span className="text-[#0078FE]">Free.</span>
                <br />
                Ship <span className="text-[#FEE048]">Hard.</span>
              </h2>

              {/* Descriptive Paragraph */}
              <p className="events-left-stagger text-[15px] sm:text-[17px] font-normal text-[#FFFFFF]/75 leading-relaxed max-w-md">
                A community where student developers discover tech through building, sprints, and teamwork.
                Our clubs help members grow stronger, more confident, and launch real projects in a collaborative environment.
              </p>
            </div>

            {/* Newsletter / Event Alert Input */}
            <div className="events-left-stagger pt-2 max-w-md">
              <form onSubmit={handleSubscribe} className="relative">
                <div className="flex items-center bg-[#FFFFFF]/10 border border-[#FFFFFF]/15 hover:border-[#FFFFFF]/30 focus-within:border-[#1BC96F] focus-within:ring-2 focus-within:ring-[#1BC96F]/25 rounded-[50px] p-1.5 sm:p-2 transition-all">
                  <div className="pl-3.5 pr-1 text-[#FFFFFF]/50 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    className="h-auto border-0 bg-transparent shadow-none px-2 py-1 text-[14px] sm:text-[15px] text-[#FFFFFF] placeholder:text-[#FFFFFF]/45 focus-visible:ring-0 focus-visible:border-0 font-medium"
                    required
                  />
                  <Button
                    type="submit"
                    disabled={subscribing}
                    className="shrink-0 rounded-[50px] bg-[#1BC96F] hover:bg-[#17b362] text-[#010203] font-bold px-5 sm:px-6 h-10 sm:h-11 text-[13px] sm:text-[14px] shadow-xs"
                  >
                    <span>
                      {subscribing ? "Subscribing..." : subscribed ? "Subscribed!" : "Subscribe"}
                    </span>
                    {subscribed ? (
                      <Check className="w-3.5 h-3.5 text-[#010203]" />
                    ) : subscribing ? (
                      <span className="w-2 h-2 rounded-full bg-[#010203] animate-ping" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-[#010203] transition-all duration-300 group-hover:scale-125" />
                    )}
                  </Button>
                </div>
              </form>

              {/* Quick Link to Master Programs directory */}
              <div className="pt-6">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#FFFFFF]/75 hover:text-[#FEE048] transition-colors group"
                >
                  <span>Explore all active & ongoing sessions</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>
            </div>
          </div>

          {/* ===================== RIGHT COLUMN (CAROUSEL OF CARDS) ===================== */}
          <div className="lg:col-span-7 flex flex-col space-y-5">
            {/* Navigational Controls Header */}
            <div className="flex items-center justify-between px-1 pb-1">
              <span className="text-xs font-mono text-[#FFFFFF]/65 uppercase tracking-wider font-semibold">
                {events.length} Live Opportunities // Active
              </span>

              {/* Carousel Next / Prev Pill Buttons */}
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => handleScroll("left")}
                  aria-label="Previous events"
                  className="w-10 h-10 rounded-full bg-[#FFFFFF]/10 border-[#FFFFFF]/15 hover:bg-[#FFFFFF]/20 hover:border-[#FFFFFF]/30 text-[#FFFFFF]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => handleScroll("right")}
                  aria-label="Next events"
                  className="w-10 h-10 rounded-full bg-[#FFFFFF]/10 border-[#FFFFFF]/15 hover:bg-[#FFFFFF]/20 hover:border-[#FFFFFF]/30 text-[#FFFFFF]"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Horizontal Scrollable Track */}
            <div
              ref={scrollRef}
              className="flex gap-6 overflow-x-auto pb-4 pt-2 no-scrollbar scroll-smooth snap-x snap-mandatory px-1"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {events.map((event, idx) => {
                const badgeStyles = [
                  "bg-[#0078FE]/12 text-[#0078FE] border-[#0078FE]/25",
                  "bg-[#1BC96F]/15 text-[#010203] border-[#1BC96F]/35",
                  "bg-[#FEE048]/35 text-[#010203] border-[#FEE048]/70",
                  "bg-[#EF2E2D]/12 text-[#EF2E2D] border-[#EF2E2D]/25",
                ][idx % 4];
                return (
                  <div
                    key={event.id || idx}
                    className="ongoing-event-card card-interactive snap-start flex-shrink-0 w-[290px] sm:w-[350px] rounded-[2rem] bg-[#FFFFFF] text-[#010203] border border-[#010203]/12 p-6 sm:p-7 flex flex-col justify-between shadow-lg group"
                  >
                    <div>
                      {/* Top Row: Pill Chip + Round Arrow Link Button */}
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-[50px] border text-[11px] font-mono font-bold tracking-tight uppercase ${badgeStyles}`}>
                          {event.tag}
                        </span>

                        <Link
                          href={`/programs/${event.slug}`}
                          aria-label={`View ${event.title}`}
                          className="w-9 h-9 rounded-full border border-[#010203]/15 bg-[#FFFFFF] text-[#010203] group-hover:bg-[#0078FE] group-hover:text-[#FFFFFF] group-hover:border-[#0078FE] flex items-center justify-center transition-all duration-200"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </div>

                      {/* Card Title */}
                      <h3 className="text-[22px] sm:text-[24px] font-bold text-[#010203] leading-tight tracking-[-0.03em] mt-4 mb-2.5">
                        <Link href={`/programs/${event.slug}`} className="hover:underline">
                          {event.title}
                        </Link>
                      </h3>

                      {/* Card Description */}
                      <p className="text-[13.5px] text-[#52525B] line-clamp-2 leading-relaxed mb-6">
                        {event.description}
                      </p>
                    </div>

                    {/* Bottom Poster / Illustration Block */}
                    <div
                      className={`w-full rounded-[1.5rem] overflow-hidden border border-[#010203]/10 relative ${
                        event.posterUrl ? "" : "h-[205px] sm:h-[220px]"
                      }`}
                    >
                      <CreativeEventPoster
                        posterUrl={event.posterUrl}
                        title={event.title}
                        seed={event.slug || event.title}
                        variant={event.artIndex}
                        showBadges={false}
                        aspectRatio={event.posterUrl ? "wide" : "auto"}
                        className="border-b-0"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
