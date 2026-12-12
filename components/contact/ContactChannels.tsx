import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import SiteSection from "@/components/site/SiteSection";
import { cn } from "@/lib/utils";
import { CAMPUS_ADDRESS, CHAPTER_EMAIL, SOCIAL_LINKS } from "./contactContent";

/** Chapter email + social cells and the campus location card. */
export default function ContactChannels() {
  return (
    <SiteSection id="channels" kicker="Reach the chapter" title="Find us here.">
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="site-cells grid sm:grid-cols-2">
          <a
            href={`mailto:${CHAPTER_EMAIL}`}
            className="group flex flex-col justify-between gap-10 bg-white p-7 transition-colors hover:bg-site-wash focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-g-blue sm:col-span-2 sm:p-9"
          >
            <span className="flex items-center justify-between">
              <span className="site-kicker flex items-center gap-2 text-site-muted">
                <Mail className="h-4 w-4" aria-hidden /> Chapter email
              </span>
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </span>
            <span className="site-title break-all text-[26px] leading-none sm:text-[38px]">{CHAPTER_EMAIL}</span>
          </a>
          {SOCIAL_LINKS.map(({ href, label, handle, Icon, hover }, i) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group flex items-center justify-between gap-4 border-t border-site-line bg-white p-6 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-g-blue",
                i % 2 === 1 && "sm:border-l",
                hover
              )}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5 text-site-ink" aria-hidden />
                <span>
                  <span className="block text-[15px] font-medium text-site-ink">{label}</span>
                  <span className="block text-[13px] text-site-muted">{handle}</span>
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
        </div>

        <address className="site-card flex flex-col justify-between gap-8 p-7 not-italic sm:p-9">
          <div>
            <p className="site-kicker flex items-center gap-2 text-site-muted">
              <MapPin className="h-4 w-4 text-g-green" aria-hidden /> Campus location
            </p>
            <p className="site-title mt-6 text-[27px] leading-[1.05] sm:text-[32px]">{CAMPUS_ADDRESS.name}</p>
            <p className="mt-4 text-[15px] leading-6 text-site-body">
              {CAMPUS_ADDRESS.locality}
              <br />
              {CAMPUS_ADDRESS.region}
            </p>
          </div>
          <a
            href={CAMPUS_ADDRESS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-site-ink/[0.07] px-5 text-[15px] font-medium text-site-ink transition-colors hover:bg-site-ink/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-blue"
          >
            Open in Google Maps <ArrowUpRight className="h-4 w-4" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </address>
      </div>
    </SiteSection>
  );
}
