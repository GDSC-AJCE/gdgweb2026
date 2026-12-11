"use client";

import React, { useEffect, useRef, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import ProgramCard from "@/components/programs/ProgramCard";
import ProgramsNavTabs from "@/components/programs/ProgramsNavTabs";
import LoadingSpinner from "@/components/LoadingSpinner";
import { CheckCircle2, Award, History } from "lucide-react";
import Link from "next/link";

export default function PastProgramsPage() {
  const [pastPrograms, setPastPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fetchPastEvents = async () => {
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
              registrationLastDate: data.registrationLastDate,
              status: data.status || "completed",
              isHidden: data.isHidden || false
            };
          })
          .filter(event => {
            if (event.isHidden) return false;
            if (event.status === "completed" || event.status === "concluded" || event.status === "past") return true;

            // Check if event date has passed
            if (event.date) {
              const eventDate = new Date(event.date);
              if (!isNaN(eventDate.getTime()) && now.getTime() > (eventDate.getTime() + 86400000)) {
                return true;
              }
            }

            // Check if registration deadline has passed and not ongoing
            if (event.registrationLastDate) {
              const regDeadline = new Date(event.registrationLastDate);
              if (!isNaN(regDeadline.getTime()) && now > regDeadline) {
                return true;
              }
            }

            return false;
          });

        setPastPrograms(events);
      } catch (e) {
        console.error("Failed to fetch past events", e);
      } finally {
        setLoading(false);
      }
    };

    fetchPastEvents();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".past-header-item", {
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
      const cards = gsap.utils.toArray<HTMLElement>(".past-card-reveal");
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.07,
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
  }, [loading, pastPrograms.length]);

  return (
    <div className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203]">
    <section ref={sectionRef} className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 pb-32 select-none">
      {/* Header */}
      <div className="mb-12 text-center max-w-2xl mx-auto space-y-5">
        <div className="past-header-item inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1BC96F]/10 border border-[#1BC96F]/25 text-xs font-mono font-medium text-[#1BC96F]">
          <History className="w-3.5 h-3.5 text-[#1BC96F]" />
          <span>CHAPTER ARCHIVES</span>
        </div>
        <h1 className="past-header-item text-4xl sm:text-6xl font-bold text-[#010203] tracking-[-0.04em] leading-[1.05]">
          Conducted Events & Workshops
        </h1>
        <p className="past-header-item text-[16px] sm:text-[17px] text-[#52525B] leading-relaxed">
          Explore past sessions, hackathons, and symposiums hosted by GDG AJCE. Access resources, session recordings, and verify attendance credentials.
        </p>
      </div>

      {/* Subnavigation Tabs */}
      <div className="past-header-item">
        <ProgramsNavTabs />
      </div>

      {/* Certificate Claim Reminder Banner (Dark Contrast Island) */}
      <div className="past-header-item mb-14 bg-[#010203] text-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[2.25rem] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FEE048] flex items-center justify-center text-[#010203] shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-[#FFFFFF]">Attended a past GDG AJCE event?</h4>
            <p className="text-xs sm:text-sm text-white/70">Your digital completion certificates are ready for verification and download in your student portal.</p>
          </div>
        </div>
        <Link
          href="/profile/certificates"
          className="px-6 py-3 rounded-full bg-[#0078FE] text-white hover:bg-[#0078FE]/90 text-xs font-semibold transition shrink-0 shadow-xs"
        >
          View My Certificates →
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <LoadingSpinner />
        </div>
      ) : pastPrograms.length === 0 ? (
        <div className="text-center py-20 bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] p-12 max-w-xl mx-auto space-y-4 shadow-xs">
          <CheckCircle2 className="w-12 h-12 mx-auto text-[#52525B]" />
          <h3 className="text-2xl font-bold text-[#010203] tracking-tight">No Archived Events Found</h3>
          <p className="text-sm text-[#52525B]">All chapter events conducted will be archived here along with resources and certificate verifications.</p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(1,2,3,0.12)]">
            <span className="text-xs font-mono text-[#52525B]">
              Showing {pastPrograms.length} concluded event{pastPrograms.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
            {pastPrograms.map((program, index) => (
              <div key={program.slug} className="past-card-reveal relative group opacity-95 hover:opacity-100 transition">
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
