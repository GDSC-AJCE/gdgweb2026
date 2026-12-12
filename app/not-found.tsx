import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import Perch from "@/components/site/guide/Perch";
import { Button } from "@/components/ui/Button";

const MASCOT_LINES = [
  "Who forgot to render this page?",
  "I checked everywhere. Nothing!",
  "Let's respawn at home.",
  "Click again for good build karma.",
];

const SUGGESTIONS = [
  { href: "/programs", label: "Events", note: "Workshops, talks and study jams" },
  { href: "/team", label: "Team", note: "Meet the Execom" },
  { href: "/gallery", label: "Gallery", note: "Moments from the chapter" },
  { href: "/contact", label: "Contact", note: "Tell us what you were looking for" },
];

export default function NotFound() {
  return (
    <div className="bg-white">
      <PageHero
        figure={
          <Perch mood="search" greeting="Hmm. It was here a second ago." lines={MASCOT_LINES} className="w-full" />
        }
        kicker="Error 404"
        title="Lost the thread."
        tone="red"
        description="This page doesn't exist. It may have moved, or the link had a typo."
      >
        <Button asChild variant="blue" size="square">
          <Link href="/">
            Back to home <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </PageHero>

      <section className="bg-white py-16 sm:py-20" aria-label="Suggested pages">
        <ul className="mx-auto grid max-w-[1120px] gap-3 px-4 sm:grid-cols-2 sm:gap-4 sm:px-6 lg:grid-cols-4">
          {SUGGESTIONS.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="site-card flex h-full flex-col gap-2 p-6">
                <span className="site-title text-[24px] leading-none">{s.label}</span>
                <span className="text-[14px] text-site-body">{s.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
