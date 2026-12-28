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
    description: "Main landing page.",
    sections: [
      { id: "hero", label: "Hero", description: "Sky, headline and the mascot behind the clouds." },
      { id: "playground", label: "Block Playground", description: "Colour tiles to sweep across, shuffle and draw with." },
      { id: "manifesto", label: "Statement", description: "The big sentence that fills in on scroll." },
      { id: "scrollPath", label: "Skate Track", description: "The mascot skating along the four colours." },
      { id: "events", label: "Events", description: "Featured event and the next ones." },
      { id: "tracks", label: "Your Journey", description: "Learn, Build, Share and Lead cards." },
      { id: "community", label: "Numbers & Execom", description: "Chapter numbers and the team preview." },
      { id: "gallery", label: "Gallery Preview", description: "Latest chapter photos." },
      { id: "contact", label: "Join", description: "The invitation at the end of the page." },
    ],
  },
  {
    id: "programs",
    label: "Events & Programs",
    route: "/programs",
    description: "Master directory of active and archived chapter events.",
    sections: [
      { id: "header", label: "Page Header & Tabs", description: "Title, intro copy, and the All / Live / Past tabs." },
      { id: "activeEvents", label: "Live & Upcoming Events", description: "Events that are open or coming up." },
      { id: "archivedEvents", label: "Past Events", description: "Concluded events." },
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
      { id: "header", label: "Page Header & Tabs", description: "Archive title and tabs." },
      { id: "certificateBanner", label: "Certificate Link", description: "Button in the header that leads to past certificates." },
      { id: "eventsGrid", label: "Past Events Grid", description: "Grid of concluded events." },
    ],
  },
  {
    id: "team",
    label: "Team",
    route: "/team",
    description: "Core team, coordinators and past cohorts.",
    sections: [
      { id: "header", label: "Page Header", description: "Title and quick links." },
      { id: "members", label: "Current Team", description: "Leads, core team, coordinators and roles." },
      { id: "archive", label: "Past Cohorts", description: "Teams of earlier years." },
      { id: "join", label: "Join", description: "The invitation at the end of the page." },
    ],
  },
  {
    id: "about",
    label: "About Chapter",
    route: "/about",
    description: "What the chapter is, how it works, and FAQ.",
    sections: [
      { id: "hero", label: "Page Header", description: "Title and chapter introduction." },
      { id: "intro", label: "The Chapter", description: "What the chapter is, why it exists, and official channels." },
      { id: "values", label: "Values", description: "What the chapter stands for." },
      { id: "howItWorks", label: "How It Works", description: "How the chapter is run, step by step." },
      { id: "faq", label: "Frequently Asked Questions", description: "Questions and answers for new members." },
      { id: "join", label: "Join", description: "The invitation at the end of the page." },
    ],
  },
  {
    id: "gallery",
    label: "Gallery",
    route: "/gallery",
    description: "Visual archive of chapter photos and memories.",
    sections: [
      { id: "header", label: "Page Header", description: "Gallery title and subtitle." },
      { id: "featured", label: "Featured Moment", description: "One large photo from the latest event." },
      { id: "masonryGrid", label: "Photo Archive", description: "All photos with album filters, and the collections." },
      { id: "submit", label: "Submit Media", description: "Call for photos from members." },
    ],
  },
  {
    id: "leaderboard",
    label: "Leaderboard",
    route: "/leaderboard",
    description: "Season standings, podium, and contribution guide.",
    sections: [
      { id: "header", label: "Page Header & Mascot", description: "Leaderboard title and mascot." },
      { id: "statsOverview", label: "Season & Numbers", description: "Season picker and three summary numbers." },
      { id: "podium", label: "Podium", description: "The top three of the season." },
      { id: "pointsGuide", label: "Contribution Categories", description: "Ways members contribute to the chapter." },
      { id: "standingsTable", label: "Rankings", description: "Searchable standings." },
    ],
  },
  {
    id: "contact",
    label: "Contact Desk",
    route: "/contact",
    description: "Direct inquiry form and chapter social channels.",
    sections: [
      { id: "header", label: "Page Header", description: "Title and quick actions." },
      { id: "infoColumn", label: "Channels & Organisers", description: "Email, social links, location and organisers." },
      { id: "contactForm", label: "Message Form", description: "The form that sends a message to the chapter." },
      { id: "extras", label: "More Ways In", description: "Extra links at the end of the page." },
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
    if (typeof legacyHomepage.showGallery === "boolean") home.sections.gallery = legacyHomepage.showGallery;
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

/** The page that a public path belongs to: the most specific match, so /programs/past is not /programs. */
export function findPageId(path: string): string | undefined {
  const matches = SITE_PAGES_SCHEMA.filter(({ route }) => path === route || (route !== "/" && path.startsWith(`${route}/`)));
  return matches.sort((a, b) => b.route.length - a.route.length)[0]?.id;
}
