import type { ComponentType } from "react";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import HomeEvents from "@/components/home/site/HomeEvents";
import HomeGallery from "@/components/home/site/HomeGallery";
import HomeHero from "@/components/home/site/HomeHero";
import HomeJoin from "@/components/home/site/HomeJoin";
import HomeManifesto from "@/components/home/site/HomeManifesto";
import HomePath from "@/components/home/site/HomePath";
import HomePlayground from "@/components/home/site/HomePlayground";
import HomeRide from "@/components/home/site/HomeRide";
import HomeStats from "@/components/home/site/HomeStats";
import HomeTeam from "@/components/home/site/HomeTeam";
import VisibleSection from "@/components/site/VisibleSection";

/** Ids from lib/site-visibility.ts, switched on and off in Admin, Website & pages. */
const SECTIONS: { id: string; parts: ComponentType[] }[] = [
  { id: "hero", parts: [HomeHero] },
  { id: "playground", parts: [HomePlayground] },
  { id: "manifesto", parts: [HomeManifesto] },
  { id: "scrollPath", parts: [HomeRide] },
  { id: "events", parts: [HomeEvents] },
  { id: "tracks", parts: [HomePath] },
  { id: "community", parts: [HomeStats, HomeTeam] },
  { id: "gallery", parts: [HomeGallery] },
  { id: "contact", parts: [HomeJoin] },
];

export default function Home() {
  return (
    <PageVisibilityGuard pageId="home">
      <div className="bg-white">
        {SECTIONS.map(({ id, parts }) => (
          <VisibleSection key={id} page="home" id={id}>
            {parts.map((Part, i) => (
              <Part key={i} />
            ))}
          </VisibleSection>
        ))}
      </div>
    </PageVisibilityGuard>
  );
}
