import Link from "next/link";
import { ArrowRight } from "lucide-react";
import VisibleSection from "@/components/site/VisibleSection";
import SiteSection from "@/components/site/SiteSection";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import FaqList from "./FaqList";
import { ABOUT_FAQ, CHAPTER_WORKFLOW, TONE_DOT } from "./aboutContent";

/** Operating model as numbered hairline rows, then the FAQ. */
export default function AboutHowItWorks() {
  return (
    <>
      <VisibleSection page="about" id="howItWorks">
        <SiteSection
          id="how"
          kicker="Operating model"
          title="How the chapter works."
          action={
            <Button asChild variant="frame" size="square">
              <Link href="/team">
                View the Execom <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          }
        >
          <ol className="site-rows border-t border-site-line">
            {CHAPTER_WORKFLOW.map((step) => (
              <li
                key={step.n}
                className="grid gap-3 py-8 sm:grid-cols-[80px_200px_1fr] sm:items-baseline sm:gap-8 sm:py-10"
              >
                <span className="site-title text-[32px] leading-none text-site-muted">{step.n}</span>
                <span className="site-kicker flex items-center gap-2 text-site-ink">
                  <span className={cn("h-2 w-2 rounded-full", TONE_DOT[step.tone])} aria-hidden />
                  {step.label}
                </span>
                <div>
                  <h3 className="site-title text-[24px] leading-[1.1] sm:text-[29px]">{step.title}</h3>
                  <p className="mt-2 max-w-[560px] text-[15px] leading-6 text-site-body">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </SiteSection>
      </VisibleSection>

      <VisibleSection page="about" id="faq">
        <SiteSection id="faq">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.8fr] lg:gap-16">
            <div>
              <p className="site-kicker mb-3 text-site-muted">FAQ</p>
              <h2 id="faq-heading" className="site-title text-[32px] leading-[1.05] sm:text-[45px]">
                Questions you might have.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-site-body">
                Everything new members ask before attending their first GDG AJCE workshop or applying for the core team.
              </p>
            </div>
            <FaqList items={ABOUT_FAQ} defaultOpen={ABOUT_FAQ[0].id} />
          </div>
        </SiteSection>
      </VisibleSection>
    </>
  );
}
