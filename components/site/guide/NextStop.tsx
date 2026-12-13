"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { prefersReducedMotion } from "@/lib/reducedMotion";
import { cn } from "@/lib/utils";
import { findNextStop, GUIDE_STOPS } from "./guideContent";
import CloudBank from "@/components/site/play/CloudBank";
import Perch from "./Perch";

const HEAD_START_MS = 620;
/** How it sets off. The tour goes through them, so no two pages in a row end the same. */
const RIDES = ["fly", "float", "tumble", "leap"] as const;
const CLOUDS = [
  { className: "left-[34%] top-[14%] w-[90px] sm:w-[150px]", part: "-28px" },
  { className: "right-[4%] top-[8%] w-[110px] sm:w-[190px]", part: "34px" },
  { className: "-left-[3%] top-[12%] w-[100px] sm:w-[170px]", part: "-34px" },
];

/** End of every page on the tour: the mascot waves from the clouds, then goes ahead to the next page. */
export default function NextStop() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { isLinkEnabled } = useSiteVisibility();
  const next = findNextStop(pathname, isLinkEnabled);
  const [isEager, setIsEager] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setIsLeaving(false);
    setIsEager(false);
    return () => clearTimeout(timer.current);
  }, [pathname]);

  if (!next) return null;

  const ride = RIDES[GUIDE_STOPS.indexOf(next) % RIDES.length];

  const leave = (event: MouseEvent) => {
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (opensElsewhere || prefersReducedMotion()) return;
    event.preventDefault();
    if (isLeaving) return;
    setIsLeaving(true);
    timer.current = setTimeout(() => router.push(next.href), HEAD_START_MS);
  };

  return (
    <section aria-label="Next stop" className="overflow-x-clip bg-white px-3 pb-12 pt-4 sm:px-6 sm:pb-20">
      <Link
        data-own-exit
        href={next.href}
        onClick={leave}
        onPointerEnter={() => setIsEager(true)}
        onPointerLeave={() => setIsEager(false)}
        onFocus={() => setIsEager(true)}
        onBlur={() => setIsEager(false)}
        className="next-stop relative isolate mx-auto flex max-w-[1240px] flex-col-reverse items-start justify-between rounded-site-panel px-6 pt-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-site-ink sm:flex-row sm:items-end sm:px-12 sm:pt-12"
      >
        {/* Stops short of the bottom, where the clouds run into the page. */}
        <span className={cn("absolute inset-x-px bottom-5 top-0 -z-10 overflow-hidden rounded-t-site-panel", next.strip)} aria-hidden>
          {CLOUDS.map(({ className: place, part }) => (
            <svg key={part} viewBox="0 0 200 108" className={cn("next-stop-cloud absolute", place)} style={{ "--part": part } as CSSProperties}>
              <path d="M40 104C18 104 4 91 4 74c0-16 12-28 28-29C35 22 54 8 77 8c18 0 33 9 41 24 5-3 11-4 17-4 19 0 34 13 36 31 15 2 25 11 25 23 0 13-11 22-27 22Z" fill="#fff" opacity={0.55} />
            </svg>
          ))}
        </span>
        <span className="next-stop-rider relative -ml-4 block w-[210px] shrink-0 sm:ml-0 sm:w-[300px]" data-leaving={isLeaving ? ride : undefined}>
          <span className="block pb-[14px] sm:pb-[26px]">
            <Perch mood={isEager || isLeaving ? ride : "beckon"} isQuiet />
          </span>
        </span>
        <span className="absolute inset-x-0 bottom-0 h-[70px] overflow-hidden rounded-b-site-panel sm:h-[92px]" aria-hidden>
          <CloudBank />
        </span>
        <span className="relative flex flex-1 flex-col sm:items-end sm:pb-[112px] sm:text-right">
          <span className="text-[17px] font-medium text-site-ink">{next.invite}</span>
          <span className="site-title mt-2 flex items-center gap-4 text-[48px] leading-none sm:text-[88px]">
            {next.label}
            <ArrowRight className="next-stop-arrow size-[0.7em]" strokeWidth={2.2} aria-hidden />
          </span>
        </span>
      </Link>
    </section>
  );
}
