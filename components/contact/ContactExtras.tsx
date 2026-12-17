import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import SiteSection from "@/components/site/SiteSection";
import CtaPanel from "@/components/site/CtaPanel";
import { Button } from "@/components/ui/Button";
import FaqList from "@/components/about/FaqList";
import { CHAPTER_EMAIL, CONTACT_FAQ } from "./contactContent";

const SUPPORT_LINKS = [
  { href: "/programs", label: "Upcoming events & registrations", dot: "bg-g-blue" },
  { href: "/about", label: "About the chapter", dot: "bg-g-green" },
  { href: "/team", label: "Meet the Execom", dot: "bg-g-yellow" },
];

/** Collaboration / sponsorship CTA, then FAQ with support links. */
export default function ContactExtras() {
  return (
    <>
      <CtaPanel
        headingId="collab-heading"
        kicker="Partners and sponsors"
        title="Build something with us."
        description="Sponsor a hackathon, run a workshop, or co-host a study jam with companies, communities and fellow chapters."
      >
        <Button asChild variant="blue" size="square-lg">
          <a href="#message">Send a proposal</a>
        </Button>
        <Button asChild variant="frame" size="square-lg">
          <a href={`mailto:${CHAPTER_EMAIL}?subject=${encodeURIComponent("Partnership with GDG AJCE")}`}>Email the team</a>
        </Button>
      </CtaPanel>

      <SiteSection id="faq">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.8fr] lg:gap-16">
          <div>
            <p className="site-kicker mb-3 text-site-muted">Support</p>
            <h2 id="faq-heading" className="site-title text-[32px] leading-[1.05] sm:text-[45px]">
              Before you write.
            </h2>
            <ul className="site-rows mt-8 border-y border-site-line">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between gap-3 py-4 text-[15px] font-medium text-site-ink hover:text-g-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-blue"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={`h-2 w-2 rounded-full ${link.dot}`} aria-hidden />
                      {link.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <FaqList items={CONTACT_FAQ} />
        </div>
      </SiteSection>
    </>
  );
}
