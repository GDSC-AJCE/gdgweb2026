import { useEffect, useRef, useState, type RefObject } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { playSound } from "@/lib/sound";
import { cloudPlace, planCloudJump, type CloudJump } from "./cloudJump";
import { crouching, flying, landing, pickJourney, planTrip, type Journey, type Trip } from "./journeys";
import type { PerchSpec } from "./perches";
import { ASPECT, awayTarget, cornerTarget, findPerch, rectNow, type Rect, type Target } from "./travel";

const SECTION_LINE = 0.55;
/** A new spot must hold this long before the guide sets off, so quick scrolling doesn't make it dither. */
const DECIDE_MS = 160;
/** Carried speed is capped: a fast scroll is not the guide's own speed. */
const MAX_SPEED = 900;
/** Long enough for the landing wobble to die out. */
const LANDING_S = 0.8;
const ENTRANCE_WIDTH = 240;
/** How long it waits for a new page to offer it a perch. */
const HOLD_MS = 700;
/** Jumps look the same both ways; these have a front. */
const FACES_AHEAD: Journey[] = ["skate", "fly"];

/** Crouching is the moment before it takes off. */
export type Motion = "rest" | "crouch" | "peek" | Journey;

export interface GuideState {
  motion: Motion;
  isLeftward: boolean;
  /** Resting spot, or null in the corner. */
  spec: PerchSpec | null;
  perch: HTMLElement | null;
  /** Id of the section being read, when resting in the corner. */
  section: string | null;
  side: "left" | "right";
  isVisible: boolean;
}

const INITIAL: GuideState = { motion: "rest", isLeftward: false, spec: null, perch: null, section: null, side: "right", isVisible: false };

interface Options {
  host: HTMLElement | null;
  layer: RefObject<HTMLElement | null>;
  sections: string[];
  isCornerAllowed: boolean;
}

/** Something else is already showing the mascot, or the footer's playground needs the room. */
function isTaken(host: HTMLElement): boolean {
  return [...document.querySelectorAll("main .site-mascot, footer")].some((el) => {
    if (host.contains(el)) return false;
    const { top, bottom } = el.getBoundingClientRect();
    return bottom > 90 && top < window.innerHeight - 40;
  });
}

function sectionInView(sections: string[]): number {
  const line = window.innerHeight * SECTION_LINE;
  return sections.findIndex((id) => {
    const box = document.getElementById(id)?.getBoundingClientRect();
    return box && box.top < line && box.bottom > line;
  });
}

const isOnScreen = ({ x, y, width }: Rect) => x + width > 0 && x < window.innerWidth && y + width * ASPECT > 0 && y < window.innerHeight;

/** From a spot far up or down the page, it enters from the edge of the screen. */
const atEdge = (at: Rect): Rect => ({ ...at, y: gsap.utils.clamp(-at.width, window.innerHeight, at.y) });

/**
 * Moves the one mascot between perches and the corner of the screen. While it rests on a perch
 * its element lives inside it, so it scrolls with the page. To move on it crouches, jumps and
 * crosses a fixed layer (see journeys.ts), then squashes as it lands.
 */
export function useGuideTravel({ host, layer, sections, isCornerAllowed }: Options): GuideState {
  const [state, setState] = useState<GuideState>(INITIAL);
  const options = useRef({ sections, isCornerAllowed });
  options.current = { sections, isCornerAllowed };

  useEffect(() => {
    if (!host) return;
    const isReduced = prefersReducedMotion();
    let goal: Target | null = null;
    /** Where it stands while it crouches for the next jump. */
    let ground: Target | null = null;
    let candidate: { key: Target["key"]; since: number } | null = null;
    // The first time anyone sees it, it drops in from above.
    let at: Rect = { x: (window.innerWidth - ENTRANCE_WIDTH) / 2, y: -ENTRANCE_WIDTH * 1.4, width: ENTRANCE_WIDTH };
    let speed = { x: 0, y: 0 };
    let trip: Trip | null = null;
    let cloudJump: CloudJump | null = null;
    let hasEntered = false;
    let hasLaunched = false;
    let landedAt = -Infinity;
    let pageSeenAt = performance.now();
    let before = performance.now();
    let last = "";
    let lastPerch: HTMLElement | null = null;

    const pose = (turn: number, scaleX: number, scaleY: number) => {
      host.style.setProperty("--turn", `${turn.toFixed(2)}deg`);
      host.style.setProperty("--squash", `${scaleX.toFixed(4)} ${scaleY.toFixed(4)}`);
    };
    const float = (rect: Rect) => {
      if (host.parentElement !== layer.current) layer.current?.append(host);
      host.style.width = `${rect.width}px`;
      host.style.transform = `translate(${rect.x}px, ${rect.y}px)`;
    };
    const settle = (el: HTMLElement) => {
      if (host.parentElement === el && host.style.width === "100%") return;
      host.style.width = "100%";
      host.style.transform = "";
      el.append(host);
    };
    /** Behind the clouds it has to be inside their section, not on the layer above the page. */
    const hideBehind = (el: HTMLElement, rect: Rect) => {
      const box = el.getBoundingClientRect();
      if (host.parentElement !== el) el.append(host);
      host.style.width = `${rect.width}px`;
      host.style.transform = `translate(${rect.x - box.left}px, ${rect.y - box.top}px)`;
    };
    const publish = (next: GuideState) => {
      const signature = JSON.stringify([next.motion, next.isLeftward, next.spec, next.section, next.side, next.isVisible]);
      if (signature === last && next.perch === lastPerch) return;
      last = signature;
      lastPerch = next.perch;
      setState(next);
    };

    /** Where it should be, sticking to the current goal until a new one has lasted a moment. */
    const decide = (section: number, now: number): Target => {
      const { isCornerAllowed } = options.current;
      const wanted = findPerch(goal?.perch ?? null) ?? (isCornerAllowed && !isTaken(host) ? cornerTarget(section) : awayTarget(at));
      const isGoalGone = !goal || (goal.perch && !goal.perch.isConnected);
      if (isReduced || isGoalGone || goal?.key === wanted.key) {
        candidate = null;
        return wanted;
      }
      if (candidate?.key !== wanted.key) candidate = { key: wanted.key, since: now };
      return now - candidate.since >= DECIDE_MS ? wanted : (goal ?? wanted);
    };

    /** Between pages it stays where it is, alone on the stage, until the next one is there. */
    const isBetweenPages = (now: number): boolean => {
      if (isReduced || trip || !goal?.perch || !isOnScreen(at)) return false;
      if (document.documentElement.dataset.leaving) return true;
      if (goal.perch.isConnected) pageSeenAt = now;
      return !goal.perch.isConnected && now - pageSeenAt < HOLD_MS && !findPerch(null);
    };

    const setOff = (next: Target, now: number) => {
      const isInAir = trip !== null && now >= trip.launchesAt;
      const isSeen = isOnScreen(at);
      trip = null;
      ground = null;
      hasLaunched = false;
      // Out of sight already: no need to act out leaving.
      if (isReduced || (next.key === "away" && !isSeen)) return;
      const isFromClouds = isSeen && goal?.spec?.isPeeking && goal.perch?.isConnected;
      if (next.spec?.isPeeking || (goal && isFromClouds)) {
        hasEntered = true;
        cloudJump = next.spec?.isPeeking ? planCloudJump("in", next, atEdge(at), now, isSeen) : planCloudJump("out", goal as Target, at, now, true);
        return;
      }
      const from = atEdge(at);
      let journey = (isSeen && next.spec?.arriveBy) || pickJourney(from, next.rect, !isSeen);
      if (!hasEntered) journey = "tumble";
      hasEntered = true;
      const isOnGround = isSeen && !isInAir;
      if (isOnGround && goal && (!goal.perch || goal.perch.isConnected)) ground = goal;
      trip = planTrip(journey, from, next.rect, now, isOnGround ? null : speed);
    };

    /** Advances the jump and returns where that puts it. */
    const act = (target: Target, now: number): Rect => {
      const rect = rectNow(target);
      if (!trip) {
        const { scaleX, scaleY } = landing(Math.min(LANDING_S, (now - landedAt) / 1000));
        pose(0, scaleX, scaleY);
        return rect;
      }
      if (now < trip.launchesAt) {
        trip = { ...trip, from: ground ? rectNow(ground) : trip.from };
        const { scaleX, scaleY } = crouching(trip, now);
        pose(0, scaleX, scaleY);
        return trip.from;
      }
      if (!hasLaunched) playSound(trip.journey === "float" ? "float" : "leap");
      hasLaunched = true;
      const place = flying(trip, rect, now);
      pose(place.turn, place.scaleX, place.scaleY);
      if (place.isOver) {
        trip = null;
        landedAt = now;
        if (target.key !== "away") playSound("land");
      }
      return place.rect;
    };

    /** In or out of the clouds of the home hero. Returns false once that is over. */
    const actInClouds = (jump: CloudJump, target: Target, now: number): boolean => {
      const { rect, isBehindClouds, pose: motion, turn, stretch, isOver } = cloudPlace(jump, target, now);
      if (isOver) {
        cloudJump = null;
        delete host.dataset.jumping;
        pose(0, 1, 1);
        if (target.key === "away") at = { ...at, width: ENTRANCE_WIDTH, y: window.innerHeight };
        else if (jump.way === "out") {
          landedAt = now;
          playSound("land");
        }
        return false;
      }
      const wasInFront = host.parentElement === layer.current;
      if (motion === "tumble" && !host.dataset.jumping) playSound("leap");
      // The hands let go of the cloud while this is set.
      if (motion === "tumble" || jump.way === "out") host.dataset.jumping = motion;
      else delete host.dataset.jumping;
      pose(turn, 1 - stretch * 0.6, 1 + stretch);
      if (isBehindClouds) hideBehind(jump.clouds.perch as HTMLElement, rect);
      else float(rect);
      if (jump.way === "in" && isBehindClouds && wasInFront) playSound("float");
      host.style.visibility = "visible";
      at = rect;
      speed = { x: 0, y: 0 };
      publish({ ...INITIAL, motion, isVisible: true });
      return true;
    };

    const tick = () => {
      const now = performance.now();
      const seconds = Math.max(0.001, (now - before) / 1000);
      before = now;
      // The opening screen covers everything: wait, so the first move is seen.
      if (document.documentElement.dataset.intro === "play") return;
      if (isBetweenPages(now)) {
        pose(0, 1, 1);
        float(at);
        return;
      }
      const areCloudsGone = cloudJump && !cloudJump.clouds.perch?.isConnected;
      if (areCloudsGone) {
        cloudJump = null;
        delete host.dataset.jumping;
      }
      if (cloudJump && goal && actInClouds(cloudJump, goal, now)) return;

      const { sections } = options.current;
      const index = sectionInView(sections);
      const next = decide(index, now);
      if (next.key !== goal?.key) setOff(next, now);
      goal = next;
      if (cloudJump && actInClouds(cloudJump, goal, now)) return;

      const rect = act(goal, now);
      const isCrouching = trip !== null && now < trip.launchesAt;
      const limit = gsap.utils.clamp(-MAX_SPEED, MAX_SPEED);
      speed = trip && !isCrouching ? { x: limit((rect.x - at.x) / seconds), y: limit((rect.y - at.y) / seconds) } : { x: 0, y: 0 };
      at = rect;

      if (goal.key === "away" && !trip) {
        host.style.visibility = "hidden";
        publish(INITIAL);
        return;
      }
      host.style.visibility = "visible";
      const spot = isCrouching ? ground : trip ? null : goal;
      if (spot?.perch) settle(spot.perch);
      else float(rect);

      // Leap includes its own crouch; everything else starts once it is off the ground.
      const isWaiting = isCrouching && trip?.journey !== "leap";
      publish({
        motion: trip ? (isWaiting ? "crouch" : trip.journey) : "rest",
        isLeftward: trip !== null && FACES_AHEAD.includes(trip.journey) && goal.rect.x < trip.from.x,
        spec: !trip || isWaiting ? (spot?.spec ?? null) : null,
        perch: trip ? null : goal.perch,
        section: !goal.perch && !trip ? (sections[index] ?? null) : null,
        side: at.x + at.width / 2 < window.innerWidth / 2 ? "left" : "right",
        isVisible: true,
      });
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      host.remove();
    };
  }, [host, layer]);

  return state;
}
