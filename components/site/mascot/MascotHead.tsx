import { cn } from "@/lib/utils";
import { MASCOT_HEAD_ART } from "./mascotHeadArt";

interface MascotHeadProps {
  /** "assemble" builds the head from its four bars; "spin" keeps the bars turning. */
  motion?: "assemble" | "spin";
  className?: string;
}

/** The mascot's face and bars as inline SVG, animated by CSS alone so it moves before any script loads. */
export default function MascotHead({ motion = "spin", className }: MascotHeadProps) {
  return (
    <svg
      viewBox="0 0 760 760"
      className={cn("mascot-head overflow-visible", className)}
      data-motion={motion}
      aria-hidden
    >
      {/* Moves the art's own origin, the middle of the ring, to the middle of the box. */}
      <g transform="translate(380,380)" dangerouslySetInnerHTML={{ __html: MASCOT_HEAD_ART }} />
    </svg>
  );
}
