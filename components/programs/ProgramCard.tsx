"use client";

import Link from "next/link";
import { Calendar, ChevronRight } from "lucide-react";
import CreativeEventPoster from "@/components/programs/CreativeEventPoster";
import { Badge } from "@/components/ui/Badge";

interface ProgramProps {
  slug: string;
  title: string;
  description: string;
  index: number;
  posterUrl?: string;
  date?: string;
  registrationLastDate?: string;
}

export default function ProgramCard({
  title,
  description,
  slug,
  posterUrl,
  date,
  registrationLastDate,
}: ProgramProps) {
  const isRegistrationClosed = () => {
    const now = new Date();
    if (registrationLastDate) {
      const deadline = new Date(registrationLastDate);
      if (!isNaN(deadline.getTime()) && now > deadline) {
        return true;
      }
    }
    if (date) {
      const eventDate = new Date(date);
      if (!isNaN(eventDate.getTime()) && now.getTime() > eventDate.getTime() + 86400000) {
        return true;
      }
    }
    return false;
  };

  const closed = isRegistrationClosed();

  return (
    <Link href={`/programs/${slug}`} className="block h-full group select-none">
      <div className="h-full flex flex-col bg-white border border-slate-200 hover:border-[#4285F4]/40 rounded-[28px] overflow-hidden hover:-translate-y-1 transition-[transform,box-shadow,border-color] duration-200 ease-out transform-gpu shadow-2xs hover:shadow-lg">
        {/* Poster with subtle hover zoom */}
        <div className="relative overflow-hidden">
          <div className="group-hover:scale-[1.03] transition-transform duration-300 ease-out">
            <CreativeEventPoster
              posterUrl={posterUrl}
              title={title}
              category="Event"
              isClosed={closed}
              seed={slug || title}
              aspectRatio="video"
            />
          </div>
          <div className="absolute top-3 left-3">
            <Badge
              variant="outline"
              className={`text-[10px] font-semibold border backdrop-blur-xs shadow-2xs ${
                closed
                  ? "bg-white/95 text-[#64748b] border-slate-200"
                  : "bg-[#34A853] text-white border-[#34A853]"
              }`}
            >
              {closed ? "Concluded" : "Open"}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-1">
          <div className="space-y-2">
            <h3 className="font-bold text-lg sm:text-xl text-[#0f172a] tracking-tight line-clamp-1 group-hover:text-[#4285F4] transition-colors">
              {title}
            </h3>

            {date && (
              <div className="flex items-center gap-1.5 text-xs text-[#64748b] font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#4285F4]" />
                <span>{date}</span>
              </div>
            )}

            <p className="text-xs sm:text-[13px] text-[#64748b] line-clamp-2 leading-relaxed pt-1">
              {description}
            </p>
          </div>

          <div className="mt-auto pt-5 flex items-center justify-between border-t border-slate-100">
            <span className="text-xs font-semibold text-[#0f172a] group-hover:text-[#4285F4] transition-colors">
              {closed ? "View Recap" : "Register Now"}
            </span>
            <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#4285F4] group-hover:text-white text-[#0f172a] flex items-center justify-center transition-all duration-200 group-hover:translate-x-0.5">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
