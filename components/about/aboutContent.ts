/** Static copy for the About page. */

export const OFFICIAL_CHAPTER_URL =
  "https://gdg.community.dev/gdg-on-campus-amal-jyothi-college-of-engineering-kanjirappally-india/";
export const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/I283WPrqz0yGAfmqL1Bb8o";

export type GoogleTone = "blue" | "red" | "yellow" | "green";

export const TONE_DOT: Record<GoogleTone, string> = {
  blue: "bg-g-blue",
  red: "bg-g-red",
  yellow: "bg-g-yellow",
  green: "bg-g-green",
};

export const TONE_TAG: Record<GoogleTone, "tag-blue" | "tag-red" | "tag-yellow" | "tag-green"> = {
  blue: "tag-blue",
  red: "tag-red",
  yellow: "tag-yellow",
  green: "tag-green",
};

export interface ValueItem {
  code: string;
  title: string;
  tone: GoogleTone;
  description: string;
}

export const MISSION_VALUES: ValueItem[] = [
  {
    code: "01",
    title: "Connect",
    tone: "blue",
    description:
      "Meet student developers across Amal Jyothi who are passionate about engineering, design, and Google technologies, regardless of department or year.",
  },
  {
    code: "02",
    title: "Learn",
    tone: "green",
    description:
      "Go beyond lecture slides through hands-on workshops, study jams, code labs, and live architecture walkthroughs led by peers and industry mentors.",
  },
  {
    code: "03",
    title: "Grow",
    tone: "red",
    description:
      "Ship software for campus and regional communities, compete in Google Solution Challenges, and give back by mentoring the next cohort of builders.",
  },
];

export interface BenefitItem {
  tag: string;
  title: string;
  tone: GoogleTone;
  description: string;
}

export const MEMBER_BENEFITS: BenefitItem[] = [
  {
    tag: "Hands-on",
    title: "Workshops",
    tone: "blue",
    description:
      "Technical sessions covering Gemini AI, Next.js, Firebase, Google Cloud, Flutter, and Kotlin, focused on shipping working code.",
  },
  {
    tag: "Teams",
    title: "Project collaboration",
    tone: "green",
    description:
      "Form cross-disciplinary squads with fellow engineers and designers to build open-source campus tools and hackathon prototypes.",
  },
  {
    tag: "Guidance",
    title: "Mentorship",
    tone: "yellow",
    description:
      "Direct guidance from track leads, senior student organisers, and GDG alumni on architecture, code reviews, and career readiness.",
  },
  {
    tag: "Network",
    title: "Community exposure",
    tone: "red",
    description:
      "Plug into the global Google Developer Groups ecosystem: DevFest speakers, Google Developer Experts, and regional chapters.",
  },
];

export interface WorkflowStep {
  n: string;
  label: string;
  title: string;
  tone: GoogleTone;
  description: string;
}

export const CHAPTER_WORKFLOW: WorkflowStep[] = [
  {
    n: "01",
    label: "Cadence",
    title: "Weekly study jams & labs",
    tone: "blue",
    description:
      "Focused peer-led sessions where members follow structured Google Cloud, AI/ML, Web, and Android codelabs together.",
  },
  {
    n: "02",
    label: "Tracks",
    title: "Specialised domain squads",
    tone: "green",
    description:
      "Dedicated AI/ML, Web, Cloud, Android, and Design tracks guided by Executive Committee leads and core builders.",
  },
  {
    n: "03",
    label: "Execution",
    title: "Build sprints & demo days",
    tone: "red",
    description:
      "Hackathons, Solution Challenge sprints, and public showcases where student teams present working products to the campus.",
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const ABOUT_FAQ: FaqItem[] = [
  {
    id: "what-is-gdg",
    question: "What is GDSC / GDG on Campus?",
    answer:
      "Google Developer Student Clubs (now Google Developer Groups on Campus) are university-based community groups for students interested in Google developer technologies. Students from all undergraduate or postgraduate programs with an interest in growing as a developer can join.",
  },
  {
    id: "benefits",
    question: "What are the benefits of joining?",
    answer:
      "Members gain hands-on technical experience through workshops and study jams, collaborate on real software projects, receive mentorship from senior leads, and connect with a global network of student leaders and industry experts.",
  },
  {
    id: "non-cs",
    question: "Is it only for students in Computer Science?",
    answer:
      "No. Students from all departments and academic backgrounds at Amal Jyothi who are interested in engineering, design, product thinking, or community building are welcome.",
  },
  {
    id: "how-to-join",
    question: "How do I join GDG AJCE and is it free?",
    answer:
      "Join through our official chapter page, register for any upcoming workshop on the Programs page, or join our campus WhatsApp community. Membership and events are 100% free.",
  },
];
