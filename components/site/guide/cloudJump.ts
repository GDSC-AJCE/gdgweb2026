import { gsap } from "@/lib/gsap";
import { ASPECT, rectNow, type Rect, type Target } from "./travel";

const DUCK_S = 0.26;
const RISE_S = 0.42;
const FALL_S = 0.55;
const DIVE_S = 0.36;
const PULL_UP_S = 0.6;
/** Gap between its feet and the clouds at the top of the jump. */
const CLEARANCE = 14;
/** Size it dives at, when it comes back from somewhere out of sight. */
const DIVE_WIDTH = 280;
const DEFAULT_EDGE = 85;

/** Between the giant one behind the clouds of the home hero and a spot elsewhere on the page. */
export interface CloudJump {
  way: "out" | "in";
  /** The giant's perch, behind the clouds. */
  clouds: Target;
  from: Rect;
  startsAt: number;
  /** It was out of sight, so it only has to pull itself up. */
  isPullUpOnly: boolean;
}

export interface CloudPlace {
  rect: Rect;
  isBehindClouds: boolean;
  pose: "peek" | "tumble";
  /** Degrees. */
  turn: number;
  stretch: number;
  isOver: boolean;
}

const easeIn = (t: number) => t * t;
const easeOut = (t: number) => 1 - (1 - t) ** 2;
const overshoot = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const { interpolate } = gsap.utils;

/** Where the top of the clouds is on screen right now. */
function edgeOf(perch: HTMLElement): number {
  const section = perch.closest("section") ?? perch;
  const height = parseFloat(getComputedStyle(perch).getPropertyValue("--cloud-edge")) || DEFAULT_EDGE;
  return section.getBoundingClientRect().bottom - height;
}

export function planCloudJump(way: CloudJump["way"], clouds: Target, at: Rect, startsAt: number, isSeen: boolean): CloudJump {
  const isGiant = at.width > DIVE_WIDTH * 1.5;
  const from = isGiant ? { ...at, width: DIVE_WIDTH } : at;
  return { way, clouds, from, startsAt, isPullUpOnly: way === "in" && !isSeen };
}

/** Ducks under the clouds, shoots up out of them and somersaults down to `to`. */
function out(giant: Rect, edge: number, to: Rect, isLeaving: boolean, s: number): CloudPlace {
  if (s < DUCK_S) {
    const drop = easeIn(s / DUCK_S) * (edge + 10 - giant.y);
    return { rect: { ...giant, y: giant.y + drop }, isBehindClouds: true, pose: "peek", turn: 0, stretch: 0, isOver: false };
  }
  const { width } = to;
  const t = Math.min(1, (s - DUCK_S) / (RISE_S + FALL_S));
  const top = Math.min(edge - width * ASPECT - CLEARANCE, to.y - CLEARANCE);
  const isRising = s < DUCK_S + RISE_S;
  const rising = Math.min(1, (s - DUCK_S) / RISE_S);
  const falling = Math.max(0, (s - DUCK_S - RISE_S) / FALL_S);
  const x = interpolate(giant.x + (giant.width - width) / 2, to.x, t);
  const y = isRising ? interpolate(edge + 10, top, easeOut(rising)) : interpolate(top, to.y, easeIn(Math.min(1, falling)));
  const way = to.x < giant.x + giant.width / 2 ? -1 : 1;
  return {
    rect: { x, y, width },
    isBehindClouds: isRising,
    pose: "tumble",
    turn: way * 360 * easeOut(Math.min(1, falling)),
    stretch: isRising ? 0.14 * (1 - rising) : 0.08 * Math.min(1, falling),
    isOver: isLeaving || t >= 1,
  };
}

/** Jumps up over the clouds, dives in head over heels, and the giant pulls itself up from behind them. */
function back({ from, isPullUpOnly }: CloudJump, giant: Rect, edge: number, elapsed: number): CloudPlace {
  const s = isPullUpOnly ? elapsed + RISE_S + DIVE_S : elapsed;
  const middle = giant.x + giant.width / 2;
  if (s < RISE_S + DIVE_S) {
    const { width } = from;
    const top = Math.min(edge - width * ASPECT - CLEARANCE, from.y - CLEARANCE);
    const isRising = s < RISE_S;
    const t = isRising ? s / RISE_S : (s - RISE_S) / DIVE_S;
    return {
      rect: {
        x: interpolate(from.x, middle - width / 2, s / (RISE_S + DIVE_S)),
        y: isRising ? interpolate(from.y, top, easeOut(t)) : interpolate(top, edge + 10, easeIn(t)),
        width,
      },
      isBehindClouds: !isRising,
      pose: "tumble",
      turn: (middle < from.x ? -1 : 1) * 180 * easeIn(s / (RISE_S + DIVE_S)),
      stretch: isRising ? 0.12 * (1 - t) : 0.1 * t,
      isOver: false,
    };
  }
  const t = Math.min(1, (s - RISE_S - DIVE_S) / PULL_UP_S);
  const hidden = edge + 10 - giant.y;
  return { rect: { ...giant, y: giant.y + hidden * (1 - overshoot(t)) }, isBehindClouds: true, pose: "peek", turn: 0, stretch: 0, isOver: t >= 1 };
}

export function cloudPlace(jump: CloudJump, target: Target, now: number): CloudPlace {
  const perch = jump.clouds.perch as HTMLElement;
  const giant = rectNow(jump.clouds);
  const elapsed = (now - jump.startsAt) / 1000;
  if (jump.way === "in") return back(jump, giant, edgeOf(perch), elapsed);
  const isLeaving = target.key === "away";
  const isDucked = elapsed >= DUCK_S;
  return out(giant, edgeOf(perch), rectNow(target), isLeaving && isDucked, elapsed);
}
