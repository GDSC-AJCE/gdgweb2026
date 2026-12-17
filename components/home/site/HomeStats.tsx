"use client";

import { useEffect, useState } from "react";
import { collection, getCountFromServer } from "firebase/firestore";
import { db } from "@/lib/firebase";
import CountUp from "@/components/site/CountUp";
import BlockTile from "@/components/site/blocks/BlockTile";
import type { TileState } from "@/components/site/blocks/tiles";
import { cn } from "@/lib/utils";

interface Stat {
  key: string;
  label: string;
  value: number;
  suffix?: string;
}

/** Each number gets its own block: a colour, and a shape that turns when you point at it. */
const STAT_BLOCKS: { color: string; tile: TileState }[] = [
  { color: "text-[#8ab4f8]", tile: { shape: 3, color: 8, turn: 0 } },
  { color: "text-[#f28b82]", tile: { shape: 8, color: 4, turn: 1 } },
  { color: "text-[#fdd663]", tile: { shape: 9, color: 2, turn: 0 } },
  { color: "text-[#81c995]", tile: { shape: 0, color: 6, turn: 2 } },
];

const FALLBACK: Stat[] = [
  { key: "members", label: "Community members", value: 1200, suffix: "+" },
  { key: "events", label: "Events hosted", value: 60, suffix: "+" },
  { key: "team", label: "Execom members", value: 30 },
  { key: "years", label: "Years on campus", value: 5 },
];

// `users` is private to organisers, so the member count stays curated.
const COLLECTIONS: Record<string, string> = { events: "events", team: "coreProfiles" };

/** Live chapter numbers (Firestore counts with curated fallbacks). */
export default function HomeStats() {
  const [stats, setStats] = useState<Stat[]>(FALLBACK);
  const [turned, setTurned] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      FALLBACK.map(async (stat) => {
        const name = COLLECTIONS[stat.key];
        if (!name) return stat;
        try {
          const snap = await getCountFromServer(collection(db, name));
          const count = snap.data().count;
          return count > 0 ? { ...stat, value: count, suffix: undefined } : stat;
        } catch {
          return stat;
        }
      })
    ).then((next) => {
      if (!cancelled) setStats(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-label="Chapter in numbers" className="bg-white px-3 py-10 sm:px-6 sm:py-16">
      <dl className="mx-auto grid max-w-[1240px] grid-cols-2 overflow-hidden rounded-site-panel bg-site-ink lg:grid-cols-4">
        {stats.map((stat, i) => {
          const { color, tile } = STAT_BLOCKS[i % STAT_BLOCKS.length];
          const isTurned = turned === stat.key;
          return (
            <div
              key={stat.key}
              className="flex flex-col p-5 sm:p-8"
              onPointerEnter={() => setTurned(stat.key)}
              onPointerLeave={() => setTurned(null)}
            >
              <BlockTile tile={isTurned ? { ...tile, turn: tile.turn + 1 } : tile} className="mb-12 block size-16 rounded-site-control sm:mb-20 sm:size-20" />
              <dd className={cn("site-title order-1 text-[44px] leading-none tabular-nums sm:text-[68px]", color)}>
                <CountUp value={stat.value} />
                {stat.suffix}
              </dd>
              <dt className="order-2 mt-3 text-[15px] font-medium text-white/80 sm:text-[17px]">{stat.label}</dt>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
