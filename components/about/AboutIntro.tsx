import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import SiteSection from "@/components/site/SiteSection";
import Mascot from "@/components/site/mascot/Mascot";
import { Button } from "@/components/ui/Button";
import { OFFICIAL_CHAPTER_URL, WHATSAPP_COMMUNITY_URL } from "./aboutContent";

const SNAPSHOT = [
  { label: "Open to", value: "Every department at AJCE", dot: "bg-g-blue" },
  { label: "Tracks", value: "AI/ML, Web, Cloud, Android, Design", dot: "bg-g-green" },
  { label: "Membership", value: "Free, always", dot: "bg-g-yellow" },
];

/** Two-column chapter introduction plus the "why we exist" statement. */
export default function AboutIntro() {
  return (
    <>
      <SiteSection id="intro">
        <div
          data-mascot-stage
          className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-stretch lg:gap-16"
        >
          <div className="flex flex-col justify-between gap-8">
            <div>
              <p className="site-kicker mb-4 text-site-muted">The chapter</p>
              <h2 id="intro-heading" className="site-title text-[32px] leading-[1.05] sm:text-[52px]">
                Build solutions using Google technology.
              </h2>
            </div>
            <Mascot
              mood="wave"
              className="mx-auto w-[190px] sm:w-[220px] lg:mx-0 lg:w-[240px]"
            />
          </div>
          <div className="flex flex-col gap-6 text-[16px] leading-7 text-site-body lg:pt-10">
            <p>
              Google Developer Groups on Campus at Amal Jyothi College of Engineering is a student-run engineering
              community dedicated to learning modern developer tools, collaborating on real software, and solving local
              problems together.
            </p>
            <dl className="site-rows border-y border-site-line">
              {SNAPSHOT.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="flex items-center gap-2.5 text-[15px] text-site-muted">
                    <span className={`h-2 w-2 rounded-full ${row.dot}`} aria-hidden />
                    {row.label}
                  </dt>
                  <dd className="text-right text-[15px] text-site-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="blue" size="square">
                <Link href="/programs">
                  Explore programs <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="frame" size="square">
                <Link href="/team">Meet the team</Link>
              </Button>
            </div>
          </div>
        </div>
      </SiteSection>

      <SiteSection id="why" kicker="Why GDG exists at AJCE">
        <div className="site-cells grid lg:grid-cols-[1.4fr_1fr]">
          <div className="p-7 sm:p-12">
            <h2 id="why-heading" className="site-title text-[29px] leading-[1.05] sm:text-[45px]">
              Bridging university lectures and real-world engineering.
            </h2>
            <p className="mt-6 max-w-[620px] text-[16px] leading-7 text-site-body">
              Traditional coursework teaches fundamentals, but shipping modern software requires hands-on practice with
              production tools. GDG AJCE exists to give students a collaborative space for weekly study jams, peer
              mentorship, and building real-world applications outside the standard syllabus.
            </p>
          </div>
          <div className="flex flex-col justify-between gap-6 border-t border-site-line bg-site-wash p-7 sm:p-10 lg:border-l lg:border-t-0">
            <p className="site-kicker text-site-muted">Official chapter channels</p>
            <ul className="site-rows border-y border-site-line">
              <li>
                <a
                  href={OFFICIAL_CHAPTER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-4 text-[16px] font-medium text-site-ink hover:text-g-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-blue"
                >
                  Official chapter page
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_COMMUNITY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-4 text-[16px] font-medium text-site-ink hover:text-g-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-blue"
                >
                  Join the WhatsApp community
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </SiteSection>
    </>
  );
}
