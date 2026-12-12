"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Heart, Shuffle } from "lucide-react";
import BlockTile from "@/components/site/blocks/BlockTile";
import { nextTile, shuffledTiles, tilesFromPicture, type TilePicture, type TileState } from "@/components/site/blocks/tiles";
import Perch from "@/components/site/guide/Perch";
import { type MascotMood } from "@/components/site/mascot/Mascot";
import Reveal from "@/components/site/Reveal";
import { Button } from "@/components/ui/Button";

const COLUMNS = 13;
const ROWS = 7;
const FIRST_PATTERN = 11;
const MAKING_OF_MS = 3200;

const GDG: TilePicture = [
  ".............",
  ".bbb.rr..yyy.",
  ".b...r.r.y...",
  ".b.b.r.r.y.y.",
  ".b.b.r.r.y.y.",
  ".bbb.rr..yyy.",
  ".............",
];
const HEART: TilePicture = [
  "...rr...rr...",
  "..rrrr.rrrr..",
  "..rrrrrrrrr..",
  "...rrrrrrr...",
  "....rrrrr....",
  ".....rrr.....",
  "......r......",
];

interface Comment {
  mood: MascotMood;
  say?: string;
}

const RESTING: Comment = { mood: "idle" };
const LINES = ["Tap a tile. Go on.", "I'm made of blocks too!", "Ooh, do that one again."];

/** A wall of blocks to play with: sweep to turn them, tap to swap them, or ask for a picture. */
export default function HomePlayground() {
  const [tiles, setTiles] = useState<TileState[]>(() => shuffledTiles(COLUMNS * ROWS, FIRST_PATTERN));
  const [comment, setComment] = useState<Comment>(RESTING);
  const lastTile = useRef<number | null>(null);
  const restTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(restTimer.current), []);

  const react = (next: Comment) => {
    clearTimeout(restTimer.current);
    setComment(next);
    restTimer.current = setTimeout(() => setComment(RESTING), MAKING_OF_MS);
  };

  const tileAt = (event: PointerEvent): number | null => {
    const tile = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-tile]");
    return tile ? Number(tile.dataset.tile) : null;
  };

  const change = (index: number, update: (tile: TileState) => TileState) =>
    setTiles((current) => current.map((tile, i) => (i === index ? update(tile) : tile)));

  const sweep = (event: PointerEvent) => {
    const index = tileAt(event);
    if (index === null || index === lastTile.current) return;
    lastTile.current = index;
    change(index, (tile) => ({ ...tile, turn: tile.turn + 1 }));
  };

  const tap = (event: PointerEvent) => {
    const index = tileAt(event);
    if (index === null) return;
    lastTile.current = index;
    change(index, nextTile);
  };

  const shuffle = () => {
    setTiles((current) => shuffledTiles(current.length, Date.now(), current));
    react({ mood: "shuffle", say: "Mix it up!" });
  };

  const draw = (picture: TilePicture, next: Comment) => {
    setTiles((current) => tilesFromPicture(picture, current));
    react(next);
  };

  return (
    <section aria-labelledby="blocks-heading" className="bg-white pb-6 pt-16 sm:pt-24">
      <Reveal className="mx-auto w-full max-w-[1120px] px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row sm:items-end">
          <div className="max-w-[600px] sm:pb-10">
            <p className="site-kicker mb-3 text-site-muted">Play with it</p>
            <h2 id="blocks-heading" className="site-title text-[34px] leading-[1.08] sm:text-[48px]">
              Four colours. <span className="block text-site-muted">Make anything with them.</span>
            </h2>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="blue" size="square" onClick={shuffle}>
                <Shuffle className="h-4 w-4" aria-hidden /> Shuffle
              </Button>
              <Button variant="frame" size="square" onClick={() => draw(GDG, { mood: "cheer", say: "That's us!" })}>
                Spell GDG
              </Button>
              <Button variant="frame" size="square" onClick={() => draw(HEART, { mood: "love", say: "Aww, for me?" })}>
                <Heart className="h-4 w-4" aria-hidden /> Draw a heart
              </Button>
            </div>
          </div>
          <Perch
            mood={comment.mood}
            say={comment.say}
            greeting="Tap a tile!"
            lines={LINES}
            className="-mb-2 mt-12 w-[220px] shrink-0 sm:mr-6 sm:mt-0 sm:w-[300px]"
          />
        </div>
        <div
          className="block-board relative grid overflow-hidden rounded-site-media sm:rounded-site-card"
          style={{ gridTemplateColumns: `repeat(${COLUMNS}, 1fr)` }}
          onPointerMove={sweep}
          onPointerLeave={() => (lastTile.current = null)}
          onPointerDown={tap}
          aria-hidden
        >
          {tiles.map((tile, i) => (
            <BlockTile key={i} tile={tile} index={i} className="block aspect-square" />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
