import Image from "next/image";
import GdgCapsules from "./GdgCapsules";
import { categoryTagVariant } from "@/lib/site/events";
import { cn } from "@/lib/utils";

const TINT: Record<string, string> = {
  "tag-blue": "bg-tag-blue",
  "tag-red": "bg-tag-red",
  "tag-green": "bg-tag-green",
  "tag-yellow": "bg-tag-yellow",
  "tag-lilac": "bg-tag-lilac",
};

interface EventArtProps {
  category: string;
  posterUrl?: string;
  sizes: string;
  className?: string;
}

/** Event poster, or a tinted tile with the GDG capsules when there is no poster. */
export default function EventArt({ category, posterUrl, sizes, className }: EventArtProps) {
  return (
    <div className={cn("relative overflow-hidden", TINT[categoryTagVariant(category)] ?? "bg-site-fill", className)}>
      {posterUrl ? (
        <Image
          src={posterUrl}
          alt=""
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-site-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <GdgCapsules className="w-[38%] max-w-[190px]" />
        </div>
      )}
    </div>
  );
}
