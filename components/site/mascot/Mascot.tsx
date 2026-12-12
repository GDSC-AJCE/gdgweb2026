"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/reducedMotion";
import { cn } from "@/lib/utils";
import type { MascotPose, MascotRig } from "./rig";

export type MascotMood = Exclude<MascotPose, "enter">;

const PRELOAD_MARGIN = "400px";
const GREETING_MS = 5200;
const REPLY_MS = 3600;
const LANDING_MS = 850; // replies wait for the jump to finish, or the bubble would cover the face
const STILL_REACTION_MS = 1400;
const GLANCE_EVERY_MS = 3800;
const GAZE_RANGE_PX = 420;
const FIDGET_EVERY_MS = 11000;

interface Reaction {
  pose: MascotPose;
  /** How long a looping pose plays before it settles. */
  forMs?: number;
}

/** Answers to a click, in turn. */
const POKE_REACTIONS: Reaction[] = [
  { pose: "backflip" },
  { pose: "shuffle" },
  { pose: "love", forMs: 3200 },
  { pose: "cool" },
  { pose: "juggle", forMs: 4000 },
  { pose: "clap", forMs: 2200 },
  { pose: "dizzy", forMs: 3000 },
  { pose: "graduate" },
  { pose: "laugh", forMs: 2000 },
];
/** What it gets up to when nobody needs it. */
const FIDGETS: Reaction[] = [
  { pose: "juggle", forMs: 6000 },
  { pose: "lookAround" },
  { pose: "vibe", forMs: 6400 },
  { pose: "search", forMs: 6600 },
  { pose: "idea" },
  { pose: "stretch" },
  { pose: "code", forMs: 7200 },
  { pose: "float", forMs: 8000 },
];
const ONE_SHOT_MOODS: MascotMood[] = ["wave", "cheer", "bow", "stretch", "lookAround", "shock", "taDa", "backflip", "shuffle", "graduate", "idea", "cool"];
const BURST_COLORS = ["var(--color-g-blue)", "var(--color-g-red)", "var(--color-g-yellow)", "var(--color-g-green)"];
const BURST_PIECES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const reach = 150 + (i % 3) * 34;
  return {
    "--burst-x": `${Math.round(Math.cos(angle) * reach)}px`,
    "--burst-y": `${Math.round(Math.sin(angle) * reach * 0.8 - 40)}px`,
    "--burst-turn": `${Math.round((angle * 180) / Math.PI)}deg`,
    background: BURST_COLORS[i % BURST_COLORS.length],
  } as CSSProperties;
});

const DEFAULT_LINES = ["High five!", "You found the jump button.", "Built by students, for students.", "One more time?"];

interface MascotProps {
  /** What the mascot does while nothing else is happening. Moods such as "wave" and "cheer" play once, then it idles. */
  mood?: MascotMood;
  /** Drops in from above the first time it scrolls into view. */
  entrance?: boolean;
  /** Said once, shortly after it appears. */
  greeting?: string;
  /** Controlled speech. Overrides everything else. */
  say?: string;
  /** Set to false when `say` only repeats what the page already tells screen readers. */
  isSayAnnounced?: boolean;
  /** Replies cycled through when it is clicked. */
  lines?: string[];
  /** Set to false for small decorative uses. */
  interactive?: boolean;
  /** Load and start animating immediately without waiting for IntersectionObserver. */
  eager?: boolean;
  /** Called once the rig has started animating. */
  onReady?: () => void;
  className?: string;
}

/** One-shot moods settle into idle. */
function restingPose(mood: MascotMood): MascotMood {
  return ONE_SHOT_MOODS.includes(mood) ? "idle" : mood;
}

interface Speech {
  text: string;
  /** Greetings are decoration; replies and controlled speech are announced. */
  isAnnounced: boolean;
}

/**
 * The chapter mascot. Shows a plain image until it nears the viewport, then loads
 * the rig: it breathes, blinks, follows the pointer and reacts to clicks. Buttons
 * and links inside the closest [data-mascot-stage] make it jump when hovered.
 */
export default function Mascot({
  mood = "idle",
  entrance = false,
  greeting,
  say,
  isSayAnnounced = true,
  lines = DEFAULT_LINES,
  interactive = true,
  eager = false,
  onReady,
  className,
}: MascotProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const rigRef = useRef<MascotRig | null>(null);
  const moodRef = useRef<MascotMood>(mood);
  const isVisibleRef = useRef(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  // Read once, when it first appears: changing them later must not restart the mascot.
  const introRef = useRef({ entrance, greeting });
  const stillTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const speechTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isReady, setIsReady] = useState(false);
  const [speech, setSpeech] = useState<Speech | null>(null);
  const [pokes, setPokes] = useState(0);

  const speak = useCallback((next: Speech, forMs: number, delayMs = 0) => {
    clearTimeout(speechTimer.current);
    setSpeech(null);
    speechTimer.current = setTimeout(() => {
      setSpeech(next);
      speechTimer.current = setTimeout(() => setSpeech(null), forMs);
    }, delayMs);
  }, []);

  const react = useCallback(({ pose, forMs }: Reaction) => {
    const rig = rigRef.current;
    if (!rig) return;
    // It would fall off the cloud if it let go.
    if (moodRef.current === "peek" && pose !== "peek") return;
    if (!prefersReducedMotion()) {
      rig.play(pose, restingPose(moodRef.current), forMs);
      return;
    }
    rig.showStill(pose);
    clearTimeout(stillTimer.current);
    stillTimer.current = setTimeout(() => rigRef.current?.showStill(restingPose(moodRef.current)), STILL_REACTION_MS);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const svg = svgRef.current;
    if (!root || !svg) return;
    const isReduced = prefersReducedMotion();
    const { entrance, greeting } = introRef.current;
    let isCancelled = false;
    let hasAppeared = false;

    const appear = () => {
      const rig = rigRef.current;
      if (!rig || !isVisibleRef.current) return;
      if (!isReduced) rig.start();
      if (hasAppeared) return;
      hasAppeared = true;
      onReadyRef.current?.();
      root.dataset.waiting = "false";
      if (!isReduced && entrance) rig.play("enter", restingPose(moodRef.current));
      if (greeting) speak({ text: greeting, isAnnounced: false }, GREETING_MS, entrance && !isReduced ? LANDING_MS : 0);
    };

    const load = async () => {
      try {
        const { MascotRig: Rig } = await import("./rig");
        if (isCancelled) return;
        const rig = new Rig(svg);
        rigRef.current = rig;
        rig.showStill(restingPose(moodRef.current));
        if (!isReduced) rig.play(moodRef.current, restingPose(moodRef.current));
        // Hide it only when it can still make an entrance: never once it has been seen.
        if (entrance && !isReduced && !isVisibleRef.current) root.dataset.waiting = "true";
        setIsReady(true);
        appear();
      } catch (error) {
        rigRef.current = null;
        svg.replaceChildren();
        console.warn("Mascot animation unavailable, showing the still image:", error);
      }
    };

    let preload: IntersectionObserver | undefined;
    let visibility: IntersectionObserver | undefined;

    if (eager) {
      isVisibleRef.current = true;
      void load();
    } else {
      preload = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          preload?.disconnect();
          void load();
        },
        { rootMargin: PRELOAD_MARGIN }
      );
      visibility = new IntersectionObserver(
        ([entry]) => {
          isVisibleRef.current = entry.isIntersecting;
          if (isVisibleRef.current) appear();
          else rigRef.current?.stop();
        },
        { threshold: 0.2 }
      );
      preload.observe(root);
      visibility.observe(root);
    }

    return () => {
      isCancelled = true;
      preload?.disconnect();
      visibility?.disconnect();
      rigRef.current?.stop();
      rigRef.current = null;
      clearTimeout(speechTimer.current);
      clearTimeout(stillTimer.current);
      setSpeech(null);
    };
  }, [speak, eager]);

  useEffect(() => {
    if (moodRef.current === mood) return;
    moodRef.current = mood;
    react({ pose: mood });
  }, [mood, react]);

  // Eyes follow the pointer, and wander when there is nothing to follow.
  useEffect(() => {
    const root = rootRef.current;
    if (!isReady || !root || prefersReducedMotion()) return;
    let lastMove = 0;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !isVisibleRef.current) return;
      lastMove = e.timeStamp;
      const box = root.getBoundingClientRect();
      const range = Math.max(GAZE_RANGE_PX, box.width * 0.45);
      rigRef.current?.lookAt(
        clamp((e.clientX - box.left - box.width / 2) / range),
        clamp((e.clientY - box.top - box.height / 2) / range)
      );
    };
    const glance = setInterval(() => {
      if (performance.now() - lastMove < GLANCE_EVERY_MS) return;
      rigRef.current?.lookAt(Math.random() * 1.6 - 0.8, Math.random() - 0.5);
    }, GLANCE_EVERY_MS);

    let lastFidget = -1;
    const fidget = setInterval(() => {
      const rig = rigRef.current;
      if (!rig || !isVisibleRef.current || rig.currentPose !== "idle") return;
      lastFidget = (lastFidget + 1) % FIDGETS.length;
      react(FIDGETS[lastFidget]);
    }, FIDGET_EVERY_MS);

    const stage = root.closest("[data-mascot-stage]");
    const encourage = (e: Event) => {
      const control = (e.target as Element).closest("a, button");
      const isLeavingChild = e instanceof PointerEvent && control?.contains(e.relatedTarget as Node | null);
      if (!control || root.contains(control) || isLeavingChild || rigRef.current?.isBusy) return;
      react({ pose: "cheer" });
    };
    window.addEventListener("pointermove", follow, { passive: true });
    stage?.addEventListener("pointerover", encourage);
    stage?.addEventListener("focusin", encourage);
    return () => {
      clearInterval(glance);
      clearInterval(fidget);
      window.removeEventListener("pointermove", follow);
      stage?.removeEventListener("pointerover", encourage);
      stage?.removeEventListener("focusin", encourage);
    };
  }, [isReady, react]);

  const bubble: Speech | null = say ? { text: say, isAnnounced: isSayAnnounced } : speech;
  const isSpeaking = bubble !== null;

  // It talks while its bubble is up, unless its mood already says something else.
  useEffect(() => {
    if (!isReady || prefersReducedMotion()) return;
    const resting = restingPose(mood);
    rigRef.current?.settle(isSpeaking && resting === "idle" ? "talk" : resting);
  }, [isReady, isSpeaking, mood]);

  const poke = () => {
    react(POKE_REACTIONS[pokes % POKE_REACTIONS.length]);
    setPokes((n) => n + 1);
    const text = lines[pokes % lines.length];
    if (text) speak({ text, isAnnounced: true }, REPLY_MS, prefersReducedMotion() ? 0 : LANDING_MS);
  };

  const art = (
    <>
      {!isReady && (
        // eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimise
        <img src="/mascot/mascot.svg" alt="" width={1360} height={1240} className="absolute inset-0 h-full w-full" draggable={false} />
      )}
      <svg ref={svgRef} viewBox="0 0 1360 1240" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden />
    </>
  );

  return (
    <div ref={rootRef} className={cn("site-mascot relative aspect-[1360/1240] select-none", className)} aria-hidden={interactive || say ? undefined : true}>
      {interactive ? (
        <button
          type="button"
          onClick={poke}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && !rigRef.current?.isBusy) react({ pose: "wave" });
          }}
          className="absolute inset-0 cursor-pointer rounded-site-panel focus-visible:outline-2 focus-visible:outline-g-blue"
          aria-label="Say hi to the GDG mascot"
        >
          {art}
        </button>
      ) : (
        art
      )}

      {pokes > 0 && (
        <span key={pokes} className="pointer-events-none absolute left-1/2 top-[52%]" aria-hidden>
          {BURST_PIECES.map((style, i) => (
            <span key={i} className="mascot-burst" style={style} />
          ))}
        </span>
      )}

      <span className="pointer-events-none absolute inset-x-0 bottom-[84%] flex justify-center" role="status">
        {bubble && (
          <span key={bubble.text} className="mascot-bubble" aria-hidden={bubble.isAnnounced ? undefined : true}>
            {bubble.text}
          </span>
        )}
      </span>
    </div>
  );
}
