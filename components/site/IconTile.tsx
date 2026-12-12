"use client";

import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import { prefersReducedMotion } from "@/lib/reducedMotion";

export interface TileFace {
  name: string;
  Icon: IconType;
  /** Tile background. */
  bg: string;
  /** Glyph colour. */
  fg: string;
}

interface IconTileProps {
  faces: TileFace[];
  /** Time between automatic swaps. */
  interval?: number;
  /** Offset before the first swap, so neighbouring tiles don't move in unison. */
  offset?: number;
  paused?: boolean;
}

/**
 * Icon tile that sits inside a headline and blur-swaps through its faces.
 * Click to advance. Decorative: the headline's text carries the meaning.
 */
export default function IconTile({ faces, interval = 4200, offset = 0, paused = false }: IconTileProps) {
  const [index, setIndex] = useState(0);
  const advance = () => setIndex((i) => (i + 1) % faces.length);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const tick = () => {
      if (!document.hidden) setIndex((i) => (i + 1) % faces.length);
    };
    let repeat: ReturnType<typeof setInterval> | undefined;
    const first = setTimeout(() => {
      tick();
      repeat = setInterval(tick, interval);
    }, interval / 2 + offset);
    return () => {
      clearTimeout(first);
      clearInterval(repeat);
    };
  }, [faces.length, interval, offset, paused]);

  return (
    <button type="button" tabIndex={-1} className="site-tile" title={faces[index].name} onClick={advance}>
      {faces.map(({ name, Icon, bg, fg }, i) => (
        <span key={name} className="site-tile-face" data-active={i === index} style={{ background: bg, color: fg }}>
          <Icon className="h-[58%] w-[58%]" />
        </span>
      ))}
    </button>
  );
}
