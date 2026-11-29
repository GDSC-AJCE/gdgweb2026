export type GalleryCategory = "All" | "Workshops" | "Hackathons" | "Keynotes" | "Community";

export interface GalleryItem {
  id: string;
  src: string;
  caption: string;
  category: Exclude<GalleryCategory, "All">;
  originalName?: string;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "All",
  "Workshops",
  "Hackathons",
  "Keynotes",
  "Community",
];

export const PREVIOUS_GDSC_GALLERY: GalleryItem[] = [
  {
    id: "gallery-top-01",
    src: "/assets/gallery/gallery-top-01.jpg",
    caption: "Auditorium Keynote & Orientation Session",
    category: "Keynotes",
    originalName: "top (1) (Medium).JPG",
  },
  {
    id: "gallery-side-01",
    src: "/assets/gallery/gallery-side-01.jpg",
    caption: "Interactive Hands-on Tech Workshop",
    category: "Workshops",
    originalName: "side (1) (Medium).jpg",
  },
  {
    id: "gallery-side-02",
    src: "/assets/gallery/gallery-side-02.jpg",
    caption: "Collaborative Coding & Hackathon Sprint",
    category: "Hackathons",
    originalName: "side (2) (Medium).jpg",
  },
  {
    id: "gallery-top-02",
    src: "/assets/gallery/gallery-top-02.jpg",
    caption: "GDSC AJCE Chapter Gathering & Showcase",
    category: "Community",
    originalName: "top (2) (Medium).JPG",
  },
  {
    id: "gallery-top-03",
    src: "/assets/gallery/gallery-top-03.jpg",
    caption: "Tech Talk & Speaker Presentation",
    category: "Keynotes",
    originalName: "top (3) (Medium).JPG",
  },
  {
    id: "gallery-side-03",
    src: "/assets/gallery/gallery-side-03.jpg",
    caption: "Audience & Attendees at Campus Event",
    category: "Community",
    originalName: "side (3) (Medium).JPG",
  },
  {
    id: "gallery-portrait-01",
    src: "/assets/gallery/gallery-portrait-01.jpg",
    caption: "GDSC AJCE Team Portrait Session",
    category: "Community",
    originalName: "portrait (1)(1) (Medium).jpg",
  },
  {
    id: "gallery-portrait-02",
    src: "/assets/gallery/gallery-portrait-02.jpg",
    caption: "Community Member Networking",
    category: "Community",
    originalName: "portrait (2)(1) (Medium).jpg",
  },
];
