import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos from GDG AJCE workshops, study jams, hackathons and community meetups.",
};

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return children;
}
