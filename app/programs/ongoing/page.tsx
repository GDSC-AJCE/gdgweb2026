"use client";

import React, { useEffect, useRef, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import ProgramCard from "@/components/programs/ProgramCard";
import ProgramsNavTabs from "@/components/programs/ProgramsNavTabs";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Radio, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function OngoingProgramsPage() {
  const [ongoingPrograms, setOngoingPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fetchOngoingEvents = async () => {
      try {
        const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const now = new Date();

        const events = querySnapshot.docs
          .map(doc => {
            const data = doc.data();
            return {
              slug: data.slug || doc.id,
              title: data.title,
              description: data.tagline || data.description?.substring(0, 100) + "...",
              posterUrl: data.posterUrl,
              date: data.date,
              endDate: data.endDate,
              registrationLastDate: data.registrationLastDate,
              isOngoing: data.isOngoing || false,
              status: data.status || "upcoming",
              isHidden: data.isHidden || false
            };
          })
          .filter(event => {
            if (event.isHidden) return false;
            if (event.isOngoing || event.status === "ongoing" || event.status === "live") return true;
            
            // Check if today falls between event start date and end date
            if (event.date) {
              const start = new Date(event.date);
              const end = event.endDate ? new Date(event.endDate) : new Date(start.getTime() + 86400000); // default 24hr
              if (!isNaN(start.getTime()) && now >= start && now <= end) {
                return true;
              }
            }

            // Also include active registration events if deadline is in the future
            if (event.registrationLastDate) {
              const regEnd = new Date(event.registrationLastDate);
              if (!isNaN(regEnd.getTime()) && now <= regEnd) {
                return true;
              }
            }
            return false;
          });

        setOngoingPrograms(events);
      } catch (e) {
        console.error("Failed to fetch ongoing events", e);
      } finally {
        setLoading(false);
      }
    };

    fetchOngoingEvents();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".ongoing-header-item", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (loading || prefersReducedMotion() || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".ongoing-card-reveal");
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: cards[0],
            start: "top 88%",
            once: true,
          },
        });
      }
      ScrollTrigger.refresh();
    }, sectionRef);
    return () => ctx.revert();
  }, [loading, ongoingPrograms.length]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203]">
    <section ref={sectionRef} className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 pb-32 select-none">
      {/* Header */}
      <div className="mb-12 text-center max-w-2xl mx-auto space-y-5">
        <div className="ongoing-header-item inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EF2E2D]/10 border border-[#EF2E2D]/25 text-xs font-mono font-medium text-[#EF2E2D]">
          <span className="w-2 h-2 rounded-full bg-[#EF2E2D] animate-ping" />
          <span>LIVE & ONGOING PROGRAM ENGINE</span>
        </div>
        <h1 className="ongoing-header-item text-4xl sm:text-6xl font-bold text-[#010203] tracking-[-0.04em] leading-[1.05]">
          Ongoing & Live Events
        </h1>
        <p className="ongoing-header-item text-[16px] sm:text-[17px] text-[#52525B] leading-relaxed">
          Programs, workshops, and hackathons active right now. Check in, submit project deliverables, and join live session streams.
        </p>
      </div>

      {/* Subnavigation Tabs */}
      <div className="ongoing-header-item">
        <ProgramsNavTabs />
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <LoadingSpinner />
        </div>
      ) : ongoingPrograms.length === 0 ? (
        <div className="text-center py-20 bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] p-12 max-w-xl mx-auto space-y-5 shadow-xs">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EF2E2D]/10 border border-[#EF2E2D]/25 flex items-center justify-center text-[#EF2E2D]">
            <Radio className="w-8 h-8 animate-pulse" />
          </div>
          <h3 className="text-2xl font-bold text-[#010203] tracking-tight">No Live Session Right Now</h3>
          <p className="text-sm text-[#52525B] leading-relaxed">
            There are no ongoing workshops or hackathons active at this exact moment. Upcoming programs will appear here as soon as their session or live window begins.
          </p>
          <div className="pt-2">
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#010203] text-white hover:bg-[#0078FE] font-semibold text-xs transition shadow-xs"
            >
              <span>Explore All Upcoming Programs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(1,2,3,0.12)]">
            <span className="text-xs font-mono font-semibold text-[#1BC96F] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#1BC96F] animate-pulse" />
              Showing {ongoingPrograms.length} active initiative{ongoingPrograms.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {ongoingPrograms.map((program, index) => (
              <div key={program.slug} className="ongoing-card-reveal relative group">
                <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-[#EF2E2D] text-white text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  Live Now
                </div>
                <ProgramCard
                  title={program.title}
                  description={program.description}
                  slug={program.slug}
                  index={index}
                  posterUrl={program.posterUrl}
                  date={program.date}
                  registrationLastDate={program.registrationLastDate}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
    </div>
  );
}
