"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { prefersReducedMotion } from "./reducedMotion";
export { gsap, ScrollTrigger };
