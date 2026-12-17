"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const DURATION_S = 1.4;
const format = (n: number): string => Math.round(n).toLocaleString("en-IN");

/** Counts up to `value` the first time it enters the viewport. Server HTML holds the final number. */
export default function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const counter = { n: 0 };
    el.textContent = format(0);
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        n: value,
        duration: DURATION_S,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => {
          el.textContent = format(counter.n);
        },
      });
    });
    return () => {
      ctx.revert();
      el.textContent = format(value);
    };
  }, [value]);

  return <span ref={ref}>{format(value)}</span>;
}
