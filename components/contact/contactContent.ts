import type { IconType } from "react-icons";
import { FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa6";
import type { FaqEntry } from "@/components/about/FaqList";

export const CHAPTER_EMAIL = "dsc@amaljyothi.ac.in";

export const CAMPUS_ADDRESS = {
  name: "Amal Jyothi College of Engineering",
  locality: "Koovappally, Kanjirappally",
  region: "Kottayam, Kerala 686518",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Amal+Jyothi+College+of+Engineering+Kanjirappally",
};

export interface SocialLink {
  href: string;
  label: string;
  handle: string;
  Icon: IconType;
  hover: string;
}

/** Mirrors the links used in the site footer. */
export const SOCIAL_LINKS: SocialLink[] = [
  { href: "https://instagram.com/gdgajce", label: "Instagram", handle: "@gdgajce", Icon: FaInstagram, hover: "hover:bg-tag-red" },
  { href: "https://linkedin.com/company/gdgajce", label: "LinkedIn", handle: "GDG AJCE", Icon: FaLinkedinIn, hover: "hover:bg-tag-blue" },
  { href: "https://github.com/gdgajce", label: "GitHub", handle: "gdgajce", Icon: FaGithub, hover: "hover:bg-tag-lilac" },
  { href: "https://chat.whatsapp.com/I283WPrqz0yGAfmqL1Bb8o", label: "WhatsApp", handle: "Community", Icon: FaWhatsapp, hover: "hover:bg-tag-green" },
];

export const CONTACT_FAQ: FaqEntry[] = [
  {
    id: "response-time",
    question: "How soon will someone reply?",
    answer:
      "The organising team reads every message. Most inquiries get a reply within a few working days; during exams or large events it can take a little longer.",
  },
  {
    id: "speak",
    question: "Can I speak at or host a session with the chapter?",
    answer:
      "Yes. Choose \"Speaker Invitation\" or \"Mentorship & Codelabs\" in the form and tell us the topic, format and preferred dates. We plan sessions a few weeks ahead.",
  },
  {
    id: "event-help",
    question: "I registered for an event and need help.",
    answer:
      "Check your dashboard for registration status and tickets first. If something still looks wrong, pick \"Event Inquiry\" and include the event name and the email you registered with.",
  },
  {
    id: "join",
    question: "How do I become a member?",
    answer:
      "Sign in with your Google account on this site and register for any upcoming event. Membership is free and open to every department at AJCE.",
  },
];
