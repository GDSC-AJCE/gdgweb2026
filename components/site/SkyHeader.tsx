import type { ReactNode } from "react";
import PageStage from "./PageStage";
import PageTitle, { type Tone } from "./PageTitle";
import PagePerch from "./guide/PagePerch";
import CloudBank from "./play/CloudBank";
import SkyClouds from "./play/SkyClouds";

interface SkyHeaderProps {
  title: ReactNode;
  tone?: Tone;
  description?: ReactNode;
  /** Sits before the title, such as a portrait. */
  media?: ReactNode;
  /** Small line above the title: a way back, or a status. */
  eyebrow?: ReactNode;
  /** Buttons and chips below the description. */
  children?: ReactNode;
  /** Replaces the mascot that belongs to this page. */
  figure?: ReactNode;
}

/**
 * Compact header for pages people work in, such as their profile: the sky of the home page with
 * copy on the left and the mascot standing in the clouds on the right.
 */
export default function SkyHeader({ title, tone, description, media, eyebrow, children, figure }: SkyHeaderProps) {
  return (
    <PageStage className="hero-sky -mt-[72px] px-5 pb-[104px] pt-[104px] sm:pb-[120px] sm:pt-[124px]">
      <SkyClouds layout="page" />
      <div className="relative mx-auto flex max-w-[1072px] flex-col gap-6 sm:flex-row sm:items-center">
        {media && <div data-rise className="shrink-0">{media}</div>}
        <div className="min-w-0 flex-1">
          {eyebrow && <div data-rise className="mb-3 text-[14px] font-medium text-site-ink/80">{eyebrow}</div>}
          <PageTitle tone={tone} className="break-words text-[40px] sm:text-[58px]">
            {title}
          </PageTitle>
          {description && (
            <div data-rise className="mt-3 max-w-[540px] text-[17px] leading-7 text-site-ink/80">
              {description}
            </div>
          )}
          {children && (
            <div data-rise className="mt-5 flex flex-wrap items-center gap-2.5">
              {children}
            </div>
          )}
        </div>
        <div className="-mb-[84px] w-[170px] shrink-0 self-end sm:-mb-[96px] sm:w-[250px] md:w-[290px]">{figure ?? <PagePerch />}</div>
      </div>
      <CloudBank />
    </PageStage>
  );
}
