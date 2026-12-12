"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const IDLE_OPACITY = 0.2;

interface ScrollStatementProps {
  /** Text, with drawings in between. */
  parts: ReactNode[];
}

/** Large paragraph whose words darken from grey to ink as it scrolls through the viewport. Drawings pop up in turn. */
export default function ScrollStatement({ parts }: ScrollStatementProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-word]",
        { opacity: IDLE_OPACITY },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: 0.4 },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <p ref={ref} className="site-title text-[30px] leading-[1.22] sm:text-[46px] lg:text-[54px]">
      {parts.map((part, i) =>
        typeof part === "string" ? (
          <Fragment key={i}>
            {part.split(" ").map((word, j) => (
              <span key={j} data-word>
                {word}{" "}
              </span>
            ))}
          </Fragment>
        ) : (
          <span key={i} data-word className="inline-block">
            {part}&nbsp;
          </span>
        )
      )}
    </p>
  );
}
