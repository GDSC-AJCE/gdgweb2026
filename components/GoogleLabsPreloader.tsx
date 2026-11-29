"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LottieLight } from "lottie-react";
import GDGLogoMark from "@/components/ui/GDGLogoMark";
import mascotData from "@/public/animations/gdg-mascot.json";

export default function GoogleLabsPreloader() {
  const [phase, setPhase] = useState<"loading" | "reveal" | "done">("loading");
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("nopreload")) {
      setPhase("done");
      setShouldRender(false);
      return;
    }

    const t1 = setTimeout(() => {
      setPhase("reveal");
    }, 1500);

    const t2 = setTimeout(() => {
      setPhase("done");
      setShouldRender(false);
    }, 1950);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (!shouldRender || phase === "done") return null;

  return (
    <AnimatePresence>
      <motion.div
        key="gdg-creative-preloader"
        initial={{ opacity: 1 }}
        animate={
          phase === "reveal"
            ? { opacity: 0, scale: 1.02, y: -10 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#f8fafc] overflow-hidden select-none"
        style={{ willChange: "opacity, transform" }}
      >
        {/* Lightweight CSS Radial Color Accents */}
        <div
          className="absolute -top-24 -left-24 w-72 h-72 sm:w-[440px] sm:h-[440px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(245, 158, 11, 0.24) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -top-24 -right-24 w-72 h-72 sm:w-[460px] sm:h-[460px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(37, 99, 235, 0.24) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 -left-24 w-72 h-72 sm:w-[460px] sm:h-[460px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(239, 68, 68, 0.2) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 -right-24 w-72 h-72 sm:w-[480px] sm:h-[480px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(16, 185, 129, 0.24) 0%, transparent 70%)",
          }}
        />

        {/* Inline SVG Cloud Horizon (0 KB external image request) */}
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-24 sm:h-36 pointer-events-none z-10 text-white"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M0,120 C120,60 220,130 360,95 C490,62 580,120 720,90 C860,60 960,125 1100,92 C1240,60 1350,115 1440,88 L1440,160 L0,160 Z" />
        </svg>

        {/* Center Content */}
        <div className="relative z-20 flex flex-col items-center justify-center px-4 w-full max-w-sm sm:max-w-md">
          {/* Mascot Container */}
          <div className="relative w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 flex items-center justify-center">
            {/* Soft Ground Shadow */}
            <div className="absolute bottom-4 sm:bottom-6 w-28 sm:w-36 h-4 sm:h-5 rounded-full bg-slate-900/15 blur-xs pointer-events-none" />

            {/* Static-imported LottieLight (SVG-only build, no async chunk delay) */}
            <div className="relative z-10 w-full h-full drop-shadow-[0_8px_16px_rgba(15,23,42,0.12)]">
              <LottieLight
                src={mascotData}
                loop={true}
                autoplay={true}
                style={{ width: "100%", height: "100%" }}
              />
            </div>
          </div>

          {/* Brand Title */}
          <div className="mt-2 sm:mt-3 flex flex-col items-center text-center w-full">
            <div className="flex items-center gap-2 mb-1">
              <GDGLogoMark width={30} height={17} className="sm:w-[34px] sm:h-[20px]" />
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-[#0f172a]">
                GDG on Campus AJCE
              </h1>
            </div>

            <p className="text-[11px] sm:text-sm font-medium text-slate-500 tracking-wide">
              Google Developer Groups • Amal Jyothi College of Engineering
            </p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
