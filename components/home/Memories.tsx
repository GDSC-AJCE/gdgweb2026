"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PREVIOUS_GDSC_GALLERY } from "@/lib/data/GalleryData";

export default function Memories() {
  const previewPhotos = PREVIOUS_GDSC_GALLERY.slice(0, 3);

  return (
    <section className="py-20 px-4 sm:px-6 max-w-7xl mx-auto relative z-10">
      <div className="border-t border-slate-200 pt-12 flex flex-col lg:flex-row items-start lg:items-center gap-10 lg:gap-14">
        {/* Left Editorial Text */}
        <div className="lg:w-5/12 space-y-5">
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#64748b] block">
            Culture &amp; Community
          </span>

          <h2 className="text-3xl sm:text-5xl font-bold text-[#0f172a] tracking-[-0.04em] leading-[1.04]">
            Moments engineered through collaboration.
          </h2>

          <p className="text-sm sm:text-base text-[#64748b] leading-relaxed max-w-md">
            From campus dev fests to weekend hackathons, study jams, and keynotes, every gathering strengthens our community of student builders.
          </p>

          <div className="pt-1">
            <Link href="/gallery">
              <Button className="rounded-full bg-[#0f172a] hover:bg-[#2563EB] text-white px-6 h-11 text-xs sm:text-sm font-semibold transition-colors cursor-pointer group">
                <span>Browse Chapter Gallery</span>
                <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Editorial 3-Photo Strip */}
        <div className="lg:w-7/12 w-full grid grid-cols-2 gap-4">
          {previewPhotos[0] && (
            <Link
              href="/gallery"
              className="col-span-2 group relative h-52 sm:h-64 rounded-[22px] overflow-hidden border border-slate-200 bg-slate-100"
            >
              <img
                src={previewPhotos[0].src}
                alt={previewPhotos[0].caption}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent">
                <p className="text-xs sm:text-sm font-medium text-white line-clamp-1">
                  {previewPhotos[0].caption}
                </p>
              </div>
            </Link>
          )}

          {previewPhotos.slice(1, 3).map((photo) => (
            <Link
              key={photo.id}
              href="/gallery"
              className="group relative h-40 sm:h-48 rounded-[18px] overflow-hidden border border-slate-200 bg-slate-100"
            >
              <img
                src={photo.src}
                alt={photo.caption}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent">
                <p className="text-xs font-medium text-white line-clamp-1">
                  {photo.caption}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
