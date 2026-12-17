/** The block alphabet: simple shapes on a 100 × 100 tile, in pairs of Google colours. */

export const TILE_SHAPES = [
  { id: "quarter", d: "M0 0H100A100 100 0 0 1 0 100Z" },
  { id: "circle", d: "M50 12A38 38 0 1 1 49.9 12Z" },
  { id: "capsule", d: "M32 18H68A32 32 0 0 1 68 82H32A32 32 0 0 1 32 18Z" },
  { id: "leaf", d: "M0 0H50A50 50 0 0 1 100 50V100H50A50 50 0 0 1 0 50Z" },
  { id: "half", d: "M0 50A50 50 0 0 1 100 50V100H0Z" },
  { id: "stripes", d: "M0 0H20V100H0ZM40 0H60V100H40ZM80 0H100V100H80Z" },
  { id: "bracket", d: "M62 14L80 32L62 50L80 68L62 86L26 50Z" },
  { id: "bowtie", d: "M0 0L50 50L100 0V100L50 50L0 100Z" },
  { id: "rings", d: "M0 0H100A100 100 0 0 1 0 100V66A66 66 0 0 0 66 0H34A34 34 0 0 1 0 34Z" },
  { id: "flower", d: "M50 50A25 25 0 1 1 50 0.1A25 25 0 1 1 50 50A25 25 0 1 1 99.9 50A25 25 0 1 1 50 50A25 25 0 1 1 50 99.9A25 25 0 1 1 50 50A25 25 0 1 1 0.1 50A25 25 0 1 1 50 50Z" },
] as const;

export interface TileColors {
  bg: string;
  fg: string;
}

const BLUE = "var(--color-g-blue)";
const RED = "var(--color-g-red)";
const YELLOW = "var(--color-g-yellow)";
const GREEN = "var(--color-g-green)";
const INK = "var(--color-site-ink)";

export const TILE_COLORS: readonly TileColors[] = [
  { bg: BLUE, fg: "var(--color-tag-blue)" },
  { bg: "var(--color-tag-red)", fg: RED },
  { bg: YELLOW, fg: INK },
  { bg: "var(--color-tag-green)", fg: GREEN },
  { bg: RED, fg: YELLOW },
  { bg: "var(--color-tag-blue)", fg: BLUE },
  { bg: GREEN, fg: "#ffffff" },
  { bg: "var(--color-tag-yellow)", fg: YELLOW },
  { bg: BLUE, fg: YELLOW },
  { bg: INK, fg: RED },
];

export interface TileState {
  /** Index into TILE_SHAPES, or null for a plain tile. */
  shape: number | null;
  /** Index into TILE_COLORS. */
  color: number;
  /** Quarter turns. Only ever grows, so the tile never spins back. */
  turn: number;
}

/** Small seeded generator, so the server and the browser draw the same first pattern. */
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (random: () => number, length: number): number => Math.floor(random() * length);

export function shuffledTiles(count: number, seed: number, previous?: readonly TileState[]): TileState[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, (_, i) => ({
    shape: pick(random, TILE_SHAPES.length),
    color: pick(random, TILE_COLORS.length),
    turn: (previous?.[i]?.turn ?? 0) + 1 + pick(random, 3),
  }));
}

export function nextTile(tile: TileState): TileState {
  return {
    shape: ((tile.shape ?? -1) + 1) % TILE_SHAPES.length,
    color: (tile.color + 3) % TILE_COLORS.length,
    turn: tile.turn + 1,
  };
}

/** A picture in text: "." is a plain tile, letters are b(lue), r(ed), y(ellow), g(reen). */
export type TilePicture = readonly string[];

const PICTURE_COLORS: Record<string, number> = { b: 0, r: 4, y: 2, g: 6 };
const PLAIN_COLOR = 7;
const SOLID_SHAPE = 1;

export function tilesFromPicture(picture: TilePicture, previous: readonly TileState[]): TileState[] {
  return [...picture.join("")].map((letter, i) => {
    const turn = (previous[i]?.turn ?? 0) + 1;
    if (letter === ".") return { shape: null, color: PLAIN_COLOR, turn };
    return { shape: SOLID_SHAPE, color: PICTURE_COLORS[letter], turn };
  });
}
