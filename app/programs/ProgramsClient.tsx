"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProgramCard from "@/components/programs/ProgramCard";
import ProgramsNavTabs from "@/components/programs/ProgramsNavTabs";
import CreativeEventPoster from "@/components/programs/CreativeEventPoster";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, ChevronRight, Search, Sparkles } from "lucide-react";

export default function ProgramsClient() {
  const { isSectionEnabled } = useSiteVisibility();
  const [allPrograms, setAllPrograms] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const events = querySnapshot.docs
          .map((doc) => {
            const data = doc.data();
            return {
              slug: data.slug || doc.id,
              title: data.title,
              description: data.tagline || (data.description ? data.description.substring(0, 120) + "..." : ""),
              posterUrl: data.posterUrl,
              date: data.date,
              registrationLastDate: data.registrationLastDate,
              isHidden: data.isHidden || false,
            };
          })
          .filter((event) => !event.isHidden);
        setAllPrograms(events);
      } catch (e) {
        console.error("Failed to fetch events", e);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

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
      if (!isNaN(eventDate.getTime()) && now.getTime() > eventDate.getTime() + 86400000) {
        return true;
      }
    }
    return false;
  };

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allPrograms;
    return allPrograms.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.date?.toLowerCase().includes(q)
    );
  }, [allPrograms, searchQuery]);

  const activePrograms = filteredPrograms.filter((p) => !isRegistrationClosed(p.registrationLastDate, p.date));
  const closedPrograms = filteredPrograms.filter((p) => isRegistrationClosed(p.registrationLastDate, p.date));

  const featuredProgram = !searchQuery.trim() && activePrograms.length > 0 ? activePrograms[0] : null;
  const remainingActive = featuredProgram ? activePrograms.slice(1) : activePrograms;

  const showActive = isSectionEnabled("programs", "activeEvents");
  const showArchived = isSectionEnabled("programs", "archivedEvents");

  return (
    <PageVisibilityGuard pageId="programs">
      <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] select-none">
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-28">
          {isSectionEnabled("programs", "header") && (
            <div className="mb-12 space-y-8">
              {/* Google-accented Drafting-Grid Header Card */}
              <div
                className="rounded-[32px] border border-slate-200 bg-white px-6 sm:px-10 py-10 sm:py-12 shadow-2xs"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(15, 23, 42, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.03) 1px, transparent 1px)",
                  backgroundSize: "44px 44px",
                }}
              >
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                  <div className="space-y-4 max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#64748b]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                        <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                        <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                        <span className="w-2 h-2 rounded-full bg-[#34A853]" />
                      </span>
                      <span>GDG AJCE Programs</span>
                    </div>

                    <motion.h1
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="text-4xl sm:text-6xl font-bold text-[#0f172a] tracking-[-0.045em] leading-[1.02]"
                    >
                      Events &amp; Programs
                    </motion.h1>

                    <p className="text-sm sm:text-base text-[#64748b] leading-relaxed max-w-xl">
                      Hands-on codelabs, cloud study jams, hackathons, and technical sessions. Register, collaborate, and earn verified credentials.
                    </p>
                  </div>

                  {/* Right: Live Counters + Search */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="rounded-full bg-[#34A853]/10 text-[#137333] border-[#34A853]/30 px-3 py-1 text-xs font-semibold"
                      >
                        {activePrograms.length} Open
                      </Badge>
                      <Badge
                        variant="outline"
                        className="rounded-full bg-slate-100 text-[#64748b] border-slate-200 px-3 py-1 text-xs font-semibold"
                      >
                        {closedPrograms.length} Archived
                      </Badge>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search events..."
                        className="pl-9 h-10 rounded-full border-slate-200 bg-[#f8fafc] focus:bg-white text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Animated Subnavigation Tabs */}
              <ProgramsNavTabs />
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-slate-200 rounded-[28px] overflow-hidden p-4 space-y-4"
                >
                  <Skeleton className="w-full aspect-video rounded-2xl" />
                  <Skeleton className="h-5 w-3/4 rounded-lg" />
                  <Skeleton className="h-4 w-1/2 rounded-lg" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredPrograms.length === 0 ? (
            showActive && (
              <div className="text-center py-20 bg-white border border-slate-200 rounded-[32px] p-12 max-w-xl mx-auto shadow-2xs space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#4285F4]/10 text-[#4285F4] flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-[#0f172a]">
                  {searchQuery.trim() ? "No matching events" : "No Scheduled Events"}
                </h3>
                <p className="text-sm text-[#64748b]">
                  {searchQuery.trim()
                    ? "Try a different keyword or clear your search filter."
                    : "We are curating upcoming workshops. Check back soon!"}
                </p>
                {searchQuery.trim() && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                    className="rounded-full mt-2"
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            )
          ) : (
            <div className="space-y-16">
              {/* Featured Active Spotlight */}
              {showActive && featuredProgram && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <Link href={`/programs/${featuredProgram.slug}`} className="block group">
                    <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 hover:border-[#4285F4]/40 rounded-[32px] overflow-hidden shadow-xs hover:shadow-lg transition-[box-shadow,border-color] duration-200">
                      <div className="lg:col-span-6 relative overflow-hidden">
                        <div className="h-full group-hover:scale-[1.02] transition-transform duration-300">
                          <CreativeEventPoster
                            posterUrl={featuredProgram.posterUrl}
                            title={featuredProgram.title}
                            category="Featured"
                            isClosed={false}
                            seed={featuredProgram.slug || featuredProgram.title}
                            aspectRatio="video"
                          />
                        </div>
                      </div>
                      <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-[#34A853] hover:bg-[#34A853] text-white border-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5">
                              Featured · Open
                            </Badge>
                            {featuredProgram.date && (
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748b]">
                                <Calendar className="w-3.5 h-3.5 text-[#4285F4]" />
                                {featuredProgram.date}
                              </span>
                            )}
                          </div>
                          <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight group-hover:text-[#4285F4] transition-colors">
                            {featuredProgram.title}
                          </h2>
                          <p className="text-sm sm:text-base text-[#64748b] leading-relaxed line-clamp-3">
                            {featuredProgram.description}
                          </p>
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4285F4] group-hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold transition-colors">
                            <span>Register Now</span>
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )}

              {/* Remaining Active Events Grid */}
              {showActive && remainingActive.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#34A853]" />
                      <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#0f172a]">
                        Open Registrations
                      </h2>
                    </div>
                    <span className="text-xs font-mono text-[#64748b]">
                      {remainingActive.length} {remainingActive.length === 1 ? "event" : "events"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {remainingActive.map((program, index) => (
                      <ProgramCard
                        key={program.slug}
                        title={program.title}
                        description={program.description}
                        slug={program.slug}
                        index={index}
                        posterUrl={program.posterUrl}
                        date={program.date}
                        registrationLastDate={program.registrationLastDate}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Archived & Concluded Events Grid */}
              {showArchived && closedPrograms.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                      <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748b]">
                        Archived &amp; Concluded Events
                      </h2>
                    </div>
                    <span className="text-xs font-mono text-[#64748b]">
                      {closedPrograms.length} {closedPrograms.length === 1 ? "event" : "events"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {closedPrograms.map((program, index) => (
                      <ProgramCard
                        key={program.slug}
                        title={program.title}
                        description={program.description}
                        slug={program.slug}
                        index={index}
                        posterUrl={program.posterUrl}
                        date={program.date}
                        registrationLastDate={program.registrationLastDate}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </PageVisibilityGuard>
  );
}
