import { cn } from "@/lib/utils";

const FINGERS = [
  { x: 5, y: 16, height: 58 },
  { x: 31, y: 7, height: 74 },
  { x: 57, y: 5, height: 74 },
  { x: 83, y: 13, height: 60 },
];

/**
 * The mascot's fingers over the edge of the cloud it hides behind. They belong to the perch before
 * them, and only show while the mascot is there. Decorative.
 */
export default function CloudGrip({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="0 0 114 88" aria-hidden data-side={side} className="hero-grip pointer-events-none overflow-visible">
      <g className={cn(side === "right" && "origin-center -scale-x-100")}>
        {FINGERS.map(({ x, y, height }) => (
          <g key={x}>
            <rect x={x} y={y} width={26} height={height} rx={13} fill="#fff" className="stroke-site-ink" strokeWidth={6} />
            <path d={`M${x + 8} ${y + 24}q5 3 10 0`} fill="none" className="stroke-site-ink" strokeWidth={3} strokeLinecap="round" opacity={0.35} />
          </g>
        ))}
      </g>
    </svg>
  );
}
