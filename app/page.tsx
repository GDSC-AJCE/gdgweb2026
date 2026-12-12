"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import HomeHero from "@/components/home/site/HomeHero";
import HomePlayground from "@/components/home/site/HomePlayground";
import HomeRide from "@/components/home/site/HomeRide";
import HomeManifesto from "@/components/home/site/HomeManifesto";
import HomeEvents from "@/components/home/site/HomeEvents";
import HomePath from "@/components/home/site/HomePath";
import HomeStats from "@/components/home/site/HomeStats";
import HomeTeam from "@/components/home/site/HomeTeam";
import HomeGallery from "@/components/home/site/HomeGallery";
import HomeJoin from "@/components/home/site/HomeJoin";

interface HomeConfig {
  showHero: boolean;
  showEvents: boolean;
  showTracks: boolean;
  showCommunity: boolean;
  showGallery: boolean;
  showContact: boolean;
}

const DEFAULT_CONFIG: HomeConfig = {
  showHero: true,
  showEvents: true,
  showTracks: true,
  showCommunity: true,
  showGallery: true,
  showContact: true,
};

export default function Home() {
  // Section visibility is managed from Admin → Website (settings/homepage).
  const [config, setConfig] = useState<HomeConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    getDoc(doc(db, "settings", "homepage"))
      .then((snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setConfig({
          showHero: data.showHero ?? true,
          showEvents: data.showEvents ?? true,
          showTracks: data.showTracks ?? true,
          showCommunity: data.showCommunity ?? true,
          showGallery: data.showGallery ?? true,
          showContact: data.showContact ?? true,
        });
      })
      .catch((e) => console.error("Error fetching homepage config:", e));
  }, []);

  return (
    <div className="bg-white">
      {config.showHero && (
        <>
          <HomeHero />
          <HomePlayground />
          <HomeManifesto />
          <HomeRide />
        </>
      )}

      {config.showEvents && <HomeEvents />}
      {config.showTracks && <HomePath />}
      {config.showCommunity && (
        <>
          <HomeStats />
          <HomeTeam />
        </>
      )}
      {config.showGallery && <HomeGallery />}
      {config.showContact && <HomeJoin />}
    </div>
  );
}
