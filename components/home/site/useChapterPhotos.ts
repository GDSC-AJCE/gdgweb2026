"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DEFAULT_HERO_PHOTOS, type HeroPhoto } from "@/components/site/PageHero";

const PHOTO_COUNT = 8;
const MIN_LIVE_PHOTOS = 5;

const CURATED: HeroPhoto[] = [
  ...DEFAULT_HERO_PHOTOS,
  { src: "/assets/gallery/gallery-top-03.jpg", alt: "Git workshop" },
];

/** Latest gallery photos, or the curated set when the gallery is empty or unreachable. */
export function useChapterPhotos(): HeroPhoto[] {
  const [photos, setPhotos] = useState<HeroPhoto[]>(CURATED);

  useEffect(() => {
    let cancelled = false;
    getDocs(query(collection(db, "gallery"), orderBy("createdAt", "desc"), limit(PHOTO_COUNT)))
      .then((snap) => {
        const live = snap.docs
          .map((d) => {
            const data = d.data();
            return { src: String(data.url || data.src || ""), alt: String(data.caption || "GDG AJCE event moment") };
          })
          .filter((p) => p.src);
        if (!cancelled && live.length >= MIN_LIVE_PHOTOS) setPhotos(live);
      })
      .catch((err) => console.warn("Using curated gallery photos:", err));
    return () => {
      cancelled = true;
    };
  }, []);

  return photos;
}
