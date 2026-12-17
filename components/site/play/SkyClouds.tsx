"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { playSound } from "@/lib/sound";

interface Cloud {
  /** Where it starts, as a share of the sky. */
  x: number;
  y: number;
  /** Width in px on a wide screen. */
  width: number;
  /** Drift in px per second. */
  drift: number;
}

/** The whole first screen, or only the strip above a page title. */
type Layout = "screen" | "page";

const LAYOUTS: Record<Layout, Cloud[]> = {
  screen: [
    { x: 0.02, y: 0.16, width: 230, drift: 9 },
    { x: 0.83, y: 0.14, width: 270, drift: 7 },
    { x: 0.6, y: 0.1, width: 150, drift: 12 },
    { x: -0.06, y: 0.5, width: 280, drift: 6 },
    { x: 0.86, y: 0.5, width: 220, drift: 10 },
    { x: 0.14, y: 0.83, width: 170, drift: 8 },
  ],
  page: [
    { x: 0.05, y: 0.18, width: 200, drift: 9 },
    { x: 0.8, y: 0.16, width: 240, drift: 7 },
    { x: 0.64, y: 0.42, width: 130, drift: 11 },
    { x: 0.16, y: 0.48, width: 150, drift: 8 },
  ],
};
const PUSH_RADIUS = 190;
const PUSH = 2600;
const PULL_BACK = 9;
const DRAG = 3.2;
const DROP_COLORS = ["bg-g-blue", "bg-g-red", "bg-g-yellow", "bg-g-green"];
const DROPS = 12;

interface SkyCloudsProps {
  onRain?: () => void;
  layout?: Layout;
}

/** Clouds that drift across the top of a page, move out of the pointer's way, and rain when tapped. */
export default function SkyClouds({ onRain, layout = "screen" }: SkyCloudsProps) {
  const places = LAYOUTS[layout];
  const skyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sky = skyRef.current;
    if (!sky || prefersReducedMotion()) return;
    const clouds = [...sky.children].map((child, i) => ({ el: child as HTMLElement, ...places[i], at: places[i].x * sky.clientWidth, dx: 0, dy: 0, vx: 0, vy: 0 }));
    let pointer: { x: number; y: number } | null = null;
    let isInView = true;

    const point = (event: PointerEvent) => {
      const box = sky.getBoundingClientRect();
      pointer = event.pointerType === "mouse" ? { x: event.clientX - box.left, y: event.clientY - box.top } : null;
    };
    const blow = (_time: number, deltaMs: number) => {
      if (!isInView) return;
      const seconds = Math.min(deltaMs, 40) / 1000;
      const { clientWidth, clientHeight } = sky;
      for (const cloud of clouds) {
        const size = cloud.el.offsetWidth;
        cloud.at += cloud.drift * seconds;
        if (cloud.at > clientWidth + 40) cloud.at = -size - 40;
        let pushX = 0;
        let pushY = 0;
        if (pointer) {
          const x = cloud.at + cloud.dx + size / 2 - pointer.x;
          const y = cloud.y * clientHeight + cloud.dy + size * 0.28 - pointer.y;
          const distance = Math.hypot(x, y) || 1;
          const strength = Math.max(0, 1 - distance / PUSH_RADIUS) * PUSH;
          pushX = (x / distance) * strength;
          pushY = (y / distance) * strength;
        }
        cloud.vx += (pushX - cloud.dx * PULL_BACK - cloud.vx * DRAG) * seconds;
        cloud.vy += (pushY - cloud.dy * PULL_BACK - cloud.vy * DRAG) * seconds;
        cloud.dx += cloud.vx * seconds;
        cloud.dy += cloud.vy * seconds;
        cloud.el.style.transform = `translate(${(cloud.at - cloud.x * clientWidth + cloud.dx).toFixed(1)}px, ${cloud.dy.toFixed(1)}px)`;
      }
    };
    const seen = new IntersectionObserver(([entry]) => void (isInView = entry.isIntersecting));
    seen.observe(sky);
    window.addEventListener("pointermove", point, { passive: true });
    gsap.ticker.add(blow);
    return () => {
      seen.disconnect();
      window.removeEventListener("pointermove", point);
      gsap.ticker.remove(blow);
    };
  }, [places]);

  const tap = (cloud: HTMLElement) => {
    playSound("rain");
    onRain?.();
    rain(cloud);
  };

  return (
    <div ref={skyRef} className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
      {places.map(({ x, y, width }, i) => (
        <div key={i} className="absolute" style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `clamp(${width * 0.5}px, ${width / 14.4}vw, ${width * 1.2}px)` }}>
          <div data-hill className="pointer-events-auto relative cursor-pointer" onPointerDown={(event) => tap(event.currentTarget)}>
            <div data-drops className="absolute inset-x-0 top-[60%]" />
            <svg viewBox="0 0 200 108" className="sky-cloud relative block w-full">
              <path d="M40 104C18 104 4 91 4 74c0-16 12-28 28-29C35 22 54 8 77 8c18 0 33 9 41 24 5-3 11-4 17-4 19 0 34 13 36 31 15 2 25 11 25 23 0 13-11 22-27 22Z" fill="#fff" />
              <path d="M40 104C18 104 4 91 4 74c0-3 .5-6 1.300-9C10 80 24 88 43 88h124c14 0 24-4 28.500-11 .4 1.600.5 3.300.5 5 0 13-11 22-27 22Z" fill="#dce8fd" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}

/** A short shower of blocks. */
function rain(cloud: HTMLElement): void {
  if (prefersReducedMotion()) return;
  const drops = cloud.querySelector("[data-drops]");
  cloud.querySelector("svg")?.animate([{ scale: "1" }, { scale: "1.16 0.8" }, { scale: "0.94 1.1" }, { scale: "1" }], { duration: 520, easing: "ease-out" });
  for (let i = 0; i < DROPS; i++) {
    const drop = document.createElement("span");
    drop.className = `sky-drop ${DROP_COLORS[i % DROP_COLORS.length]}`;
    drop.style.left = `${14 + Math.random() * 72}%`;
    drops?.append(drop);
    const fall = drop.animate(
      [
        { transform: "translateY(0) scale(0.3)", opacity: 1 },
        { transform: "translateY(60px) scale(1)", opacity: 1, offset: 0.35 },
        { transform: `translateY(${200 + Math.random() * 120}px) scale(1)`, opacity: 0 },
      ],
      { duration: 800 + Math.random() * 400, delay: i * 45, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", fill: "both" }
    );
    fall.onfinish = () => drop.remove();
  }
}
