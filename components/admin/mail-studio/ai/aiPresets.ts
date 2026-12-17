import { GDG_COLORS } from "@/lib/gemini";

/** Merge tags Gemini is told it may use. */
export const AI_MERGE_TAGS: ReadonlyArray<{ tag: string; label: string }> = [
  { tag: "{{name}}", label: "Name" },
  { tag: "{{team}}", label: "Team" },
  { tag: "{{email}}", label: "Email" },
  { tag: "{{date}}", label: "Date" },
  { tag: "{{time}}", label: "Time" },
  { tag: "{{meet_link}}", label: "Meet link" },
  { tag: "{{whatsapp_link}}", label: "WhatsApp link" },
];

export const NEGATIVE_PRESETS: ReadonlyArray<string> = [
  "No Corporate Jargon",
  "No Complex Tables",
  "No Aggressive Urgency",
  "Under 150 Words",
  "No Generic Greetings",
  "Mobile Single Column",
];

export const TONE_PRESETS: ReadonlyArray<{ id: string; label: string; value: string }> = [
  { id: "energetic", label: "⚡ Energetic", value: "GDG Community Energetic (Friendly, Tech-forward, Welcoming)" },
  { id: "academic", label: "🎓 Formal", value: "Formal, Academic & Respectful (Faculty, Dean & College Administration)" },
  { id: "reminder", label: "⏰ Urgent", value: "Urgent, Action-Oriented & Deadline Approaching" },
  { id: "shortlist", label: "🎉 Celebratory", value: "Warm, Celebratory & Congratulations (Selected Candidates)" },
  { id: "encouragement", label: "🤝 Encouraging", value: "Warm, Empathetic, Encouraging & Celebratory" },
];

export const ACCENT_SWATCHES: ReadonlyArray<{ hex: string; label: string }> = [
  { hex: GDG_COLORS.blue, label: "Google Blue" },
  { hex: GDG_COLORS.red, label: "Google Red" },
  { hex: GDG_COLORS.yellow, label: "Google Yellow" },
  { hex: GDG_COLORS.green, label: "Google Green" },
  { hex: "#0284C7", label: "Sky" },
  { hex: "#8B5CF6", label: "Violet" },
  { hex: GDG_COLORS.dark, label: "Ink" },
];

/**
 * Neutral stand-ins used only by the "preview with placeholder values" toggle.
 * They describe the field, they are not made-up people, dates or links.
 */
export const SAMPLE_STUDENT_DATA: Record<string, string> = {
  "{{name}}": "Recipient name",
  "{{team}}": "Team name",
  "{{category}}": "Category",
  "{{email}}": "recipient email",
  "{{date}}": "Event date",
  "{{time}}": "Event time",
  "{{meet_link}}": "#meet-link",
  "{{whatsapp_link}}": "#whatsapp-link",
};

export interface EventDetails {
  eventName: string;
  date: string;
  time: string;
  venue: string;
  rsvpLink: string;
  meetLink: string;
  whatsappLink: string;
  speaker: string;
  perks: string;
  targetAudience: string;
}

/** Blank on purpose: details come from the user or from a real event in Firestore. */
export const DEFAULT_DETAILS: EventDetails = {
  eventName: "",
  date: "",
  time: "",
  venue: "",
  rsvpLink: "",
  meetLink: "",
  whatsappLink: "",
  speaker: "",
  perks: "",
  targetAudience: "",
};

export const DETAIL_FIELDS: ReadonlyArray<{ key: keyof EventDetails; label: string; mono?: boolean }> = [
  { key: "eventName", label: "Event name" },
  { key: "date", label: "Date" },
  { key: "time", label: "Time" },
  { key: "venue", label: "Venue" },
  { key: "rsvpLink", label: "RSVP / main link", mono: true },
  { key: "meetLink", label: "Google Meet link", mono: true },
  { key: "whatsappLink", label: "WhatsApp link", mono: true },
  { key: "speaker", label: "Speakers / hosts" },
  { key: "perks", label: "Perks" },
  { key: "targetAudience", label: "Audience" },
];

export interface AiPreset {
  id: string;
  emoji: string;
  label: string;
  category: string;
  color: string;
  tone: string;
  /** A generic starting prompt — it never contains invented facts. */
  prompt: string;
  /** Only merge tags (filled per recipient at send time), never made-up values. */
  details: Partial<EventDetails>;
}

export const AI_PRESETS: ReadonlyArray<AiPreset> = [
  {
    id: "event",
    emoji: "🚀",
    label: "Event announcement",
    category: "Event Announcement",
    color: GDG_COLORS.blue,
    tone: TONE_PRESETS[0].value,
    prompt: "Announce an upcoming chapter event. Cover what it is, who it's for, when and where it happens, and how to register.",
    details: {},
  },
  {
    id: "workshop",
    emoji: "📱",
    label: "Hands-on workshop",
    category: "Hands-on Workshop",
    color: "#0284C7",
    tone: TONE_PRESETS[0].value,
    prompt: "Invite students to a hands-on workshop. Explain what they will build, what to bring, and how to reserve a seat.",
    details: {},
  },
  {
    id: "hackathon",
    emoji: "✨",
    label: "Hackathon launch",
    category: "Hackathon & Contest",
    color: "#8B5CF6",
    tone: TONE_PRESETS[0].value,
    prompt: "Open registrations for a hackathon. Explain the format, team size, timeline, prizes and how teams register.",
    details: {},
  },
  {
    id: "shortlist",
    emoji: "🎉",
    label: "Core team shortlist",
    category: "Core Team Selection",
    color: GDG_COLORS.green,
    tone: TONE_PRESETS[3].value,
    prompt: "Congratulate the applicant on being shortlisted for the core team and share their interview slot and Google Meet link.",
    details: { date: "{{date}}", time: "{{time}}", venue: "Google Meet", rsvpLink: "{{meet_link}}" },
  },
  {
    id: "appreciation",
    emoji: "💌",
    label: "Not selected, warmly",
    category: "Application Outcome",
    color: GDG_COLORS.red,
    tone: TONE_PRESETS[4].value,
    prompt: "Thank the applicant warmly for applying. Explain they were not selected this round and invite them to stay involved with the community.",
    details: { rsvpLink: "{{whatsapp_link}}" },
  },
  {
    id: "reminder",
    emoji: "⏰",
    label: "Session reminder",
    category: "Event Reminder",
    color: GDG_COLORS.yellow,
    tone: TONE_PRESETS[2].value,
    prompt: "Send a friendly reminder for an upcoming session: confirm the seat, list what to bring, and repeat the time and venue.",
    details: {},
  },
];
