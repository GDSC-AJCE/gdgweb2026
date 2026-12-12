"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Mascot, { type MascotMood } from "@/components/site/mascot/Mascot";
import { cn } from "@/lib/utils";
import { findStop } from "./guideContent";
import GuideMenu from "./GuideMenu";
import { useGuideTravel } from "./useGuideTravel";

const HIDDEN_KEY = "gdg_guide_hidden";
const LINE_MS = 5000;
const CHEER_MS = 1600;

/** A line shown for a while each time it changes. */
function useBriefly(line: string | undefined, forMs: number): string | undefined {
  const [shown, setShown] = useState<string>();
  useEffect(() => {
    setShown(line);
    if (!line) return;
    const timer = setTimeout(() => setShown(undefined), forMs);
    return () => clearTimeout(timer);
  }, [line, forMs]);
  return shown;
}

/** It cheers when a button or link near its perch is hovered. */
function useCheer(perch: HTMLElement | null): boolean {
  const [isCheering, setIsCheering] = useState(false);
  useEffect(() => {
    const stage = perch?.closest("[data-mascot-stage]");
    if (!stage) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cheer = (event: Event) => {
      const control = (event.target as Element).closest("a, button");
      if (!control || perch?.contains(control)) return;
      setIsCheering(true);
      clearTimeout(timer);
      timer = setTimeout(() => setIsCheering(false), CHEER_MS);
    };
    stage.addEventListener("pointerover", cheer);
    stage.addEventListener("focusin", cheer);
    return () => {
      clearTimeout(timer);
      setIsCheering(false);
      stage.removeEventListener("pointerover", cheer);
      stage.removeEventListener("focusin", cheer);
    };
  }, [perch]);
  return isCheering;
}

/**
 * The one mascot on the site. It travels with the visitor: it rests on whatever section they are
 * reading, and jumps on to the next one as they scroll or navigate.
 */
export default function GuideMascot() {
  const pathname = usePathname() ?? "/";
  const stop = findStop(pathname);
  const layerRef = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [isHidden, setIsHidden] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const el = document.createElement("div");
    el.className = "guide-host";
    setHost(el);
    try {
      setIsHidden(localStorage.getItem(HIDDEN_KEY) === "1");
    } catch {
      // Without storage the guide simply stays.
    }
  }, []);

  useEffect(() => setIsOpen(false), [pathname]);

  const { motion, isLeftward, spec, perch, section, side, isVisible } = useGuideTravel({
    host,
    layer: layerRef,
    sections: Object.keys(stop?.sections ?? {}),
    isCornerAllowed: Boolean(stop) && !isHidden,
  });

  const isCorner = isVisible && !perch && motion === "rest";
  const remark = useBriefly(section ? stop?.sections[section] : undefined, LINE_MS);
  const greeting = useBriefly(spec?.greeting, LINE_MS);
  const isCheering = useCheer(motion === "rest" ? perch : null);

  const say = isOpen || motion !== "rest" ? undefined : (spec?.say ?? (spec ? greeting : remark));
  let mood: MascotMood = spec?.mood ?? (isOpen ? "beckon" : say ? "talk" : "idle");
  if (isCheering && !spec?.isPeeking) mood = "cheer";
  if (motion !== "rest" && motion !== "crouch") mood = motion;

  const hide = () => {
    setIsOpen(false);
    setIsHidden(true);
    try {
      localStorage.setItem(HIDDEN_KEY, "1");
    } catch {
      // It comes back on the next visit.
    }
  };

  return (
    <>
      <div ref={layerRef} className="guide-layer" />
      {host &&
        createPortal(
          <div className="guide-squash pointer-events-none relative" data-quiet={spec?.isQuiet || motion !== "rest"} data-peeking={perch ? spec?.isPeeking : undefined}>
            {/* It faces the way it is going. */}
            <div className={cn("guide-turn transition-transform duration-200 ease-out motion-reduce:transition-none", isLeftward && "-scale-x-100")}>
              <Mascot mood={mood} lines={spec?.lines ?? stop?.lines} eager className="w-full" />
            </div>
            <span className="pointer-events-none absolute inset-x-0 bottom-[84%] flex justify-center" role="status">
              {say && (
                <span key={say} className="mascot-bubble" data-side={isCorner ? side : undefined}>
                  {say}
                </span>
              )}
            </span>
            {isCorner && <GuideMenu pathname={pathname} isOpen={isOpen} side={side} onOpenChange={setIsOpen} onHide={hide} />}
          </div>,
          host
        )}
    </>
  );
}
