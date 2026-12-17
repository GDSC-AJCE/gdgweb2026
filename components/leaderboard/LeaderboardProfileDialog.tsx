"use client";

import type { MouseEvent } from "react";
import { Award, Flame, Sparkles } from "lucide-react";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import RankLabel from "./RankLabel";
import type { LeaderboardEntry } from "./leaderboardData";

interface LeaderboardProfileDialogProps {
  entry: LeaderboardEntry | null;
  rank: number | null;
  cheers: Record<string, number>;
  onCheer: (id: string, e?: MouseEvent<HTMLElement>) => void;
  onClose: () => void;
}

export default function LeaderboardProfileDialog({ entry, rank, cheers, onCheer, onClose }: LeaderboardProfileDialogProps) {
  return (
    <Dialog open={entry !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg gap-6 rounded-3xl! border-transparent bg-white p-7  sm:p-8 [&>button:last-child]:rounded-none">
        {entry && (
          <>
            <div className="flex items-center gap-4 pr-8">
              <CreativeProfileAvatar src={entry.avatar} name={entry.name} seed={entry.id || entry.name} size="custom" className="h-16 w-16 shrink-0 border border-site-line" />
              <div className="min-w-0">
                {rank !== null && <RankLabel rank={rank} className="mb-2" />}
                <DialogTitle className="site-title text-[26px] font-normal leading-tight">{entry.name}</DialogTitle>
                <DialogDescription className="text-[14px] text-site-body">
                  {entry.department} · {entry.category}
                </DialogDescription>
              </div>
            </div>

            {entry.bio && (
              <blockquote className="border-l-2 border-site-ink pl-4 text-[15px] leading-6 text-site-body">
                {entry.bio}
              </blockquote>
            )}

            <dl className="site-cells grid grid-cols-3">
              {[
                { label: "Points", value: entry.points.toLocaleString() },
                { label: "Solved", value: String(entry.challengesSolved) },
                { label: "Streak", value: `${entry.streakDays ?? 0}d`, icon: <Flame className="h-4 w-4" aria-hidden="true" /> },
              ].map((stat, i) => (
                <div key={stat.label} className={i > 0 ? "border-l border-site-line p-4" : "p-4"}>
                  <dt className="site-kicker text-site-muted">{stat.label}</dt>
                  <dd className="mt-1 flex items-center gap-1 font-mono text-[20px] font-semibold text-site-ink">
                    {stat.icon}
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div>
              <p className="site-kicker mb-3 text-site-muted">Badges & accolades</p>
              {entry.badges.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {entry.badges.map((badge) => (
                    <li key={badge}>
                      <Badge variant="tag-yellow" icon={<Award className="h-3 w-3" aria-hidden="true" />}>
                        {badge}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[14px] text-site-body">No badges yet, the season is young.</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-site-line pt-5">
              <Button variant="blue" size="square" onClick={(e) => onCheer(entry.id, e)}>
                <Sparkles aria-hidden="true" /> Send cheer ({cheers[entry.id] || 0})
              </Button>
              <DialogClose asChild>
                <Button variant="frame" size="square">Close</Button>
              </DialogClose>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
