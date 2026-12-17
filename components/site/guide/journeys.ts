import type { Rect } from "./travel";

/** The ways the guide gets from one spot to the next. Each is also the name of its Rive animation. */
export type Journey = "leap" | "tumble" | "skate" | "float" | "fly";

/** Time to crouch before it takes off. The Leap animation kicks off at this moment too. */
export const CROUCH_MS = 170;
const LONG_JUMP = 640;
const SQUASH = 0.2;

interface Style {
  pxPerSecond: number;
  min: number;
  max: number;
}

const STYLES: Record<Journey, Style> = {
  leap: { pxPerSecond: 1050, min: 0.58, max: 0.85 },
  tumble: { pxPerSecond: 1050, min: 0.8, max: 1.15 },
  skate: { pxPerSecond: 850, min: 0.8, max: 1.4 },
  float: { pxPerSecond: 420, min: 1.2, max: 1.9 },
  fly: { pxPerSecond: 900, min: 0.8, max: 1.3 },
};

export interface Trip {
  journey: Journey;
  /** Where it left the ground. Follows the old spot while it is still crouching. */
  from: Rect;
  /** Speed it already had, in px per second, when it changed its mind in mid-air. */
  speed: { x: number; y: number };
  startsAt: number;
  launchesAt: number;
  seconds: number;
}

export interface Place {
  rect: Rect;
  /** Degrees. */
  turn: number;
  scaleX: number;
  scaleY: number;
}

/** What suits the way: balloons down from above, the rocket up from below, jumps for anything in sight. */
export function pickJourney(from: Rect, to: Rect, isEntering: boolean): Journey {
  if (isEntering) return from.y < to.y ? "float" : "fly";
  return Math.hypot(to.x - from.x, to.y - from.y) > LONG_JUMP ? "tumble" : "leap";
}

/** `speed` is null on the ground. In the air there is nothing to push off from, so it skips the crouch. */
export function planTrip(journey: Journey, from: Rect, to: Rect, now: number, speed: Trip["speed"] | null): Trip {
  const { pxPerSecond, min, max } = STYLES[journey];
  const seconds = Math.min(max, Math.max(min, Math.hypot(to.x - from.x, to.y - from.y) / pxPerSecond));
  return { journey, from, speed: speed ?? { x: 0, y: 0 }, startsAt: now, launchesAt: speed ? now : now + CROUCH_MS, seconds };
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const hill = (t: number) => 4 * t * (1 - t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Squashed flat for a moment after touching down, then wobbling back. */
export function landing(secondsSince: number): { scaleX: number; scaleY: number } {
  const wobble = Math.exp(-7.5 * secondsSince) * Math.sin(21 * secondsSince);
  return { scaleX: 1 + wobble * SQUASH * 0.7, scaleY: 1 - wobble * SQUASH };
}

/** Sinking into its knees before it jumps. */
export function crouching({ journey, startsAt }: Trip, now: number): { scaleX: number; scaleY: number } {
  const depth = smooth(clamp01((now - startsAt) / CROUCH_MS)) * (journey === "leap" ? 0.08 : 0.16);
  return { scaleX: 1 + depth * 0.7, scaleY: 1 - depth };
}

/** Stretched as it shoots off and again as it reaches for the ground. */
const stretching = (t: number) => 0.13 * clamp01(1 - t / 0.3) * clamp01(t / 0.05) + 0.08 * clamp01((t - 0.72) / 0.2);

interface Flourish {
  lift?: number;
  sway?: number;
  turn?: number;
  stretch?: number;
}

/** The height, lean and stretch that give each journey its character, `t` of the way there. */
function flourish(journey: Journey, t: number, way: number, reach: number, width: number): Flourish {
  switch (journey) {
    case "leap":
      return { lift: hill(t) * Math.min(230, reach * 0.22 + 90), turn: way * mix(13, -9, t) * Math.sqrt(hill(t)), stretch: stretching(t) };
    case "tumble":
      return { lift: hill(t) * Math.min(280, reach * 0.2 + 120), turn: way * 360 * smooth(clamp01((t - 0.04) / 0.88)), stretch: stretching(t) * 0.5 };
    case "skate":
      // One little jump on the way.
      return { lift: t > 0.45 && t < 0.85 ? hill((t - 0.45) / 0.4) * width * 0.3 : 0, turn: way * -7 * hill(t) };
    case "float":
      return { sway: Math.sin(t * Math.PI * 3) * 34 * hill(t), turn: Math.sin(t * Math.PI * 3 + 0.9) * 8 * hill(t) };
    case "fly":
      return { lift: hill(t) * Math.min(90, reach * 0.12 + 20), turn: way * -11 * Math.cos(Math.PI * t) * hill(t) };
  }
}

/** Where it is in the air, on its way to `to`, which may itself be moving with the page. */
export function flying({ journey, from, speed, launchesAt, seconds }: Trip, to: Rect, now: number): Place & { isOver: boolean } {
  const t = clamp01((now - launchesAt) / (seconds * 1000));
  const carry = t * (1 - t) ** 3 * seconds;
  const width = mix(from.width, to.width, smooth(t));
  // Jumps travel at an even speed and fall under gravity; everything else eases in and out.
  let along = smooth(t);
  if (journey === "leap" || journey === "tumble") along = t;
  const { lift = 0, sway = 0, turn = 0, stretch = 0 } = flourish(journey, t, to.x < from.x ? -1 : 1, Math.abs(to.x - from.x), width);
  return {
    rect: { x: mix(from.x, to.x, along) + speed.x * carry + sway, y: mix(from.y, to.y, along) + speed.y * carry - lift, width },
    turn,
    scaleX: 1 - stretch * 0.6,
    scaleY: 1 + stretch,
    isOver: t >= 1,
  };
}
