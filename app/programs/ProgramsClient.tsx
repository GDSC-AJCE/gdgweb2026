"use client";

import { useEffect, useRef, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import ProgramCard from "@/components/programs/ProgramCard";
import ProgramsNavTabs from "@/components/programs/ProgramsNavTabs";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Calendar, Sparkles, ExternalLink, SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";

const EVENT_CATEGORIES = ["All", "Workshop", "Talk", "Hackathon", "Community"] as const;
type EventCategory = (typeof EVENT_CATEGORIES)[number];

const OFFICIAL_GDG_EVENT_URL =
  "https://gdg.community.dev/gdg-on-campus-amal-jyothi-college-of-engineering-kanjirappally-india/";

export default function ProgramsClient() {
  const [allPrograms, setAllPrograms] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>("All");
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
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
              category: data.category || data.type || "",
              isHidden: data.isHidden || false
            };
          })
          .filter(event => !event.isHidden);
        setAllPrograms(events);
      } catch (e) {
        console.error("Failed to fetch events", e);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".programs-header-item", {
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
      const cards = gsap.utils.toArray<HTMLElement>(".program-card-reveal");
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
  }, [loading, allPrograms.length]);

  const isRegistrationClosed = (registrationLastDate?: string, date?: string) => {
    const now = new Date();
    if (registrationLastDate) {
        const deadline = new Date(registrationLastDate);
        if (!isNaN(deadline.getTime()) && now > deadline) {
            return true;
        }
    }
    if (date) {
        const eventDate = new Date(date);
        if (!isNaN(eventDate.getTime()) && now.getTime() > (eventDate.getTime() + 86400000)) {
            return true;
        }
    }
    return false;
  };

  const filteredPrograms = allPrograms.filter((p) => {
    if (selectedCategory === "All") return true;
    const cat = selectedCategory.toLowerCase();
    const raw = `${p.category || ""} ${p.title || ""} ${p.description || ""}`.toLowerCase();
    return raw.includes(cat);
  });

  const activePrograms = filteredPrograms.filter(p => !isRegistrationClosed(p.registrationLastDate, p.date));
  const closedPrograms = filteredPrograms.filter(p => isRegistrationClosed(p.registrationLastDate, p.date));
  const hasBoth = activePrograms.length > 0 && closedPrograms.length > 0;

  return (
    <div className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203]">
    <section ref={sectionRef} className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 pb-32 select-none">
      {/* Header */}
      <div className="mb-12 text-center max-w-2xl mx-auto space-y-5">
        <div className="programs-header-item inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-xs font-mono font-medium text-[#010203] shadow-xs">
          <Calendar className="w-3.5 h-3.5 text-[#EF2E2D]" />
          <span>CHAPTER INITIATIVES</span>
        </div>
        <h1 className="programs-header-item text-4xl sm:text-6xl font-bold text-[#010203] tracking-[-0.04em] leading-[1.05]">
          Events & Programs
        </h1>
        <p className="programs-header-item text-[16px] sm:text-[17px] text-[#52525B] leading-relaxed">
          From hands-on codelabs to multi-day hackathons and technical symposiums. Register, collaborate, and earn verified credentials.
        </p>
        <div className="programs-header-item pt-1 flex justify-center">
          <a
            href={OFFICIAL_GDG_EVENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0078FE] hover:bg-[#0078FE]/90 text-white text-xs font-semibold transition shadow-xs"
          >
            <span>Official GDG Event Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Subnavigation Tabs */}
      <div className="programs-header-item">
        <ProgramsNavTabs />
      </div>

      {/* Event Category Filter Pills */}
      <div className="programs-header-item flex flex-wrap items-center justify-center gap-2 mb-12">
        {EVENT_CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                isSelected
                  ? "bg-[#010203] text-[#FFFFFF] border-[#010203] shadow-xs"
                  : "bg-[#FFFFFF] text-[#010203] border-[rgba(1,2,3,0.12)] hover:bg-[#F7F8FA]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <LoadingSpinner />
        </div>
      ) : allPrograms.length === 0 ? (
        <div className="text-center py-20 bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] p-12 max-w-xl mx-auto shadow-xs space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#EF2E2D]">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold text-[#010203] tracking-tight">No Scheduled Events</h3>
          <p className="text-sm text-[#52525B]">We are curating upcoming workshops. Check back soon or explore our official GDG chapter page!</p>
          <div className="pt-2">
            <Button asChild className="bg-[#0078FE] hover:bg-[#0078FE]/90 text-white text-xs font-semibold">
              <a href={OFFICIAL_GDG_EVENT_URL} target="_blank" rel="noopener noreferrer">
                Visit Official GDG Page
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </Button>
          </div>
        </div>
      ) : filteredPrograms.length === 0 ? (
        <div className="text-center py-20 bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[36px] p-12 max-w-xl mx-auto shadow-xs space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FEE048]/20 border border-[#FEE048]/40 flex items-center justify-center text-[#010203]">
            <SearchX className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold text-[#010203] tracking-tight">
            No {selectedCategory} Events Found
          </h3>
          <p className="text-sm text-[#52525B]">
            There are currently no events matching the <span className="font-mono font-semibold text-[#010203]">{selectedCategory}</span> filter.
          </p>
          <div className="pt-2">
            <Button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className="bg-[#010203] hover:bg-[#0078FE] text-white text-xs font-semibold"
            >
              Show All Events
            </Button>
          </div>
        </div>
      ) : hasBoth ? (
        <div className="space-y-20">
          <div>
            <div className="flex items-center gap-2.5 mb-8">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1BC96F] animate-pulse" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#010203]">Active Registrations</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
              {activePrograms.map((program, index) => (
                <div key={program.slug} className="program-card-reveal">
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

          <div className="relative py-4">
            <div className="editorial-divider" data-crosshairs="true" />
            <div className="relative flex justify-center -mt-3.5">
              <span className="bg-[#FFFFFF] px-4 py-1.5 rounded-full border border-[rgba(1,2,3,0.12)] text-xs font-mono font-medium text-[#52525B] shadow-xs">
                Archived & Concluded Events
              </span>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
              {closedPrograms.map((program, index) => (
                <div key={program.slug} className="program-card-reveal">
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
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
          {filteredPrograms.map((program, index) => (
            <div key={program.slug} className="program-card-reveal">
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
      )}
    </section>
    </div>
  );
}
