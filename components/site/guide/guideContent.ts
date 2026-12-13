import type { MascotMood } from "@/components/site/mascot/Mascot";

export interface GuideStop {
  href: string;
  label: string;
  /** What the mascot is doing at the top of this page. */
  mood: MascotMood;
  greeting?: string;
  /** Replies when it is clicked. */
  lines: string[];
  /** Said on the page before, to invite people over. */
  invite: string;
  /** Colours of the strip that leads here. */
  strip: string;
  /** What it says while a section with this id is on screen. */
  sections: Record<string, string>;
}

/** The tour, in walking order. The last stop leads back to the first. */
export const GUIDE_STOPS: GuideStop[] = [
  {
    href: "/",
    label: "Home",
    mood: "sketch",
    lines: ["Nice frame!", "I could do this all day.", "Drag a bigger one."],
    invite: "Full circle! Back to the start?",
    strip: "bg-g-blue",
    sections: {
      blocks: "Go on, sweep across the tiles.",
      events: "These are open right now. Pick one!",
      path: "Everybody starts at Learn. Even me.",
      team: "These are the people behind it all.",
      gallery: "Say cheese! I took some of these.",
    },
  },
  {
    href: "/about",
    label: "About",
    mood: "map",
    greeting: "You are here!",
    lines: ["Left at the canteen, up the stairs...", "Every department is on this map.", "I never get lost. Almost never."],
    invite: "First, let me tell you who we are.",
    strip: "bg-g-yellow",
    sections: {
      intro: "The short version: students teaching students.",
      why: "This is why people stick around.",
      values: "Three ideas. I helped pick the colours.",
      benefits: "All of this is free, by the way.",
      how: "Three steps and you're in.",
      faq: "Still wondering? It's probably in here.",
    },
  },
  {
    href: "/programs",
    label: "Events",
    mood: "mic",
    greeting: "Is this thing on?",
    lines: ["One, two, one, two.", "Front row seats are the best.", "Any questions? There's always one."],
    invite: "Now see what we get up to.",
    strip: "bg-g-red",
    sections: {
      upcoming: "Seats go fast. Grab one early.",
      past: "Been to one of these? Your certificate is waiting.",
    },
  },
  {
    href: "/team",
    label: "Team",
    mood: "flag",
    greeting: "Go team!",
    lines: ["I know all of their names.", "They let me hold the flag!", "You could be on this page."],
    invite: "Come and meet the people who run it.",
    strip: "bg-g-green",
    sections: {
      coordinators: "These folks keep us on track.",
      "core-team": "Tap a face to get to know them.",
      roles: "See a job you'd like?",
      archive: "Legends. Every one of them.",
    },
  },
  {
    href: "/gallery",
    label: "Gallery",
    mood: "camera",
    greeting: "Say cheese!",
    lines: ["Got it. You blinked.", "One more for the wall!", "My good side? All four."],
    invite: "Want to see the photos?",
    strip: "bg-g-blue",
    sections: {
      featured: "My favourite so far.",
      archive: "Every shot we've kept. Dig in!",
      "submit-media": "Got a better one? Send it to me.",
    },
  },
  {
    href: "/leaderboard",
    label: "Leaderboard",
    mood: "trophy",
    lines: ["Go, go, go!", "It's heavier than it looks.", "Every badge counts."],
    invite: "Let's see who's winning.",
    strip: "bg-g-yellow",
    sections: {
      season: "A fresh season. Anyone can win.",
      podium: "The view must be great up there.",
      rankings: "Find your name!",
      "how-points-work": "Here's how to climb.",
    },
  },
  {
    href: "/contact",
    label: "Contact",
    mood: "mail",
    greeting: "Airmail!",
    lines: ["It always comes back.", "Write something on the wing.", "We read every one."],
    invite: "Questions? Let's send a note.",
    strip: "bg-g-red",
    sections: {
      channels: "Pick whichever you like best.",
      organizers: "Real people. They do reply.",
      message: "Write to us here. I'll deliver it.",
    },
  },
];

/** Pages that are not on the tour themselves, with the stop they belong to. */
const EXTRA_STOPS: GuideStop[] = [
  {
    ...GUIDE_STOPS[3],
    href: "/execom",
    mood: "sketch",
    greeting: "Pencils ready?",
    lines: ["Take your time.", "Be yourself. It works.", "I'm rooting for you!"],
    sections: {},
  },
  {
    ...GUIDE_STOPS[0],
    href: "/profile/certificates",
    label: "Certificates",
    mood: "trophy",
    greeting: "Look at all these!",
    lines: ["You earned every one.", "Frame it. I would.", "Room for one more?"],
    sections: {},
  },
  {
    ...GUIDE_STOPS[0],
    href: "/profile",
    label: "Profile",
    mood: "wave",
    greeting: "Hey, it's you!",
    lines: ["Looking good.", "Fill in the rest and I'll clap.", "Is that your real name? I like it."],
    sections: {},
  },
  {
    ...GUIDE_STOPS[0],
    href: "/verify",
    label: "Verify",
    mood: "search",
    greeting: "Let me check that.",
    lines: ["I never forget a certificate.", "Hold it up to the light.", "Every one has a number."],
    sections: {},
  },
];

/** The guide entry for a path, including pages below a stop such as one event. */
export function findStop(pathname: string): GuideStop | undefined {
  const matches = (stop: GuideStop) => pathname === stop.href || (stop.href !== "/" && pathname.startsWith(`${stop.href}/`));
  return EXTRA_STOPS.find(matches) ?? GUIDE_STOPS.find(matches);
}

/** Where the tour goes after this path, past pages that are switched off. */
export function findNextStop(pathname: string, isOpen: (href: string) => boolean): GuideStop | undefined {
  const stop = findStop(pathname);
  if (!stop) return undefined;
  const index = GUIDE_STOPS.findIndex(({ label }) => label === stop.label);
  const ahead = [...GUIDE_STOPS.slice(index + 1), ...GUIDE_STOPS.slice(0, index + 1)];
  return ahead.find(({ href, label }) => label !== stop.label && isOpen(href));
}
