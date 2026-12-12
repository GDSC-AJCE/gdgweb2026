"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { Flame, LayoutGrid, ListOrdered, Sparkles } from "lucide-react";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import RankLabel from "./RankLabel";
import type { LeaderboardEntry } from "./leaderboardData";

export type ViewMode = "table" | "cards";

interface LeaderboardRankingsProps {
  entries: LeaderboardEntry[];
  cheers: Record<string, number>;
  floatingCheer: string | null;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onCheer: (id: string, e?: MouseEvent<HTMLElement>) => void;
  onSelect: (entry: LeaderboardEntry) => void;
}

interface RowActionsProps {
  entry: LeaderboardEntry;
  cheers: Record<string, number>;
  floatingCheer: string | null;
  onCheer: LeaderboardRankingsProps["onCheer"];
}

function CheerButton({ entry, cheers, floatingCheer, onCheer }: RowActionsProps) {
  const count = cheers[entry.id] || 0;
  return (
    <Button
      type="button"
      variant="frame"
      size="square"
      className="relative h-9 px-3 font-mono text-[13px]"
      onClick={(e) => onCheer(entry.id, e)}
      onKeyDown={(e) => e.stopPropagation()}
      aria-label={`Cheer for ${entry.name} (${count} cheers)`}
    >
      <Sparkles aria-hidden="true" /> {count}
      {floatingCheer === entry.id && (
        <span className="pointer-events-none absolute -top-5 right-1 text-[12px] font-semibold text-g-green" aria-hidden="true">
          +1
        </span>
      )}
    </Button>
  );
}

function StreakTag({ days }: { days?: number }) {
  if (!days || days < 5) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-tag-red px-2 py-0.5 font-mono text-[11px] font-semibold text-site-ink">
      <Flame className="h-3 w-3" aria-hidden="true" />
      {days}d<span className="sr-only"> streak</span>
    </span>
  );
}

/** Stacked card used on mobile (always) and in the md+ "cards" view. */
function RankingCard({ entry, rank, ...actions }: RowActionsProps & { rank: number; onSelect: (e: LeaderboardEntry) => void }) {
  return (
    <article className="site-card flex h-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <RankLabel rank={rank} />
        <span className="font-mono text-[18px] font-semibold text-site-ink">
          {entry.points.toLocaleString()} <span className="font-sans text-[12px] font-medium text-site-muted">pts</span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <CreativeProfileAvatar src={entry.avatar} name={entry.name} seed={entry.id || entry.name} size="custom" className="h-11 w-11 shrink-0 border border-site-line" />
        <div className="min-w-0">
          <p className="flex items-center gap-2 truncate text-[16px] font-semibold text-site-ink">
            {entry.name} <StreakTag days={entry.streakDays} />
          </p>
          <p className="truncate text-[13px] text-site-body">{entry.department}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="tag-outline" className="px-2 py-0.5 text-[11px]">{entry.category}</Badge>
        <Badge variant="tag-outline" className="px-2 py-0.5 text-[11px]">{entry.challengesSolved} solved</Badge>
      </div>
      <div className="mt-auto flex gap-2 border-t border-site-line pt-4">
        <Button variant="frame" size="square" className="h-9 flex-1 px-3 text-[13px]" onClick={() => actions.onSelect(entry)}>
          View profile
        </Button>
        <CheerButton entry={entry} {...actions} />
      </div>
    </article>
  );
}

export default function LeaderboardRankings({
  entries,
  cheers,
  floatingCheer,
  viewMode,
  onViewModeChange,
  onCheer,
  onSelect,
}: LeaderboardRankingsProps) {
  const actions = { cheers, floatingCheer, onCheer };
  const openOnKey = (e: KeyboardEvent<HTMLTableRowElement>, entry: LeaderboardEntry) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(entry);
    }
  };

  return (
    <div>
      <div role="group" aria-label="Ranking layout" className="mb-4 hidden justify-end gap-2 md:flex">
        {([
          { mode: "table" as const, label: "Table", Icon: ListOrdered },
          { mode: "cards" as const, label: "Cards", Icon: LayoutGrid },
        ]).map(({ mode, label, Icon }) => (
          <Button
            key={mode}
            variant={viewMode === mode ? "blue" : "frame"}
            size="square"
            className="h-9 px-3 text-[13px]"
            aria-pressed={viewMode === mode}
            onClick={() => onViewModeChange(mode)}
          >
            <Icon aria-hidden="true" /> {label}
          </Button>
        ))}
      </div>

      {/* Mobile: stacked cards; md+: cards view when chosen. */}
      <ol
        aria-label="Member rankings"
        className={cn("grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3", viewMode === "table" && "md:hidden")}
      >
        {entries.map((entry, i) => (
          <li key={entry.id}>
            <RankingCard entry={entry} rank={i + 1} onSelect={onSelect} {...actions} />
          </li>
        ))}
      </ol>

      {viewMode === "table" && (
        <div className="hidden bg-white md:block [&>div]:rounded-site-card [&>div]:border-site-line">
          <Table>
            <caption className="sr-only">Member rankings. Select a row to open the member profile.</caption>
            <TableHeader className="bg-site-wash [&_tr]:border-site-line">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[150px] text-site-muted">Rank</TableHead>
                <TableHead className="text-site-muted">Member</TableHead>
                <TableHead className="text-site-muted">Track</TableHead>
                <TableHead className="text-center text-site-muted">Solved</TableHead>
                <TableHead className="hidden text-site-muted lg:table-cell">Badges</TableHead>
                <TableHead className="text-right text-site-muted">Points</TableHead>
                <TableHead className="text-center text-site-muted">Cheer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry, i) => (
                <TableRow
                  key={entry.id}
                  tabIndex={0}
                  onClick={() => onSelect(entry)}
                  onKeyDown={(e) => openOnKey(e, entry)}
                  aria-label={`Open profile for ${entry.name}`}
                  className="cursor-pointer border-site-line hover:bg-site-wash focus-visible:bg-tag-blue/40 focus-visible:outline-none"
                >
                  <TableCell><RankLabel rank={i + 1} /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <CreativeProfileAvatar src={entry.avatar} name={entry.name} seed={entry.id || entry.name} size="custom" className="h-9 w-9 shrink-0 border border-site-line" />
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-semibold text-site-ink">
                          {entry.name} <StreakTag days={entry.streakDays} />
                        </p>
                        <p className="text-[12px] text-site-body">{entry.department}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="tag-outline" className="px-2 py-0.5 text-[11px]">{entry.category}</Badge>
                  </TableCell>
                  <TableCell className="text-center font-mono text-site-ink">{entry.challengesSolved}</TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex max-w-[220px] flex-wrap gap-1">
                      {entry.badges.slice(0, 2).map((badge) => (
                        <Badge key={badge} variant="tag-lilac" className="px-2 py-0.5 text-[11px]">{badge}</Badge>
                      ))}
                      {entry.badges.length > 2 && (
                        <span className="self-center font-mono text-[11px] text-site-muted">+{entry.badges.length - 2}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-[15px] font-semibold text-site-ink">
                    {entry.points.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                    <CheerButton entry={entry} {...actions} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
