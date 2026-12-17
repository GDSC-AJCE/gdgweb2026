import { Award, Medal, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { ordinal } from "./leaderboardData";

const PODIUM = {
  1: { Icon: Trophy, fill: "bg-tag-yellow", title: "Gold" },
  2: { Icon: Medal, fill: "bg-tag-blue", title: "Silver" },
  3: { Icon: Award, fill: "bg-tag-red", title: "Bronze" },
} as const;

interface RankLabelProps {
  rank: number;
  className?: string;
}

/** Rank pill: icon + ordinal text (+ medal name for top 3). Never colour alone. */
export default function RankLabel({ rank, className }: RankLabelProps) {
  const podium = rank in PODIUM ? PODIUM[rank as keyof typeof PODIUM] : null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[12px] font-semibold text-site-ink",
        podium ? cn(podium.fill, "border-transparent") : "border-site-line bg-white",
        className
      )}
    >
      {podium && <podium.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{ordinal(rank)}</span>
      {podium && <span className="font-sans font-medium">· {podium.title}</span>}
    </span>
  );
}
