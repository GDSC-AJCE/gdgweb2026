"use client";

import { useCallback, useEffect, useMemo, useState, type MouseEvent } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import VisibleSection from "@/components/site/VisibleSection";
import SiteSection from "@/components/site/SiteSection";
import { CardGridSkeleton, SiteEmpty, SiteError } from "@/components/site/States";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import LeaderboardPodium from "./LeaderboardPodium";
import LeaderboardRankings, { type ViewMode } from "./LeaderboardRankings";
import LeaderboardProfileDialog from "./LeaderboardProfileDialog";
import { ContributionCategories, HowPointsWork } from "./PointsGuide";
import {
  ALL_TIME,
  ALL_TRACKS,
  CURRENT_SEASON,
  SORT_OPTIONS,
  TRACKS,
  deriveSeasons,
  launchConfetti,
  toLeaderboardEntry,
  type LeaderboardEntry,
  type SortKey,
} from "./leaderboardData";

export type { LeaderboardEntry } from "./leaderboardData";

const CHEER_FLASH_MS = 900;
const SQUARE_SELECT = "h-11 rounded-site-control border-site-line bg-white text-[14px] shadow-none hover:border-site-ink";
const SQUARE_MENU = "rounded-site-control border-site-line [&_[role=option]]:rounded-site-control";

export default function LeaderboardTable() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedSeason, setSelectedSeason] = useState(CURRENT_SEASON);
  const [selectedCategory, setSelectedCategory] = useState(ALL_TRACKS);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("points");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [selectedCompetitor, setSelectedCompetitor] = useState<LeaderboardEntry | null>(null);
  const [cheers, setCheers] = useState<Record<string, number>>({});
  const [floatingCheer, setFloatingCheer] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const q = query(collection(db, "leaderboard"), orderBy("points", "desc"), limit(50));
      const snapshot = await getDocs(q);
      setEntries(snapshot.docs.map((d, index) => toLeaderboardEntry(d.id, index, d.data())));
    } catch (err) {
      console.error("Failed to load leaderboard:", err);
      setLoadError("We couldn't load the leaderboard right now.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const handleCheer = (id: string, e?: MouseEvent<HTMLElement>) => {
    if (e) {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      launchConfetti((rect.left + rect.width / 2) / window.innerWidth, (rect.top + rect.height / 2) / window.innerHeight);
    } else {
      launchConfetti();
    }
    setCheers((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    setFloatingCheer(id);
    window.setTimeout(() => setFloatingCheer(null), CHEER_FLASH_MS);
  };

  const seasons = useMemo(() => deriveSeasons(entries), [entries]);

  const filteredEntries = useMemo(() => {
    const needle = searchQuery.toLowerCase();
    return entries
      .filter((item) => {
        const matchesSeason = selectedSeason === ALL_TIME || item.season === selectedSeason;
        const matchesCategory = selectedCategory === ALL_TRACKS || item.category === selectedCategory;
        const matchesSearch =
          item.name.toLowerCase().includes(needle) ||
          item.department.toLowerCase().includes(needle) ||
          item.badges.some((b) => b.toLowerCase().includes(needle));
        return matchesSeason && matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "solved") return b.challengesSolved - a.challengesSolved;
        if (sortBy === "streak") return (b.streakDays || 0) - (a.streakDays || 0);
        return b.points - a.points;
      });
  }, [entries, selectedSeason, selectedCategory, searchQuery, sortBy]);

  const topThree = filteredEntries.slice(0, 3);
  const selectedRank = selectedCompetitor ? filteredEntries.indexOf(selectedCompetitor) + 1 || null : null;
  const seasonEntries = entries.filter((e) => selectedSeason === ALL_TIME || e.season === selectedSeason);
  const stats = [
    { label: "Members ranked", value: seasonEntries.length.toLocaleString() },
    { label: "Points earned", value: seasonEntries.reduce((s, e) => s + e.points, 0).toLocaleString() },
    { label: "Challenges solved", value: seasonEntries.reduce((s, e) => s + e.challengesSolved, 0).toLocaleString() },
    { label: "Longest streak", value: `${Math.max(0, ...seasonEntries.map((e) => e.streakDays || 0))} days` },
  ];

  return (
    <>
      <VisibleSection page="leaderboard" id="statsOverview">
        <SiteSection
          id="season"
          kicker="Season"
          title={selectedSeason === ALL_TIME ? "All-time standings." : `${selectedSeason} standings.`}
          description="Rankings reset every season. Pick a season to see who led it."
        >
          <div role="group" aria-label="Choose a season" className="flex flex-wrap gap-2">
            {seasons.map((season) => {
              const isSelected = selectedSeason === season;
              return (
                <Button
                  key={season}
                  variant={isSelected ? "blue" : "frame"}
                  size="square"
                  className="h-10 px-4 text-[14px]"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSeason(season)}
                >
                  {season}
                  {season === CURRENT_SEASON && <span className="text-[12px] opacity-70">(current)</span>}
                </Button>
              );
            })}
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="site-card p-5 sm:p-6">
                <dt className="site-kicker text-site-muted">{stat.label}</dt>
                <dd className="mt-2 font-mono text-[26px] font-semibold text-site-ink">{isLoading ? "—" : stat.value}</dd>
              </div>
            ))}
          </dl>
        </SiteSection>
      </VisibleSection>

      <VisibleSection page="leaderboard" id="podium">
        <SiteSection id="podium" kicker="Top contributors" title="The podium." description="The top three are eligible for Google swag kits and verified credentials.">
          {isLoading ? (
            <CardGridSkeleton count={3} cardClassName="min-h-[380px]" />
          ) : loadError ? (
            <SiteError message={loadError} onRetry={fetchLeaderboard} />
          ) : topThree.length > 0 ? (
            <LeaderboardPodium topThree={topThree} cheers={cheers} onCheer={handleCheer} onSelect={setSelectedCompetitor} />
          ) : (
            <SiteEmpty
              title="The podium is open."
              description="No one has scored this season yet. Join an event and be the first on the board."
              action={
                <Button asChild variant="blue" size="square">
                  <Link href="/programs">Find an event</Link>
                </Button>
              }
            />
          )}
        </SiteSection>
      </VisibleSection>

      <VisibleSection page="leaderboard" id="pointsGuide">
        <SiteSection id="contributions" kicker="Contribution categories" title="What earns points.">
          <ContributionCategories />
        </SiteSection>
      </VisibleSection>

      <VisibleSection page="leaderboard" id="standingsTable">
        <SiteSection id="rankings" kicker="Rankings" title="Every member, ranked." description="Select a member to see their badges, streak and stats.">
          <div className="mb-6 grid gap-3 md:grid-cols-[1fr_200px_200px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-site-muted" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Search members, departments or badges"
                placeholder="Search members, departments or badges"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-site-control border-site-line bg-white pl-10 pr-10 shadow-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-site-muted hover:text-site-ink focus-visible:outline-2 focus-visible:outline-g-blue"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger aria-label="Filter by track" className={SQUARE_SELECT}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={SQUARE_MENU}>
                {TRACKS.map((track) => (
                  <SelectItem key={track} value={track}>{track}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
              <SelectTrigger aria-label="Sort rankings" className={SQUARE_SELECT}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={SQUARE_MENU}>
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>Sort by {opt.label.toLowerCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <p className="sr-only" aria-live="polite">
            {isLoading ? "Loading rankings" : `${filteredEntries.length} members shown`}
          </p>

          {isLoading ? (
            <div aria-busy="true" aria-label="Loading rankings" className="site-rows site-cells">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4">
                  <div className="h-6 w-16 animate-pulse rounded-full bg-site-fill" />
                  <div className="h-9 w-9 animate-pulse rounded-full bg-site-fill" />
                  <div className="h-4 flex-1 animate-pulse rounded-full bg-site-fill" />
                  <div className="h-4 w-20 animate-pulse rounded-full bg-site-fill" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <SiteError message={loadError} onRetry={fetchLeaderboard} />
          ) : filteredEntries.length === 0 ? (
            <SiteEmpty
              hasMascot={entries.length > 0}
              title={entries.length === 0 ? "No rankings yet." : "No members match."}
              description={
                entries.length === 0
                  ? "Points appear here once chapter leads verify the first submissions of the season."
                  : "Try another season, track or search term."
              }
              action={
                entries.length > 0 && (
                  <Button
                    variant="frame"
                    size="square"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory(ALL_TRACKS);
                      setSelectedSeason(ALL_TIME);
                    }}
                  >
                    Reset filters
                  </Button>
                )
              }
            />
          ) : (
            <LeaderboardRankings
              entries={filteredEntries}
              cheers={cheers}
              floatingCheer={floatingCheer}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onCheer={handleCheer}
              onSelect={setSelectedCompetitor}
            />
          )}
        </SiteSection>
      </VisibleSection>

      <SiteSection id="how-points-work" kicker="How points work" title="From first codelab to the podium.">
        <HowPointsWork />
      </SiteSection>

      <LeaderboardProfileDialog
        entry={selectedCompetitor}
        rank={selectedRank}
        cheers={cheers}
        onCheer={handleCheer}
        onClose={() => setSelectedCompetitor(null)}
      />
    </>
  );
}
