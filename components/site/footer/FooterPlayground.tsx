"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { SiAndroid, SiFirebase, SiFlutter, SiGooglecloud, SiGooglegemini, SiTensorflow } from "react-icons/si";
import type { TileFace } from "@/components/site/IconTile";
import { cn } from "@/lib/utils";
import { usePlayground } from "./usePlayground";

// The four bars of the GDG mark, drawn like the mascot's: ink outline and a highlight.
const CAPSULES = [
  { id: "blue", color: "#0f88ff", shine: "#4cb2ff", size: "w-[150px] sm:w-[250px]" },
  { id: "red", color: "#ff3319", shine: "#ff7f66", size: "w-[140px] sm:w-[220px]" },
  { id: "green", color: "#19cc66", shine: "#66e599", size: "w-[150px] sm:w-[250px]" },
  { id: "yellow", color: "#ffcc00", shine: "#ffe54c", size: "w-[140px] sm:w-[220px]" },
];

const TILES: TileFace[] = [
  { name: "Gemini", Icon: SiGooglegemini, bg: "#d9e7fd", fg: "#1a66e8" },
  { name: "Android", Icon: SiAndroid, bg: "#3ddc84", fg: "#0d3b22" },
  { name: "Firebase", Icon: SiFirebase, bg: "#feefc3", fg: "#e8590c" },
  { name: "Google Cloud", Icon: SiGooglecloud, bg: "#4285f4", fg: "#ffffff" },
  { name: "Flutter", Icon: SiFlutter, bg: "#0b5bb5", fg: "#7fd4ff" },
  { name: "TensorFlow", Icon: SiTensorflow, bg: "#ff8f00", fg: "#ffffff" },
];

const PILLS = [
  { href: "https://chat.whatsapp.com/gdgajce", label: "Join our WhatsApp", className: "bg-tag-green" },
  { href: "/programs", label: "Find your next event", className: "bg-site-ink text-white" },
  { href: "/team", label: "Meet the team", className: "bg-tag-blue" },
  { href: "/contact", label: "Say hello", className: "bg-tag-yellow" },
];

const PIECE = "absolute left-0 top-0 select-none will-change-transform cursor-grab active:cursor-grabbing";

/**
 * Pile of chapter building blocks that drops in at the end of every page. Stir it
 * with the pointer, drag to throw, tap to pop. The pills are real links; each is
 * also in the footer columns, so they stay out of the tab order.
 */
export default function FooterPlayground() {
  const ref = useRef<HTMLDivElement>(null);
  const [isTouched, setIsTouched] = useState(false);
  const markTouched = useCallback(() => setIsTouched(true), []);
  usePlayground(ref, markTouched);

  return (
    <div ref={ref} aria-hidden className="site-playground relative h-[270px] overflow-hidden sm:h-[310px]">
      <p
        className={cn(
          "pointer-events-none absolute inset-x-0 top-8 text-center text-[14px] font-medium text-site-muted transition-opacity duration-500",
          isTouched && "opacity-0"
        )}
      >
        <span className="site-fine-pointer">Stir, grab, throw.</span>
        <span className="site-coarse-pointer">Tap a block.</span>
      </p>

      {CAPSULES.map(({ id, color, shine, size }) => (
        <div
          key={id}
          data-piece
          className={cn(PIECE, size, "h-[54px] rounded-full border-[6px] border-[#17171a] sm:h-[88px] sm:border-[10px]")}
          style={{ background: color }}
        >
          <span className="absolute left-[12%] right-[12%] top-[14%] h-[11%] rounded-full" style={{ background: shine }} />
        </div>
      ))}
      {TILES.map(({ name, Icon, bg, fg }, i) => (
        <div
          key={name}
          data-piece
          className={cn(PIECE, "grid h-[56px] w-[56px] place-items-center rounded-[16px] sm:h-[92px] sm:w-[92px] sm:rounded-[25px]", i > 3 && "max-sm:hidden")}
          style={{ background: bg, color: fg }}
        >
          <Icon className="h-[56%] w-[56%]" />
        </div>
      ))}
      {PILLS.map(({ href, label, className }) => {
        const isExternal = href.startsWith("http");
        return (
          <Link
            key={href}
            href={href}
            data-piece
            draggable={false}
            tabIndex={-1}
            {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
            className={cn(
              PIECE,
              "whitespace-nowrap rounded-full px-5 py-3 text-[14px] font-medium text-site-ink transition-shadow hover:shadow-[0_0_0_3px_#fff,0_0_0_5px_#141414] sm:px-7 sm:py-4 sm:text-[17px]",
              className
            )}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
