import { useId } from "react";
import { cn } from "@/lib/utils";

// Masking (rather than a white overlay) leaves no seam at the bottom edge.
const FADE = "linear-gradient(to bottom, #000 38%, rgb(0 0 0 / 0.2) 68%, transparent 90%)";

/**
 * Soft hill landscape in Google colours that dissolves into the white canvas.
 * Pure SVG, so it costs no image request. Decorative.
 */
export default function HillsBackdrop({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const url = (name: string) => `url(#${id}-${name})`;

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden", className)}>
      <svg viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className="h-full w-full" style={{ maskImage: FADE }}>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9c9fb" />
            <stop offset="0.42" stopColor="#dbe7fb" />
            <stop offset="0.62" stopColor="#fdeccb" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
          <radialGradient id={`${id}-sun`}>
            <stop offset="0" stopColor="#fff3cf" />
            <stop offset="0.3" stopColor="#fdd975" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fbbc04" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fb2ee" />
            <stop offset="1" stopColor="#d5e2fa" />
          </linearGradient>
          <linearGradient id={`${id}-mid`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f2a79b" />
            <stop offset="1" stopColor="#f9d9c4" />
          </linearGradient>
          <linearGradient id={`${id}-near`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6cbd83" />
            <stop offset="1" stopColor="#b9dfae" />
          </linearGradient>
          <linearGradient id={`${id}-front`} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4fae6c" />
            <stop offset="1" stopColor="#cfe9c0" />
          </linearGradient>
          <filter id={`${id}-grain`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4" />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.35" />
          </filter>
        </defs>

        <rect width="1440" height="640" fill={url("sky")} />
        <circle data-hill cx="1010" cy="226" r="250" fill={url("sun")} />
        <path data-hill d="M0 300C120 262 200 206 320 226S520 306 640 268 820 168 940 206s190 92 300 58 150-46 200-40V640H0Z" fill={url("far")} />
        <path data-hill d="M0 344c150-58 260-62 390-18s250 50 390 0 250-64 380-22 200 34 280 8V640H0Z" fill={url("mid")} />
        <path data-hill d="M0 330c130-26 290 20 430 66s330 60 520 20 330-82 490-64V640H0Z" fill={url("near")} />
        <path data-hill d="M0 400c220-30 420 52 660 66s520-46 780-86V640H0Z" fill={url("front")} />
        <rect width="1440" height="640" filter={url("grain")} opacity="0.35" />
      </svg>
    </div>
  );
}
