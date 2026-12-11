"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import mascotData from "@/public/animations/gdg-mascot.json";

// Dynamic import with SSR disabled for optimal hydration and client-side canvas/svg rendering
const Lottie = dynamic(() => import("lottie-react").then((mod) => mod.Lottie as any), {
  ssr: false,
}) as React.ComponentType<any>;

// =============================================================================
// GOOGLE LABS ORGANIC SHAPES & KINETIC PILLS (Exact Match to Footer Physics Suite)
// =============================================================================

// 1. Yellow Chamfered Hexagon (#FEE048) - Exact rounded polygon from physics playground
function YellowHexagon({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.18, rotate: 18 }}
      whileTap={{ scale: 0.9, rotate: -12 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-1 ${className}`}
      title="Yellow Hexagon"
    >
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24">
        <path
          d="M 46 10.3 
             L 20.3 25.1 A 8 8 0 0 0 16.3 32.1 
             L 16.3 67.9 A 8 8 0 0 0 20.3 74.9 
             L 46 89.7 A 8 8 0 0 0 54 89.7 
             L 79.7 74.9 A 8 8 0 0 0 83.7 67.9 
             L 83.7 32.1 A 8 8 0 0 0 79.7 25.1 
             L 54 10.3 A 8 8 0 0 0 46 10.3 Z"
          fill="#FEE048"
        />
      </svg>
    </motion.div>
  );
}

// 2. Blue Sinusoidal Wavy Rosette / Badge (#0078FE) - Exact 14-wave sinusoidal scallop
function BlueWavyRosette({ className = "" }: { className?: string }) {
  const numWaves = 14;
  const baseR = 40;
  const amp = 6.5;
  const steps = 140;
  let pathD = "";
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const r = baseR + amp * Math.cos(numWaves * theta);
    const x = 50 + Math.cos(theta) * r;
    const y = 50 + Math.sin(theta) * r;
    pathD += i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  pathD += " Z";

  return (
    <motion.div
      whileHover={{ scale: 1.18, rotate: -25 }}
      whileTap={{ scale: 0.9, rotate: 20 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-2 ${className}`}
      title="Blue Wavy Starburst"
    >
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24">
        <path d={pathD} fill="#0078FE" />
      </svg>
    </motion.div>
  );
}

// 3. Periwinkle Dome (#95A8FE) - Flat top with rounded corners, curved bowl bottom
function PeriwinkleDome({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.18, rotate: 12 }}
      whileTap={{ scale: 0.9, rotate: -10 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-3 ${className}`}
      title="Periwinkle Dome"
    >
      <svg viewBox="0 0 110 80" className="w-18 h-14 sm:w-24 sm:h-18 lg:w-28 lg:h-20">
        <path
          d="M 16 12
             L 94 12
             Q 104 12 104 22
             C 104 82 6 82 6 22
             Q 6 12 16 12 Z"
          fill="#95A8FE"
        />
      </svg>
    </motion.div>
  );
}

// 4. Crimson 4-Lobed Organic Clover (#EF2E2D)
function OrangeClover({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.18, rotate: 45 }}
      whileTap={{ scale: 0.9, rotate: -20 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-4 ${className}`}
      title="Coral Clover"
    >
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24">
        <g fill="#EF2E2D">
          <circle cx="50" cy="27" r="21" />
          <circle cx="73" cy="50" r="21" />
          <circle cx="50" cy="73" r="21" />
          <circle cx="27" cy="50" r="21" />
          <rect x="29" y="29" width="42" height="42" rx="12" />
        </g>
      </svg>
    </motion.div>
  );
}

// 5. Pink Scallop Cloud (#FFAFF6)
function PinkCloud({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.18, rotate: -12 }}
      whileTap={{ scale: 0.92, rotate: 8 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-3 ${className}`}
      title="Pink Scallop Cloud"
    >
      <svg viewBox="0 0 130 80" className="w-20 h-14 sm:w-26 sm:h-18 lg:w-30 lg:h-20">
        <g fill="#FFAFF6">
          <rect x="18" y="22" width="94" height="36" rx="18" />
          <circle cx="42" cy="18" r="18" />
          <circle cx="88" cy="18" r="18" />
          <circle cx="42" cy="62" r="18" />
          <circle cx="88" cy="62" r="18" />
          <circle cx="65" cy="40" r="22" />
        </g>
      </svg>
    </motion.div>
  );
}

// 6. Emerald Green 4-Leaf Clover (#1BC96F)
function LimeClover({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.18, rotate: -35 }}
      whileTap={{ scale: 0.9, rotate: 20 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-2 ${className}`}
      title="Emerald Clover"
    >
      <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24">
        <g fill="#1BC96F">
          <circle cx="50" cy="27" r="21" />
          <circle cx="73" cy="50" r="21" />
          <circle cx="50" cy="73" r="21" />
          <circle cx="27" cy="50" r="21" />
          <rect x="29" y="29" width="42" height="42" rx="12" />
        </g>
      </svg>
    </motion.div>
  );
}

// 7. Coral Torus / Donut Ring (#EF2E2D)
function CoralDonut({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.2, rotate: 45 }}
      whileTap={{ scale: 0.9, rotate: -30 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-1 ${className}`}
      title="Coral Ring"
    >
      <svg viewBox="0 0 100 100" className="w-12 h-12 sm:w-16 sm:h-16 lg:w-18 lg:h-18">
        <path
          d="M 50 14 A 36 36 0 1 0 50 86 A 36 36 0 1 0 50 14 Z M 50 32 A 18 18 0 1 1 50 68 A 18 18 0 1 1 50 32 Z"
          fill="#EF2E2D"
        />
      </svg>
    </motion.div>
  );
}

// 8. Sunshine 8-Petal Daisy Starburst (#FEE048)
function DaisyStarburst({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.25 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-spin-daisy ${className}`}
      title="Sunshine Daisy"
    >
      <svg viewBox="0 0 100 100" className="w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20">
        <g fill="#FEE048" transform="translate(50, 50)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse key={deg} cx="0" cy="-28" rx="8" ry="15" transform={`rotate(${deg})`} />
          ))}
          <circle cx="0" cy="0" r="14" fill="#010203" />
        </g>
      </svg>
    </motion.div>
  );
}

// 9. GDG Developer Code Token (< > in Google Colors)
function GoogleCodeToken({ className = "" }: { className?: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.15, rotate: 6 }}
      whileTap={{ scale: 0.92, rotate: -6 }}
      transition={{ type: "spring", stiffness: 360, damping: 16 }}
      className={`cursor-pointer select-none drop-shadow-sm anim-float-4 ${className}`}
      title="GDG Code Token"
    >
      <div className="w-13 h-13 sm:w-15 sm:h-15 rounded-2xl bg-[#FFFFFF] border border-[#010203]/15 flex items-center justify-center shadow-xs">
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <path d="M 17 12 L 9 20 L 17 28" fill="none" stroke="#0078FE" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 23 12 L 31 20 L 23 28" fill="none" stroke="#1BC96F" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </motion.div>
  );
}

// 10. Fluffy Paper-Cut Cloud (#FFFFFF)
function PaperCutCloud({ className = "", scale = 1 }: { className?: string; scale?: number }) {
  return (
    <div
      className={`select-none pointer-events-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.03)] anim-drift-1 ${className}`}
      style={{ transform: `scale(${scale})` }}
    >
      <svg width="190" height="95" viewBox="0 0 190 95" fill="none">
        <g fill="#FFFFFF">
          <rect x="25" y="42" width="140" height="36" rx="18" />
          <circle cx="56" cy="46" r="26" />
          <circle cx="95" cy="34" r="32" />
          <circle cx="136" cy="44" r="26" />
        </g>
      </svg>
    </div>
  );
}

// 11. Small Companion Cloud (#FFFFFF)
function SmallCloud({ className = "" }: { className?: string }) {
  return (
    <div
      className={`select-none pointer-events-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.03)] anim-drift-2 ${className}`}
    >
      <svg width="130" height="70" viewBox="0 0 130 70" fill="none">
        <g fill="#FFFFFF" opacity="0.95">
          <rect x="18" y="32" width="94" height="24" rx="12" />
          <circle cx="42" cy="36" r="20" />
          <circle cx="74" cy="28" r="24" />
          <circle cx="102" cy="38" r="16" />
        </g>
      </svg>
    </div>
  );
}

// 12. Official GDG AJCE Mascot (100% Crystal-Clear Transparent Alpha)
function InteractiveMascotVideo() {
  const [greetingIndex, setGreetingIndex] = useState(0);

  const greetings = [
    "Hey there, Innovator! 👋",
    "Welcome to GDG AJCE! 🚀",
    "Ready to build with Google? 💡",
    "Codelabs over lectures! 💻",
    "Let's innovate together! ✨",
  ];

  const cycleGreeting = () => {
    setGreetingIndex((prev) => (prev + 1) % greetings.length);
  };

  return (
    <div className="relative inline-flex flex-col items-center select-none group">
      {/* Floating Interactive Greeting Bubble */}
      <motion.button
        type="button"
        onClick={cycleGreeting}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        className="relative sm:absolute sm:-top-6 sm:-left-12 mb-2 sm:mb-0 z-30 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] border border-[#010203]/15 shadow-md text-[11px] sm:text-xs font-semibold text-[#010203] hover:border-[#0078FE] transition-all cursor-pointer select-none whitespace-nowrap anim-float-1"
        title="Click to interact with the mascot!"
      >
        <span className="w-2 h-2 rounded-full bg-[#1BC96F] animate-pulse" />
        <AnimatePresence mode="wait">
          <motion.span
            key={greetingIndex}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.15 }}
          >
            {greetings[greetingIndex]}
          </motion.span>
        </AnimatePresence>
        <Sparkles className="w-3 h-3 text-[#FEE048]" />
      </motion.button>

      {/* 2D Animated Mascot Lottie Animation with Interactive Hover & Tap Spring Bounce */}
      <motion.div
        onClick={cycleGreeting}
        whileHover={{ scale: 1.08, rotate: -3 }}
        whileTap={{ scale: 0.92, rotate: 4 }}
        transition={{ type: "spring", stiffness: 360, damping: 16 }}
        className="relative w-[140px] sm:w-[185px] md:w-[225px] lg:w-[250px] aspect-square cursor-pointer anim-float-2 filter drop-shadow-[0_8px_16px_rgba(15,23,42,0.12)]"
      >
        <Lottie
          src={mascotData}
          loop={true}
          autoplay={true}
          style={{ width: "100%", height: "100%" }}
        />
      </motion.div>
    </div>
  );
}

export default function MindMarketHero() {
  const [driveOpen, setDriveOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkDrive = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "execomRecruitment"));
        if (snap.exists() && snap.data()?.isOpen) {
          setDriveOpen(true);
        }
      } catch (e) {
        console.error("Error checking recruitment status:", e);
      }
    };
    checkDrive();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // Staggered hero entrance
      gsap.from(".hero-stagger", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Floating shapes entrance
      gsap.from(".hero-shape", {
        scale: 0.65,
        opacity: 0,
        duration: 0.9,
        stagger: { amount: 0.45, from: "random" },
        ease: "back.out(1.6)",
        clearProps: "transform",
      });

      // Subtle ScrollTrigger parallax scrub on decorative background shapes
      gsap.utils.toArray<HTMLElement>(".hero-parallax").forEach((el) => {
        const speed = Number(el.dataset.speed || 40);
        gsap.to(el, {
          y: speed,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      });

      // Animate abstract GDG connection paths & nodes
      gsap.from(".hero-connect-path", {
        strokeDashoffset: 320,
        duration: 1.4,
        stagger: 0.15,
        ease: "power2.out",
      });

      gsap.to(".hero-connect-node", {
        scale: 1.25,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        stagger: 0.3,
        ease: "sine.inOut",
        transformOrigin: "center center",
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative w-full min-h-[90svh] flex flex-col justify-center bg-transparent text-[#010203] pt-12 sm:pt-16 pb-24 sm:pb-32 px-5 sm:px-8 lg:px-12 select-none overflow-hidden"
    >
      {/* ABSTRACT ANIMATED GDG CONNECTION NODES & PATHS */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 720"
        fill="none"
        className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-75"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M 90 210 C 260 150, 340 310, 520 260"
          stroke="#0078FE"
          strokeWidth="2"
          strokeDasharray="320"
          strokeOpacity="0.28"
          className="hero-connect-path"
        />
        <path
          d="M 680 240 C 840 160, 960 280, 1110 190"
          stroke="#1BC96F"
          strokeWidth="2"
          strokeDasharray="320"
          strokeOpacity="0.28"
          className="hero-connect-path"
        />
        <path
          d="M 140 530 C 310 470, 410 580, 580 510"
          stroke="#FEE048"
          strokeWidth="2.5"
          strokeDasharray="320"
          strokeOpacity="0.55"
          className="hero-connect-path"
        />
        <path
          d="M 640 520 C 810 460, 940 560, 1080 490"
          stroke="#EF2E2D"
          strokeWidth="2"
          strokeDasharray="320"
          strokeOpacity="0.28"
          className="hero-connect-path"
        />

        {/* GDG 4-Color Connection Nodes */}
        <circle cx="90" cy="210" r="6" fill="#0078FE" className="hero-connect-node" />
        <circle cx="520" cy="260" r="5" fill="#0078FE" className="hero-connect-node" />
        <circle cx="680" cy="240" r="5" fill="#1BC96F" className="hero-connect-node" />
        <circle cx="1110" cy="190" r="6" fill="#1BC96F" className="hero-connect-node" />
        <circle cx="140" cy="530" r="6" fill="#FEE048" className="hero-connect-node" />
        <circle cx="580" cy="510" r="5" fill="#FEE048" className="hero-connect-node" />
        <circle cx="640" cy="520" r="5" fill="#EF2E2D" className="hero-connect-node" />
        <circle cx="1080" cy="490" r="6" fill="#EF2E2D" className="hero-connect-node" />
      </svg>

      {/* BACKGROUND FLOATING GOOGLE LABS ORGANIC SHAPES & CLOUDS */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* --- STORYBOOK PAPER-CUT CLOUDS --- */}
        <div className="hero-parallax absolute top-4 left-[14%] sm:left-[17%] hidden sm:block pointer-events-none z-0" data-speed="35">
          <PaperCutCloud scale={0.9} />
        </div>
        <div className="hero-parallax absolute top-6 right-[13%] sm:right-[16%] hidden sm:block pointer-events-none z-0" data-speed="-25">
          <SmallCloud />
        </div>
        <div className="hero-parallax absolute top-[62%] -left-10 sm:-left-6 pointer-events-none z-0" data-speed="45">
          <SmallCloud />
        </div>
        <div className="hero-parallax absolute bottom-2 -right-4 sm:right-[4%] md:right-[6%] pointer-events-none z-0" data-speed="-30">
          <PaperCutCloud scale={1.05} />
        </div>
        <div className="hero-parallax absolute bottom-4 left-[9%] sm:left-[13%] hidden md:block pointer-events-none z-0" data-speed="-40">
          <SmallCloud />
        </div>

        {/* --- LEFT SIDE CLUSTER --- */}
        <div className="hero-shape hero-parallax absolute top-8 left-[2%] sm:left-[5%] lg:left-[7%] pointer-events-auto z-10" data-speed="50">
          <YellowHexagon />
        </div>
        <div className="hero-shape hero-parallax absolute top-[20%] left-[10%] sm:left-[13%] lg:left-[15%] hidden sm:block pointer-events-auto z-10" data-speed="-35">
          <CoralDonut />
        </div>
        <div className="hero-shape hero-parallax absolute top-[38%] left-[1%] sm:left-[3%] lg:left-[4%] hidden sm:block pointer-events-auto z-10" data-speed="65">
          <BlueWavyRosette />
        </div>
        <div className="hero-shape hero-parallax absolute top-[55%] left-[5%] sm:left-[8%] lg:left-[10%] hidden md:block pointer-events-auto z-10" data-speed="-45">
          <PeriwinkleDome />
        </div>
        <div className="hero-shape hero-parallax absolute bottom-[30%] left-[9%] sm:left-[12%] lg:left-[14%] hidden md:block pointer-events-auto z-10" data-speed="40">
          <OrangeClover />
        </div>
        <div className="hero-shape hero-parallax absolute bottom-16 left-[2%] sm:left-[5%] lg:left-[7%] hidden sm:block pointer-events-auto z-10" data-speed="-55">
          <DaisyStarburst />
        </div>

        {/* --- RIGHT SIDE CLUSTER --- */}
        <div className="hero-shape hero-parallax absolute top-10 right-[21%] sm:right-[24%] hidden lg:block pointer-events-auto z-10" data-speed="45">
          <CoralDonut />
        </div>
        <div className="hero-shape hero-parallax absolute top-8 right-[3%] sm:right-[6%] lg:right-[8%] pointer-events-auto z-10" data-speed="-40">
          <LimeClover />
        </div>
        <div className="hero-shape hero-parallax absolute top-[34%] right-[1%] sm:right-[3%] lg:right-[5%] hidden sm:block pointer-events-auto z-10" data-speed="55">
          <PinkCloud />
        </div>
        <div className="hero-shape hero-parallax absolute top-[52%] right-[8%] sm:right-[12%] hidden md:block pointer-events-auto z-10" data-speed="-50">
          <OrangeClover />
        </div>
        <div className="hero-shape hero-parallax absolute bottom-16 right-[4%] sm:right-[7%] hidden sm:block pointer-events-auto z-10" data-speed="35">
          <GoogleCodeToken />
        </div>
      </div>

      <div className="max-w-[1440px] w-full mx-auto text-center flex flex-col items-center relative z-10">
        {/* Eyebrow Pill with 4-color GDG Dots */}
        <div className="hero-stagger inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[#010203]/12 shadow-xs text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#52525B] mb-4 sm:mb-6">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#0078FE]" />
            <span className="w-2 h-2 rounded-full bg-[#EF2E2D]" />
            <span className="w-2 h-2 rounded-full bg-[#FEE048]" />
            <span className="w-2 h-2 rounded-full bg-[#1BC96F]" />
          </span>
          <span>GDG on Campus • Amal Jyothi</span>
        </div>

        {/* HERO DISPLAY: GDG AJCE IN TWO LINES OF ULTRA-BOLD TYPOGRAPHY WITH MASCOT */}
        <div className="hero-stagger relative w-full max-w-4xl mx-auto my-2 sm:my-4 flex flex-col items-center justify-center">
          <h1 className="font-black text-[88px] sm:text-[145px] md:text-[185px] lg:text-[215px] text-[#010203] tracking-[-0.065em] leading-[0.84] m-0 p-0 select-none uppercase text-center">
            <span className="block">GDG</span>
            <span className="block">
              AJC
              <span className="relative">
                E
                <span
                  id="scroll-path-origin"
                  className="absolute bottom-2 -right-1 w-0 h-0 pointer-events-none select-none"
                />
              </span>
            </span>
          </h1>

          {/* Animated Mascot: Clean in-flow below AJCE on mobile (<640px), anchored right corner on sm/md+ */}
          <div
            id="mascot-character-container"
            className="relative mt-8 sm:mt-0 sm:absolute sm:-bottom-5 sm:-right-6 md:-right-14 lg:-right-20 pointer-events-none z-10"
          >
            <div className="pointer-events-auto">
              <InteractiveMascotVideo />
            </div>
          </div>
        </div>

        {/* HERO TAGLINE: Build. Learn. Connect. */}
        <p className="hero-stagger mt-6 sm:mt-8 text-[28px] sm:text-[38px] md:text-[46px] font-black text-[#010203] tracking-[-0.04em] leading-[1.08] max-w-3xl mx-auto">
          <span className="text-[#0078FE]">Build.</span>{" "}
          <span className="text-[#1BC96F]">Learn.</span>{" "}
          <span className="text-[#EF2E2D]">Connect.</span>
        </p>

        {/* SUBHEADLINE */}
        <p className="hero-stagger mt-4 sm:mt-5 text-[16px] sm:text-[19px] font-normal text-[#52525B] max-w-2xl mx-auto leading-[1.55]">
          Where Student Innovators at Amal Jyothi build with Google AI, Cloud, Android, and Open Source. Zero chaos, pure hands-on codelabs.
        </p>

        {/* ACTION BUTTON GROUP */}
        <div className="hero-stagger mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3.5 z-10">
          {driveOpen && (
            <Button
              asChild
              size="lg"
              className="bg-[#010203] hover:bg-[#010203]/90 text-[#FFFFFF] font-semibold px-6 sm:px-7 shadow-sm rounded-full"
            >
              <Link href="/execom">
                <Sparkles className="w-4 h-4 text-[#FEE048]" />
                <span>Apply for Execom</span>
              </Link>
            </Button>
          )}

          <Button
            asChild
            variant="google"
            size="lg"
            className="bg-[#0078FE] hover:bg-[#0066D6] text-[#FFFFFF] font-semibold px-6 sm:px-7 shadow-sm shadow-[#0078FE]/25 rounded-full"
          >
            <Link href="/programs">
              <span>Explore Events</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF]/80 group-hover:bg-[#FFFFFF] transition-colors" />
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="bg-[#FFFFFF] hover:bg-[#F7F8FA] text-[#010203] border-[#010203]/15 hover:border-[#010203]/30 font-semibold px-6 sm:px-7 shadow-xs rounded-full"
          >
            <Link href="/about">
              <span>About Us</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
