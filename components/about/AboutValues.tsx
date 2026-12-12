import SiteSection from "@/components/site/SiteSection";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { MEMBER_BENEFITS, MISSION_VALUES, TONE_DOT, TONE_TAG } from "./aboutContent";

/** Mission & values grid followed by the four member-benefit cards. */
export default function AboutValues() {
  return (
    <>
      <SiteSection
        id="values"
        kicker="Mission & values"
        title="Our core pillars."
        description="Three principles that guide every workshop, hackathon, and project sprint at Amal Jyothi."
      >
        <ul className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {MISSION_VALUES.map((value) => (
            <li
              key={value.code}
              className={cn(
                "site-card flex min-h-[260px] flex-col gap-3 p-7"
              )}
            >
              <div className="flex items-center justify-between">
                <span className={cn("h-3 w-3 rounded-full", TONE_DOT[value.tone])} aria-hidden />
                <span className="text-[13px] font-semibold tabular-nums text-site-muted">{value.code}</span>
              </div>
              <h3 className="site-title mt-4 text-[35px] leading-none">{value.title}</h3>
              <p className="text-[15px] leading-6 text-site-body">{value.description}</p>
            </li>
          ))}
        </ul>
      </SiteSection>

      <SiteSection
        id="benefits"
        kicker="Member experience"
        title="What members get."
      >
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {MEMBER_BENEFITS.map((benefit) => (
            <li key={benefit.title} className="site-card flex aspect-auto flex-col p-6 lg:aspect-square">
              <Badge variant={TONE_TAG[benefit.tone]} className="self-start text-[12px]">
                {benefit.tag}
              </Badge>
              <h3 className="site-title mt-auto pt-10 text-[26px] leading-[1.05]">{benefit.title}</h3>
              <p className="mt-3 text-[14px] leading-6 text-site-body">{benefit.description}</p>
            </li>
          ))}
        </ul>
      </SiteSection>
    </>
  );
}
