"use client";

import type { MouseEvent } from "react";
import { Flame, Sparkles } from "lucide-react";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import RankLabel from "./RankLabel";
import { ordinal, type LeaderboardEntry } from "./leaderboardData";

interface LeaderboardPodiumProps {
  topThree: LeaderboardEntry[];
  cheers: Record<string, number>;
  onCheer: (id: string, e?: MouseEvent<HTMLElement>) => void;
  onSelect: (entry: LeaderboardEntry) => void;
}

// Visual podium order on md+: 2nd · 1st · 3rd. Mobile keeps 1 → 2 → 3 reading order.
const DESKTOP_ORDER = ["md:order-2", "md:order-1", "md:order-3"];

export default function LeaderboardPodium({ topThree, cheers, onCheer, onSelect }: LeaderboardPodiumProps) {
  return (
    <ol aria-label="Top three contributors" className="grid items-end gap-3 sm:gap-4 md:grid-cols-3">
      {topThree.map((entry, i) => {
        const rank = i + 1;
        const isFirst = rank === 1;
        return (
          <li key={entry.id} className={cn(DESKTOP_ORDER[i])}>
            <article
              aria-label={`${ordinal(rank)} place: ${entry.name}, ${entry.points.toLocaleString()} points`}
              className={cn(
                "site-card relative flex flex-col p-6 sm:p-7",
                isFirst ? "bg-tag-yellow md:min-h-[440px]" : "md:min-h-[380px]"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn("site-title leading-none", isFirst ? "text-[83px]" : "text-[65px]")}
                  aria-hidden="true"
                >
                  {rank}
                </span>
                <RankLabel rank={rank} />
              </div>

              <div className="mt-6 flex items-center gap-4">
                <CreativeProfileAvatar
                  src={entry.avatar}
                  name={entry.name}
                  seed={entry.id || entry.name}
                  size="custom"
                  className={cn("shrink-0 border border-site-line", isFirst ? "h-16 w-16" : "h-14 w-14")}
                />
                <div className="min-w-0">
                  <h3 className="truncate text-[18px] font-semibold text-site-ink">{entry.name}</h3>
                  <p className="truncate text-[14px] text-site-body">{entry.department}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge variant="tag-outline">{entry.category}</Badge>
                {(entry.streakDays ?? 0) >= 5 && (
                  <Badge variant="tag-red" icon={<Flame className="h-3 w-3" aria-hidden="true" />}>
                    {entry.streakDays}-day streak
                  </Badge>
                )}
              </div>

              <dl className="mt-6 grid grid-cols-2 border-t border-site-line pt-5 md:mt-auto">
                <div>
                  <dt className="site-kicker text-site-muted">Points</dt>
                  <dd className="mt-1 font-mono text-[24px] font-semibold text-site-ink">
                    {entry.points.toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="site-kicker text-site-muted">Solved</dt>
                  <dd className="mt-1 font-mono text-[24px] font-semibold text-site-ink">{entry.challengesSolved}</dd>
                </div>
              </dl>

              <div className="mt-5 flex gap-2">
                <Button variant={isFirst ? "blue" : "frame"} size="square" className="h-10 flex-1 px-4" onClick={() => onSelect(entry)}>
                  View profile
                </Button>
                <Button
                  variant="frame"
                  size="square"
                  className="h-10 px-4"
                  onClick={(e) => onCheer(entry.id, e)}
                  aria-label={`Cheer for ${entry.name} (${cheers[entry.id] || 0} cheers)`}
                >
                  <Sparkles aria-hidden="true" /> {cheers[entry.id] || 0}
                </Button>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
