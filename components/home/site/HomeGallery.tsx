"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Perch from "@/components/site/guide/Perch";
import Reveal from "@/components/site/Reveal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useChapterPhotos } from "./useChapterPhotos";

const THUMBNAILS = 6;
const SELECTED_RINGS = ["ring-g-blue", "ring-g-red", "ring-g-yellow", "ring-g-green"];

/** One large photo and a contact sheet to pick from. The mascot takes each shot, flash included. */
export default function HomeGallery() {
  const photos = useChapterPhotos().slice(0, THUMBNAILS);
  const [picked, setPicked] = useState(0);
  const active = Math.min(picked, photos.length - 1);
  const photo = photos[active];

  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="bg-white py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="pb-8 sm:pb-12">
            <p className="site-kicker mb-3 text-site-muted">Chapter moments</p>
            <h2 id="gallery-heading" className="site-title text-[34px] leading-[1.08] sm:text-[48px]">
              You had to be there. <span className="block text-site-muted">Next time, you can be.</span>
            </h2>
            <Button asChild variant="frame" size="square" className="mt-6">
              <Link href="/gallery">
                Open the gallery <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <Perch
            mood="camera"
            lines={["Say cheese!", "Got it. You blinked.", "One more!"]}
            className="z-10 hidden w-[250px] shrink-0 sm:-mb-[7px] sm:block lg:mr-10 lg:w-[290px]"
          />
        </div>

        <Reveal className="grid gap-2 sm:gap-3 lg:grid-cols-[minmax(0,2.02fr)_minmax(0,1fr)]">
          <figure className="relative aspect-[4/3] overflow-hidden rounded-site-media bg-site-fill sm:aspect-[3/2] sm:rounded-site-card">
            <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="(min-width: 1120px) 720px, 100vw" className="gallery-shot object-cover" />
            <span key={`flash-${active}`} className={cn("absolute inset-0 bg-white opacity-0", picked > 0 && "gallery-flash")} aria-hidden />
            <figcaption className="absolute bottom-3 left-3 rounded-site-control bg-white px-3.5 py-2 text-[14px] font-medium text-site-ink sm:bottom-4 sm:left-4 sm:text-[15px]" aria-live="polite">
              {photo.alt}
            </figcaption>
          </figure>

          <ul className="grid grid-cols-6 gap-2 sm:gap-3 lg:grid-cols-2" aria-label="Pick a photo">
            {photos.map(({ src, alt }, i) => {
              const isActive = i === active;
              return (
                <li key={src} className="relative aspect-square lg:aspect-auto">
                  <button
                    type="button"
                    onClick={() => setPicked(i)}
                    aria-pressed={isActive}
                    aria-label={`Show photo: ${alt}`}
                    className={cn(
                      "group absolute inset-0 cursor-pointer overflow-hidden rounded-site-control bg-site-fill ring-inset transition-transform duration-300 ease-site-out focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-site-ink motion-safe:hover:-translate-y-1 sm:rounded-site-media"
                    )}
                  >
                    <Image src={src} alt="" fill sizes="200px" className={cn("object-cover transition-[transform,opacity] duration-500 ease-site-out group-hover:scale-105", !isActive && "opacity-80 group-hover:opacity-100")} />
                    <span className={cn("absolute inset-0 rounded-[inherit] ring-inset", isActive && `ring-4 ${SELECTED_RINGS[i % SELECTED_RINGS.length]}`)} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
