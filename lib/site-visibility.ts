export interface SiteSectionSchema {
  id: string;
  label: string;
  description: string;
}

export interface SitePageSchema {
  id: string;
  label: string;
  route: string;
  description: string;
  sections: SiteSectionSchema[];
}

export interface PageVisibilityConfig {
  enabled: boolean;
  sections: Record<string, boolean>;
}

export type SiteVisibilityConfig = Record<string, PageVisibilityConfig>;

export const SITE_PAGES_SCHEMA: SitePageSchema[] = [
  {
    id: "home",
    label: "Home Page",
    route: "/",
    description: "Main landing page with hero, live events, tracks, community, and contact.",
    sections: [
      { id: "scrollPath", label: "Scroll-Drawn Color Path", description: "Animated scroll-driven line behind homepage sections." },
      { id: "hero", label: "Hero Section", description: "Main hero banner, mascot, and primary CTAs." },
      { id: "events", label: "Ongoing Events Section", description: "Showcase for active and upcoming events." },
      { id: "tracks", label: "Innovation Pathways (Tracks)", description: "Bento grid of technology tracks and chapter highlights." },
      { id: "community", label: "Community & Leaderboard", description: "Chapter arena leaderboard preview and credential verification." },
      { id: "contact", label: "Contact Section", description: "Wavy marquee, contact form, and dispatch desk." },
    ],
  },
  {
    id: "programs",
    label: "Events & Programs",
    route: "/programs",
    description: "Master directory of active and archived chapter events.",
    sections: [
      { id: "header", label: "Page Header & Subnavigation", description: "Title, intro copy, and All / Ongoing / Past tabs." },
      { id: "activeEvents", label: "Active & Open Registrations", description: "Grid of currently open or ongoing events." },
      { id: "archivedEvents", label: "Archived & Concluded Events", description: "Grid of past events below the divider." },
    ],
  },
  {
    id: "programsOngoing",
    label: "Ongoing Events",
    route: "/programs/ongoing",
    description: "Dedicated view for live hackathons and active workshops.",
    sections: [
      { id: "header", label: "Page Header & Tabs", description: "Live header banner and subnavigation tabs." },
      { id: "eventsGrid", label: "Live Events Grid", description: "Active event cards and registration links." },
    ],
  },
  {
    id: "programsPast",
    label: "Past Events",
    route: "/programs/past",
    description: "Concluded event archives and certificate claim reminders.",
    sections: [
      { id: "header", label: "Page Header & Tabs", description: "Archive header and subnavigation tabs." },
      { id: "certificateBanner", label: "Certificate Claim Banner", description: "Reminder banner for claiming past event certificates." },
      { id: "eventsGrid", label: "Conducted Events Grid", description: "Grid of past events and recap cards." },
    ],
  },
  {
    id: "about",
    label: "About Chapter",
    route: "/about",
    description: "Chapter mission, core pillars, executive committee, and FAQ.",
    sections: [
      { id: "hero", label: "Hero & Community Banner", description: "Chapter introduction and WhatsApp community banner." },
      { id: "pillars", label: "Core Pillars", description: "Three core pillars of GDG on Campus AJCE." },
      { id: "execom", label: "Executive Committee & Leads", description: "Year selector and team member showcase grid." },
      { id: "faq", label: "Frequently Asked Questions", description: "Expandable FAQ accordion." },
      { id: "contactBox", label: "Chapter Info & Contact Box", description: "Bottom chapter details and quick contact links." },
    ],
  },
  {
    id: "gallery",
    label: "Gallery",
    route: "/gallery",
    description: "Visual archive of chapter photos and memories.",
    sections: [
      { id: "header", label: "Page Header", description: "Gallery title and subtitle." },
      { id: "masonryGrid", label: "Photo Masonry Grid", description: "Chapter photos grid and lightbox viewer." },
    ],
  },
  {
    id: "leaderboard",
    label: "Leaderboard",
    route: "/leaderboard",
    description: "Developer arena standings, season stats, and interactive simulator.",
    sections: [
      { id: "header", label: "Page Header & Mascot", description: "Leaderboard title, floating shapes, and mascot." },
      { id: "statsOverview", label: "Season Overview Stats", description: "Four summary stat cards for the current season." },
      { id: "standingsTable", label: "Interactive Leaderboard Table", description: "Searchable standings table and score simulator." },
    ],
  },
  {
    id: "contact",
    label: "Contact Desk",
    route: "/contact",
    description: "Direct inquiry form and chapter social channels.",
    sections: [
      { id: "infoColumn", label: "Chapter Info & Social Links", description: "Direct email, location, and community channel links." },
      { id: "contactForm", label: "Direct Message Form", description: "Interactive inquiry submission form." },
    ],
  },
  {
    id: "execom",
    label: "Execom Application",
    route: "/execom",
    description: "Executive committee recruitment portal and application form.",
    sections: [
      { id: "applicationPortal", label: "Application Portal", description: "Full recruitment form and submission flow." },
    ],
  },
  {
    id: "designSystem",
    label: "Design System",
    route: "/design-system",
    description: "Internal design tokens and UI component showcase.",
    sections: [
      { id: "showcase", label: "Component & Token Showcase", description: "Full design system preview page." },
    ],
  },
];

export function createDefaultSiteVisibility(): SiteVisibilityConfig {
  const result: SiteVisibilityConfig = {};
  for (const page of SITE_PAGES_SCHEMA) {
    const sections: Record<string, boolean> = {};
    for (const section of page.sections) {
      sections[section.id] = true;
    }
    result[page.id] = {
      enabled: true,
      sections,
    };
  }
  return result;
}

export function mergeSiteVisibility(
  rawSiteVisibility?: Record<string, any> | null,
  legacyHomepage?: Record<string, any> | null
): SiteVisibilityConfig {
  const merged = createDefaultSiteVisibility();

  if (legacyHomepage && typeof legacyHomepage === "object") {
    const home = merged.home;
    if (typeof legacyHomepage.showHero === "boolean") home.sections.hero = legacyHomepage.showHero;
    if (typeof legacyHomepage.showEvents === "boolean") home.sections.events = legacyHomepage.showEvents;
    if (typeof legacyHomepage.showTracks === "boolean") home.sections.tracks = legacyHomepage.showTracks;
    if (typeof legacyHomepage.showCommunity === "boolean") home.sections.community = legacyHomepage.showCommunity;
    if (typeof legacyHomepage.showContact === "boolean") home.sections.contact = legacyHomepage.showContact;
  }

  if (rawSiteVisibility && typeof rawSiteVisibility === "object") {
    for (const page of SITE_PAGES_SCHEMA) {
      const incomingPage = rawSiteVisibility[page.id];
      if (incomingPage && typeof incomingPage === "object") {
        if (typeof incomingPage.enabled === "boolean") {
          merged[page.id].enabled = incomingPage.enabled;
        }
        if (incomingPage.sections && typeof incomingPage.sections === "object") {
          for (const section of page.sections) {
            if (typeof incomingPage.sections[section.id] === "boolean") {
              merged[page.id].sections[section.id] = incomingPage.sections[section.id];
            }
          }
        }
      }
    }
  }

  return merged;
}
