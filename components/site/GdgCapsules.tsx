import { cn } from "@/lib/utils";

const CAPSULES = [
  { id: "red", d: "M28 58 74 28", color: "var(--color-g-red)", side: "left", order: 2 },
  { id: "blue", d: "M28 58 74 88", color: "var(--color-g-blue)", side: "left", order: 1 },
  { id: "yellow", d: "M164 58 118 88", color: "var(--color-g-yellow)", side: "right", order: 3 },
  { id: "green", d: "M164 58 118 28", color: "var(--color-g-green)", side: "right", order: 4 },
] as const;

const IDLE_COLOR = "#dcdce0";

export type LitCount = 0 | 1 | 2 | 3 | 4;

interface GdgCapsulesProps {
  /** How many capsules are lit, in blue → red → yellow → green order. */
  lit?: LitCount;
  className?: string;
}

/** The GDG mark as building blocks: four capsules that light up one at a time. */
export default function GdgCapsules({ lit = 4, className }: GdgCapsulesProps) {
  return (
    <svg viewBox="-8 0 208 116" className={cn("overflow-visible", className)} aria-hidden fill="none" strokeLinecap="round">
      {CAPSULES.map(({ id, d, color, side, order }) => {
        const isLit = order <= lit;
        return (
          <g key={id} className="gdg-capsule" data-side={side}>
            <path d={d} stroke={isLit ? "var(--color-site-ink)" : "#ffffff"} strokeWidth={46} />
            <path d={d} stroke={isLit ? color : IDLE_COLOR} strokeWidth={36} />
          </g>
        );
      })}
    </svg>
  );
}
