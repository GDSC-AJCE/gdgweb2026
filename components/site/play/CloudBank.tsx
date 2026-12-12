import { cn } from "@/lib/utils";

/** Every puff is equally high, and there is one wherever the hands of the peeking mascot can be. */
const PUFFS = "M-72 120V62C-43 11 43 11 72 62C101 11 187 11 216 62C250 11 352 11 386 62C429 11 559 11 602 62C649 4 791 4 838 62C881 11 1011 11 1054 62C1088 11 1190 11 1224 62C1253 11 1339 11 1368 62C1397 11 1483 11 1512 62V120Z";

/** A row of clouds along the bottom of a sky. It is white, so the sky runs into the page below. Decorative. */
export default function CloudBank({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden
      className={cn("pointer-events-none absolute inset-x-0 -bottom-px h-[70px] w-full sm:h-[92px]", className)}
    >
      <path d={PUFFS} className="fill-tag-blue" transform="translate(0 -14)" />
      <path d={PUFFS} fill="#fff" />
    </svg>
  );
}
