"use client";

import { useState } from "react";
import Perch from "@/components/site/guide/Perch";
import { type MascotMood } from "@/components/site/mascot/Mascot";
import ContactForm, { type ContactFormOutcome } from "./ContactForm";

interface Reaction {
  mood: MascotMood;
  say?: string;
  /** Field prompts are for the eye only; the labels already speak. */
  isSayAnnounced?: boolean;
}

const RESTING: Reaction = { mood: "idle" };
const prompt = (say: string, mood: MascotMood = "idle"): Reaction => ({ mood, say, isSayAnnounced: false });

const FIELD_REACTIONS: Record<string, Reaction> = {
  "contact-name": prompt("What should we call you?", "pointRight"),
  "contact-email": prompt("We'll write back here."),
  "contact-subject": prompt("Pick the closest one.", "think"),
  "contact-message": prompt("Tell us everything!"),
};

const OUTCOME_REACTIONS: Record<ContactFormOutcome, Reaction> = {
  missing: { mood: "oops", say: "A field is still empty.", isSayAnnounced: false },
  invalidEmail: { mood: "oops", say: "Double-check that email?", isSayAnnounced: false },
  sent: { mood: "dance", say: "Woohoo, it's on its way!", isSayAnnounced: false },
  savedEmailFailed: { mood: "think", say: "Saved! Email didn't go through though.", isSayAnnounced: false },
  failed: { mood: "oops", say: "That didn't send. Try email instead?", isSayAnnounced: false },
};

/** Contact form with the mascot reading along: it reacts to the focused field and to the result. */
export default function ContactMessage() {
  const [reaction, setReaction] = useState<Reaction>(RESTING);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div className="flex flex-col">
        <p className="site-kicker mb-3 text-site-muted">Write to us</p>
        <h2 id="message-heading" className="site-title text-[32px] leading-[1.05] sm:text-[48px]">
          Send a message.
        </h2>
        <p className="mt-4 max-w-[420px] text-[16px] leading-7 text-site-body">
          Pick a subject and tell us what you have in mind. Every message is read by the organising team.
        </p>
        <Perch
          mood={reaction.mood}
          say={reaction.say}
          greeting="I'll carry it over myself."
          className="mx-auto mt-10 w-[250px] sm:w-[300px] lg:mt-auto lg:w-[340px]"
        />
      </div>
      <div
        className="rounded-site-card bg-site-wash p-6 sm:p-10"
        onFocus={(e) => setReaction((current) => FIELD_REACTIONS[e.target.id] ?? current)}
      >
        <ContactForm onOutcome={(outcome) => setReaction(OUTCOME_REACTIONS[outcome])} />
      </div>
    </div>
  );
}
