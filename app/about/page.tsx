import type { Metadata } from "next";
import PageHero, { DEFAULT_HERO_PHOTOS } from "@/components/site/PageHero";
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
    <div className="bg-white">
      <PageHero
        kicker="About the chapter"
        title={"Students who\nbuild together."}
        tone="yellow"
        description="GDG on Campus AJCE is a student-run developer community at Amal Jyothi College of Engineering: study jams, workshops, and hackathons on Google technologies, open to every department."
        photos={DEFAULT_HERO_PHOTOS}
      />
      <AboutIntro />
      <AboutValues />
      <AboutHowItWorks />
      <HomeJoin />
    </div>
  );
}
