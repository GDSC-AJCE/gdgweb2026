"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const INTRO_POLL_MS = 60;
const HILL_RISE = 260;
const RISE = 56;

interface PageStageProps {
  children: ReactNode;
  className?: string;
}

/**
 * Top of a page, set up like a pop-up book: the hills ([data-hill]) come up one behind the
 * other, then each [data-rise] springs into place. `html[data-stage]` keeps them hidden until
 * then on a first visit, before React is ready.
 */
export default function PageStage({ children, className }: PageStageProps) {
  const rootRef = useRef<HTMLElement>(null);

  // Before paint, so a page opened from a link never flashes finished first.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const page = document.documentElement;
    const show = () => void delete page.dataset.stage;
    if (!root || prefersReducedMotion() || window.location.hash) {
      show();
      return;
    }

    show();
    const parts = gsap.utils.selector(root);
    const hills = parts("[data-hill]");
    const pieces = parts("[data-rise]");
    const timeline = gsap.timeline({ paused: true });
    if (hills.length) timeline.from(hills, { y: HILL_RISE, opacity: 0, duration: 0.95, stagger: 0.07, ease: "back.out(1.15)" }, 0);
    if (pieces.length) timeline.from(pieces, { y: RISE, opacity: 0, duration: 0.75, stagger: 0.075, ease: "back.out(1.5)", clearProps: "transform,opacity" }, 0.12);

    let timer: ReturnType<typeof setTimeout> | undefined;
    const play = () => {
      if (page.dataset.intro === "play") timer = setTimeout(play, INTRO_POLL_MS);
      else timeline.play();
    };
    play();
    return () => {
      clearTimeout(timer);
      timeline.revert();
    };
  }, []);

  return (
    <section ref={rootRef} data-mascot-stage className={cn("relative isolate overflow-hidden", className)}>
      {children}
    </section>
  );
}
