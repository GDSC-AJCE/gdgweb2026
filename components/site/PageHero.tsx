import type { ReactNode } from "react";
import Image from "next/image";
import HillsBackdrop from "./HillsBackdrop";
import PageStage from "./PageStage";
import PageTitle, { type Tone } from "./PageTitle";
import PagePerch from "./guide/PagePerch";
import SkyClouds from "./play/SkyClouds";
import { cn } from "@/lib/utils";

export interface HeroPhoto {
  src: string;
  alt: string;
}

/** Curated chapter photos used for the hero collage when no live gallery data is passed. */
export const DEFAULT_HERO_PHOTOS: HeroPhoto[] = [
  { src: "/assets/gallery/gallery-side-01.jpg", alt: "Full house at a lab workshop" },
  { src: "/assets/gallery/gallery-top-01.jpg", alt: "Talk in the seminar hall" },
  { src: "/assets/gallery/gallery-portrait-01.jpg", alt: "Speaker at a chapter session" },
  { src: "/assets/gallery/gallery-top-02.jpg", alt: "Members at a chapter event" },
  { src: "/assets/gallery/gallery-side-02.jpg", alt: "Hands-on session in the computer lab" },
];

const MAX_PHOTOS = 5;
// Stepped heights give the strip a gentle valley shape, like the hills behind it.
const PHOTO_OFFSETS = ["mt-0", "mt-8 sm:mt-10", "mt-14 sm:mt-20", "mt-10", "mt-0"];

interface PageHeroProps {
  /** Small label above the title. */
  kicker?: string;
  title: ReactNode;
  /** Colour of the full stop after the title. */
  tone?: Tone;
  description?: ReactNode;
  /** Actions or filters rendered below the description. */
  children?: ReactNode;
  /** Replaces the mascot that belongs to this page. */
  figure?: ReactNode;
  /** Optional photo strip under the copy. */
  photos?: HeroPhoto[] | false;
  className?: string;
}

/**
 * Hero for every page except home: a hill landscape that dissolves into white, with
 * centred copy sitting on the fade. The scenery and the copy pop up one after another, and the mascot jumps in on top.
 */
export default function PageHero({ kicker, title, tone, description, children, figure, photos = false, className }: PageHeroProps) {
  return (
    <PageStage className={cn("-mt-[72px] bg-white pt-[72px]", className)}>
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] sm:h-[600px]" aria-hidden>
        <HillsBackdrop className="h-full" />
        <SkyClouds layout="page" />
      </div>

      <div className="mx-auto flex max-w-[900px] flex-col items-center px-5 pb-14 pt-16 text-center sm:pb-16">
        <div className="mb-3 grid aspect-[1360/1240] w-[230px] place-items-center sm:w-[300px]">
          {figure ?? <PagePerch />}
        </div>
        {kicker && (
          <p data-rise className="mb-5 rounded-full bg-white/75 px-3.5 py-1.5 text-[13px] font-medium text-site-ink backdrop-blur-md">
            {kicker}
          </p>
        )}
        <PageTitle tone={tone} className="text-[46px] sm:text-[76px]">
          {title}
        </PageTitle>
        {description && (
          <div data-rise className="mt-5 max-w-[560px] text-[17px] leading-7 text-site-body sm:text-[18px]">
            {description}
          </div>
        )}
        {children && (
          <div data-rise className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {children}
          </div>
        )}
      </div>

      {photos && photos.length > 0 && (
        <div data-rise className="mx-auto flex max-w-[1240px] gap-3 px-3 pb-8 sm:gap-4 sm:px-6">
          {photos.slice(0, MAX_PHOTOS).map((photo, i) => (
            <div
              key={photo.src}
              className={cn(
                "group relative h-[190px] flex-1 overflow-hidden rounded-site-media sm:h-[280px] sm:rounded-site-card",
                PHOTO_OFFSETS[i],
                i > 2 && "hidden sm:block"
              )}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 640px) 20vw, 33vw"
                className="object-cover transition-transform duration-700 ease-site-out group-hover:scale-[1.05]"
                priority={i < 3}
              />
            </div>
          ))}
        </div>
      )}
    </PageStage>
  );
}
