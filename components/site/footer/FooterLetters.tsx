"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { playSound } from "@/lib/sound";
import { WORDS, type LetterShape } from "./letterShapes";

const HEIGHT = 212;
/** How far the eyes travel towards the pointer, in letter units. */
const GAZE = 7;
const GAZE_SOFTNESS = 140;

function Letter({ name, path, width, face, color, shine, index }: LetterShape & { index: number }) {
  return (
    <svg
      viewBox={`0 0 ${width} ${HEIGHT}`}
      data-letter={name}
      className="footer-letter block min-w-0 cursor-pointer touch-manipulation"
      style={{ flexGrow: width, flexBasis: 0, "--blink": `${(index * 1.37) % 5}s` } as CSSProperties}
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} className="stroke-site-ink" strokeWidth={60} />
        <path d={path} stroke={color} strokeWidth={42} />
        <path d={path} stroke={shine} strokeWidth={6} pathLength={100} strokeDasharray="16 100" strokeDashoffset={-3} transform="translate(-5 -9)" />
      </g>
      <g transform={`translate(${face[0]} ${face[1]})`}>
        <g data-gaze>
          {[-14, 14].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <g className="footer-eye">
                <ellipse rx={9} ry={14} className="fill-site-ink" />
                <circle cx={-2} cy={-6} r={3.8} fill="#fff" />
              </g>
            </g>
          ))}
          <path d="M-10 19Q0 22 10 19Q9 32 0 32Q-9 32 -10 19Z" className="fill-site-ink" />
          <ellipse cy={28} rx={4.5} ry={2.600} fill="#ff3319" />
        </g>
      </g>
    </svg>
  );
}

/** The chapter's name, with every letter a relative of the mascot. They watch the pointer, hop when it passes and flip when tapped. */
export default function FooterLetters() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const letters = [...root.querySelectorAll<SVGSVGElement>("[data-letter]")];
    const gazes = letters.map((letter) => letter.querySelector<SVGGElement>("[data-gaze]"));
    let isUp = false;

    const look = (event: PointerEvent) => {
      if (!isUp) return;
      letters.forEach((letter, i) => {
        const box = letter.getBoundingClientRect();
        const x = event.clientX - box.left - box.width / 2;
        const y = event.clientY - box.top - box.height * 0.45;
        const reach = GAZE / (Math.hypot(x, y) + GAZE_SOFTNESS);
        gazes[i]?.style.setProperty("transform", `translate(${(x * reach).toFixed(1)}px, ${(y * reach).toFixed(1)}px)`);
      });
    };
    const hop = (event: PointerEvent) => {
      const letter = (event.target as Element).closest<SVGSVGElement>("[data-letter]");
      if (!letter || event.pointerType !== "mouse" || letter.contains(event.relatedTarget as Node | null) || gsap.isTweening(letter)) return;
      gsap.timeline().to(letter, { y: "-14%", scaleY: 1.06, duration: 0.18, ease: "power2.out" }).to(letter, { y: 0, scaleY: 1, duration: 0.5, ease: "bounce.out" });
    };
    const flip = (event: PointerEvent) => {
      const letter = (event.target as Element).closest<SVGSVGElement>("[data-letter]");
      if (!letter) return;
      playSound("pop");
      gsap.killTweensOf(letter);
      gsap
        .timeline()
        .set(letter, { scaleY: 1, rotation: 0 })
        .to(letter, { y: "-42%", rotation: 180, duration: 0.28, ease: "power2.out" })
        .to(letter, { y: 0, rotation: 360, duration: 0.3, ease: "power2.in" })
        .set(letter, { rotation: 0 })
        .fromTo(letter, { scaleY: 0.82 }, { scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" });
    };

    gsap.set(letters, { yPercent: 115 });
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || isUp) return;
        isUp = true;
        playSound("peek");
        gsap.to(letters, { yPercent: 0, duration: 0.8, stagger: 0.07, ease: "back.out(1.7)" });
      },
      { threshold: 0.35 }
    );
    seen.observe(root);
    window.addEventListener("pointermove", look, { passive: true });
    root.addEventListener("pointerover", hop);
    root.addEventListener("pointerdown", flip);
    return () => {
      seen.disconnect();
      window.removeEventListener("pointermove", look);
      root.removeEventListener("pointerover", hop);
      root.removeEventListener("pointerdown", flip);
      gsap.killTweensOf(letters);
      gsap.set(letters, { clearProps: "all" });
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="footer-letters mx-auto mt-6 flex max-w-[1120px] flex-col items-center gap-2 overflow-hidden px-4 pb-6 pt-[6vw] sm:flex-row sm:items-end sm:gap-[3.2%] sm:px-6 sm:pt-12">
      {WORDS.map((word, i) => (
        <div key={i} className="flex w-full items-end gap-[0.8%]" style={{ flexGrow: word.reduce((sum, { width }) => sum + width, 0), flexBasis: 0 }}>
          {word.map((letter, j) => (
            <Letter key={j} {...letter} index={i * 3 + j} />
          ))}
        </div>
      ))}
    </div>
  );
}
