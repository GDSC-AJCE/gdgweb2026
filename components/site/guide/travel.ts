import { allPerches, type PerchSpec } from "./perches";

export const ASPECT = 1240 / 1360;
const HEADER = 72;
/** How much of a perch must be on screen before the guide goes to it, and before it gives up on it. */
const ARRIVE_AT = 0.6;
const LEAVE_AT = 0.3;
/** The giant one sets off early, while there is still room above its clouds to jump. */
const ARRIVE_PEEK_AT = 0.9;
const LEAVE_PEEK_AT = 0.8;

export interface Rect {
  x: number;
  y: number;
  width: number;
}

export interface Target {
  /** Changes whenever the guide has somewhere new to go. */
  key: HTMLElement | string;
  rect: Rect;
  perch: HTMLElement | null;
  spec: PerchSpec | null;
}

/** A giant one is cut off by its section, so it has only as long as the section has. */
function bottomOf(el: HTMLElement, box: DOMRect): number {
  const section = allPerches().get(el)?.isPeeking && el.closest("section");
  return section ? Math.min(box.bottom, section.getBoundingClientRect().bottom) : box.bottom;
}

/** How much of a perch is on screen. A giant counts as shown below the fold too: on a short screen that is where it starts. */
function shown(el: HTMLElement): { share: number; rect: Rect; middle: number } {
  const box = el.getBoundingClientRect();
  // A perch taller than the screen counts as fully shown once it fills it.
  const height = Math.min(bottomOf(el, box) - box.top || box.width * ASPECT, window.innerHeight - HEADER);
  const fold = allPerches().get(el)?.isPeeking ? Infinity : window.innerHeight;
  const visible = Math.min(bottomOf(el, box), fold) - Math.max(box.top, HEADER);
  const isOffSide = box.right < 0 || box.left > window.innerWidth;
  return {
    share: isOffSide || !height ? 0 : Math.max(0, visible / height),
    rect: { x: box.left, y: box.top, width: box.width },
    middle: box.top + (box.height || box.width * ASPECT) / 2,
  };
}

/** The perch the guide belongs on: the one it is on while that stays in view, else the most central. */
export function findPerch(current: HTMLElement | null): Target | null {
  const perches = allPerches();
  const spec = current && perches.get(current);
  if (current && spec) {
    const { share, rect } = shown(current);
    if (share > (spec.isPeeking ? LEAVE_PEEK_AT : LEAVE_AT)) return { key: current, perch: current, spec, rect };
  }
  let best: (Target & { off: number }) | null = null;
  for (const [el, next] of perches) {
    const { share, rect, middle } = shown(el);
    const off = Math.abs(middle - window.innerHeight / 2);
    if (share >= (next.isPeeking ? ARRIVE_PEEK_AT : ARRIVE_AT) && (!best || off < best.off)) best = { key: el, perch: el, spec: next, rect, off };
  }
  return best;
}

/** A target's place right now: perches move with the page. */
export function rectNow({ perch, rect }: Target): Rect {
  return perch?.isConnected ? shown(perch).rect : rect;
}

/** Just past the nearest edge, for when there is no room for it here. */
export function awayTarget(at: Rect): Target {
  const isLeft = at.x + at.width / 2 < window.innerWidth / 2;
  return { key: "away", perch: null, spec: null, rect: { ...at, x: isLeft ? -at.width * 1.2 : window.innerWidth + at.width * 0.2 } };
}

/** The bottom corner, changing sides from one section to the next so the eye follows it across. */
export function cornerTarget(section: number): Target {
  const isNarrow = window.innerWidth < 640;
  const width = isNarrow ? 116 : window.innerWidth < 1024 ? 170 : 224;
  const margin = isNarrow ? 8 : 20;
  const side = section % 2 === 1 ? "left" : "right";
  const x = side === "left" ? margin : document.documentElement.clientWidth - width - margin;
  return { key: `corner-${side}`, perch: null, spec: null, rect: { x, y: window.innerHeight - width * ASPECT - margin, width } };
}
