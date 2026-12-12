"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { removePerch, setPerch, type PerchSpec } from "./perches";

/** A spot the travelling mascot can rest on. It holds the space; the guide brings the mascot. */
export default function Perch({ className, mood, greeting, say, lines, isQuiet, arriveBy, isPeeking }: PerchSpec & { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const linesKey = lines?.join("\n");

  useEffect(() => {
    const el = ref.current;
    if (el) setPerch(el, { mood, greeting, say, lines: linesKey?.split("\n"), isQuiet, arriveBy, isPeeking });
  }, [mood, greeting, say, linesKey, isQuiet, arriveBy, isPeeking]);

  useEffect(() => {
    const el = ref.current;
    return () => {
      if (el) removePerch(el);
    };
  }, []);

  return <div ref={ref} className={cn("relative aspect-[1360/1240]", className)} />;
}
