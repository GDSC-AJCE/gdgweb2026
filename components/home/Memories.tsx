"use client";

import Link from "next/link";
import { ArrowRight, Images } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PREVIOUS_GDSC_GALLERY } from "@/lib/data/GalleryData";

export default function Memories() {
  const previewPhotos = PREVIOUS_GDSC_GALLERY.slice(0, 3);

  return (
    <section className="py-20 px-4 sm:px-6 max-w-7xl mx-auto relative z-10">
      <div className="bg-white border border-slate-200 rounded-[32px] p-7 sm:p-12 shadow-xs flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
        {/* Left Text */}
        <div className="lg:w-1/2 space-y-5">
          <Badge
            variant="outline"
            className="font-mono text-[11px] uppercase tracking-wider text-[#2563EB] border-[#2563EB]/30 bg-[#2563EB]/5 px-3 py-1"
          >
            <Images className="w-3.5 h-3.5 mr-1.5" />
            Culture &amp; Community
          </Badge>

          <h2 className="text-3xl sm:text-5xl font-bold text-[#0f172a] tracking-[-0.035em] leading-[1.08]">
            Moments engineered through collaboration.
          </h2>

          <p className="text-sm sm:text-base text-[#64748b] leading-relaxed max-w-lg">
            From campus dev fests to weekend hackathons, study jams, and keynotes, every gathering strengthens our community of student builders.
          </p>

          <div className="pt-1">
            <Link href="/gallery">
              <Button className="rounded-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white px-6 h-11 text-xs sm:text-sm font-semibold cursor-pointer group">
                <span>Browse Chapter Gallery</span>
                <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Right Bento Photo Preview */}
        <div className="lg:w-1/2 w-full grid grid-cols-2 gap-3.5 sm:gap-4">
          {previewPhotos[0] && (
            <Link
              href="/gallery"
              className="col-span-2 group relative h-48 sm:h-56 rounded-[24px] overflow-hidden border border-slate-200 bg-slate-100"
            >
              <img
                src={previewPhotos[0].src}
                alt={previewPhotos[0].caption}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#F59E0B] font-semibold">
                  {previewPhotos[0].category}
                </span>
                <h4 className="text-xs sm:text-sm font-semibold text-white mt-0.5 line-clamp-1">
                  {previewPhotos[0].caption}
                </h4>
              </div>
            </Link>
          )}

          {previewPhotos.slice(1, 3).map((photo) => (
            <Link
              key={photo.id}
              href="/gallery"
              className="group relative h-36 sm:h-44 rounded-[20px] overflow-hidden border border-slate-200 bg-slate-100"
            >
              <img
                src={photo.src}
                alt={photo.caption}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#10B981] font-semibold">
                  {photo.category}
                </span>
                <h4 className="text-xs font-semibold text-white mt-0.5 line-clamp-1">
                  {photo.caption}
                </h4>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
