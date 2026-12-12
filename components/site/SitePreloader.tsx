"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useServerInsertedHTML } from "next/navigation";
import MascotHead from "@/components/site/mascot/MascotHead";

type IntroPhase = "play" | "leaving" | "done";

const SEEN_KEY = "gdg_intro_seen";
const INTRO_MS = 1900; // the head has assembled and blinked by then
const MAX_WAIT_MS = 4500;
const LEAVE_MS = 950;
const FAILSAFE_MS = 8000;

// 8 × 6 tiles in landscape and 6 × 8 in portrait are the same 48 cells, so CSS can switch between them.
const CELL_COUNT = 48;
const WIDE_COLUMNS = 8;
const TALL_COLUMNS = 6;
const CELL_COLORS = ["blue", "red", "yellow", "green"] as const;
const STAGGER_MS = 62;

function stepsFromCentre(index: number, columns: number): number {
  const rows = CELL_COUNT / columns;
  const dx = Math.abs((index % columns) - (columns - 1) / 2);
  const dy = Math.abs(Math.floor(index / columns) - (rows - 1) / 2);
  return Math.hypot(dx, dy);
}

const CELLS = Array.from({ length: CELL_COUNT }, (_, i) => ({
  color: CELL_COLORS[(i * 7 + Math.floor(i / 3)) % CELL_COLORS.length],
  style: {
    "--wide": `${Math.round(stepsFromCentre(i, WIDE_COLUMNS) * STAGGER_MS)}ms`,
    "--tall": `${Math.round(stepsFromCentre(i, TALL_COLUMNS) * STAGGER_MS)}ms`,
  } as CSSProperties,
}));

/**
 * Runs before first paint. Holds the top of the page back until PageStage
 * can pop it up, and plays the intro once per visit: never for reduced motion or the admin
 * console. Both are undone again even if the app's own script never arrives.
 */
const INTRO_SCRIPT = `(function(){try{var d=document.documentElement.dataset,r=matchMedia("(prefers-reduced-motion: reduce)").matches;if(r||/^\\/admin(\\/|$)/.test(location.pathname))return;d.stage="wait";setTimeout(function(){if(d.stage==="wait")delete d.stage},${FAILSAFE_MS});if(sessionStorage.getItem(${JSON.stringify(SEEN_KEY)})||/[?&]nopreload/.test(location.search))return;d.intro="play";setTimeout(function(){d.intro="done"},${FAILSAFE_MS})}catch(e){}})()`;

function PreloaderScript() {
  const isInserted = useRef(false);
  useServerInsertedHTML(() => {
    if (isInserted.current) return null;
    isInserted.current = true;
    return <script id="intro-init" dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />;
  });
  return null;
}

function setPhase(phase: IntroPhase): void {
  document.documentElement.dataset.intro = phase;
}

/** How long the CSS intro has been on screen, which starts well before this script does. */
function playedFor(root: HTMLElement): number {
  const times = root.getAnimations({ subtree: true }).map((animation) => Number(animation.currentTime ?? 0));
  return Math.max(0, ...times);
}

/**
 * Opening screen: four bars fly in and click together into the mascot's face on a board of
 * tiles, then the tiles flash Google colours and flip away to reveal the page. Everything
 * moves with CSS, so it starts at first paint; this component only decides when to leave.
 */
export default function SitePreloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (document.documentElement.dataset.intro !== "play") {
      setIsMounted(false);
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    const leave = () => {
      clearTimeout(timer);
      window.removeEventListener("load", onLoad);
      setPhase("leaving");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        // Private mode without storage: the intro simply plays again next time.
      }
      timer = setTimeout(() => {
        setPhase("done");
        setIsMounted(false);
      }, LEAVE_MS);
    };
    const onLoad = () => {
      clearTimeout(timer);
      timer = setTimeout(leave, Math.max(0, INTRO_MS - playedFor(root)));
    };

    if (document.readyState === "complete") onLoad();
    else {
      window.addEventListener("load", onLoad, { once: true });
      timer = setTimeout(leave, Math.max(0, MAX_WAIT_MS - playedFor(root)));
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return (
    <>
      <PreloaderScript />
      {isMounted && (
        <div ref={rootRef} className="site-intro" aria-hidden>
          <div className="site-intro-board">
            {CELLS.map(({ color, style }, i) => (
              <span key={i} className="site-intro-cell" data-color={color} style={style} />
            ))}
          </div>
          <div className="site-intro-mark">
            <MascotHead motion="assemble" className="w-[clamp(168px,28vmin,280px)]" />
            <p className="site-intro-name">
              {["GDG", "on", "Campus", "AJCE"].map((word) => (
                <span key={word}>{word}</span>
              ))}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
