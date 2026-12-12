"use client";

import { useEffect, useRef } from "react";
import Mascot from "@/components/site/mascot/Mascot";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const VIEW = { width: 1440, height: 470 };
const TRACK = "M-140 150C60 150 170 188 330 268S640 420 830 360S1090 196 1250 214S1480 290 1600 290";
const STRIPES = ["var(--color-g-blue)", "var(--color-g-red)", "var(--color-g-yellow)", "var(--color-g-green)"];
const STRIPE_WIDTH = 24;
/** How far down the mascot's box the wheels touch, as a share of its height. */
const WHEELS_AT = 0.975;
const SLOPE_STEP = 6;
const RESTING_PROGRESS = 0.62;

/** The mascot skates along a four-colour track that is laid down as the page scrolls. */
export default function HomeRide() {
  const rootRef = useRef<HTMLElement>(null);
  const riderRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const rider = riderRef.current;
    const track = trackRef.current;
    const svg = track?.ownerSVGElement;
    if (!root || !rider || !track || !svg) return;
    const length = track.getTotalLength();
    const stripes = [...root.querySelectorAll<SVGPathElement>("[data-stripe]")];
    let progress = RESTING_PROGRESS;

    const place = () => {
      const frame = root.getBoundingClientRect();
      const canvas = svg.getBoundingClientRect();
      if (!canvas.width) return; // the page is on its way out
      // Narrow screens crop the track at both ends, so the ride keeps to the part in view.
      const inView = Math.min(1, frame.width / canvas.width);
      const at = 0.5 + (progress - 0.5) * inView;
      const point = track.getPointAtLength(length * at);
      const ahead = track.getPointAtLength(length * at + SLOPE_STEP);
      const behind = track.getPointAtLength(length * at - SLOPE_STEP);
      const scale = canvas.width / VIEW.width;
      const x = canvas.left - frame.left + point.x * scale;
      const y = canvas.top - frame.top + (point.y - STRIPE_WIDTH / 2) * scale;
      const slope = Math.atan2(ahead.y - behind.y, ahead.x - behind.x);
      rider.style.transform = `translate(${x - rider.offsetWidth / 2}px, ${y - rider.offsetHeight * WHEELS_AT}px) rotate(${slope}rad)`;
      // The stripes trail off one after another just behind the wheels.
      stripes.forEach((stripe, i) => (stripe.style.strokeDashoffset = String(1 - at + i * 0.006)));
    };

    place();
    const resize = new ResizeObserver(place);
    resize.observe(root);
    if (prefersReducedMotion()) return () => resize.disconnect();

    const ride = { progress: 0.06 };
    const ctx = gsap.context(() => {
      gsap.to(ride, {
        progress: 0.94,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 88%", end: "bottom 12%", scrub: 0.9 },
        onUpdate: () => {
          progress = ride.progress;
          place();
        },
      });
    }, root);
    progress = ride.progress;
    place();
    return () => {
      resize.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={rootRef} className="relative overflow-hidden bg-white pt-8 sm:-mt-10 sm:pt-20" aria-hidden>
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        fill="none"
        className="relative left-1/2 block w-[max(100%,900px)] max-w-none -translate-x-1/2"
      >
        <path ref={trackRef} d={TRACK} stroke="var(--color-site-line)" strokeWidth={4} strokeDasharray="2 16" strokeLinecap="round" />
        {STRIPES.map((color, i) => (
          <path
            key={color}
            data-stripe
            d={TRACK}
            pathLength={1}
            stroke={color}
            strokeWidth={STRIPE_WIDTH}
            strokeDasharray="1 1"
            strokeDashoffset={1 - RESTING_PROGRESS}
            transform={`translate(0 ${i * (STRIPE_WIDTH - 1)})`}
          />
        ))}
      </svg>
      <div ref={riderRef} className="absolute left-0 top-0 w-[170px] will-change-transform sm:w-[230px]" style={{ transformOrigin: `50% ${WHEELS_AT * 100}%` }}>
        <Mascot mood="skate" interactive={false} className="w-full" />
      </div>
    </section>
  );
}
