import type { Metadata } from "next";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import VisibleSection from "@/components/site/VisibleSection";
import PageHero from "@/components/site/PageHero";
import { Badge } from "@/components/ui/Badge";
import AboutIntro from "@/components/about/AboutIntro";
import AboutValues from "@/components/about/AboutValues";
import AboutHowItWorks from "@/components/about/AboutHowItWorks";
import HomeJoin from "@/components/home/site/HomeJoin";

export const metadata: Metadata = {
  title: "About",
  description:
    "Google Developer Groups on Campus at Amal Jyothi College of Engineering: a student-run community for learning Google developer technologies, building real software, and growing together.",
};

export default function AboutPage() {
  return (
    <PageVisibilityGuard pageId="about">
      <div className="bg-white">
        <VisibleSection page="about" id="hero">
          <PageHero
            kicker="About the chapter"
            title={"Students who\nbuild together."}
            tone="yellow"
            description="GDG on Campus AJCE is a student-run developer community at Amal Jyothi College of Engineering: study jams, workshops, and hackathons on Google technologies, open to every department."
          >
            <Badge variant="tag-blue">Gemini &amp; AI</Badge>
            <Badge variant="tag-red">Cloud &amp; Firebase</Badge>
            <Badge variant="tag-yellow">Android &amp; Web</Badge>
            <Badge variant="tag-green">Open Source</Badge>
          </PageHero>
        </VisibleSection>
        <VisibleSection page="about" id="intro">
          <AboutIntro />
        </VisibleSection>
        <VisibleSection page="about" id="values">
          <AboutValues />
        </VisibleSection>
        <AboutHowItWorks />
        <VisibleSection page="about" id="join">
          <HomeJoin />
        </VisibleSection>
      </div>
    </PageVisibilityGuard>
  );
}
