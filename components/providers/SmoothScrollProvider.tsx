"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

// Module-level singleton so useBodyScrollLock (and any other hook/utility)
// can pause/resume Lenis without needing React context.
let _lenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  return _lenis;
}

/** Pause Lenis smooth-scroll (called when a modal/overlay opens). */
export function stopLenis() {
  _lenis?.stop();
}

/** Resume Lenis smooth-scroll (called when a modal/overlay closes). */
export function startLenis() {
  _lenis?.start();
}

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Respect user reduced-motion preference
    if (prefersReducedMotion()) {
      return;
    }

    // Initialize Lenis smooth scroll matching MindMarket's exact momentum & damping parameters
    const lenis = new Lenis({
      lerp: 0.09, // Buttery soft cream-paper inertia damping
      duration: 1.2,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.8,
      infinite: false,
    });

    _lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      _lenis = null;
    };
  }, []);

  return <>{children}</>;
}
