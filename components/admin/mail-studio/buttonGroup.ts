/**
 * Button group builder model.
 *
 * A group is converted into NATIVE Unlayer blocks: side-by-side buttons become
 * a multi-column row with one button per column (columns stack on mobile),
 * stacked buttons become one column of buttons. Every button stays draggable
 * and editable in Unlayer's own property panel afterwards.
 */
import type { UnlayerContent } from "./htmlBlocks";

export type GroupVariant = "filled" | "outline" | "soft";
export type GroupShape = "pill" | "rounded" | "square";
export type GroupSize = "small" | "medium" | "large";
export type GroupLayout = "inline" | "stacked";
export type GroupAlign = "left" | "center" | "right";

export interface GroupButton {
  text: string;
  url: string;
  color: string;
  textColor: string;
  icon: string; // key of BUTTON_ICONS
  /** Overrides the group style for this button. */
  variant?: GroupVariant;
}

export interface ButtonGroupConfig {
  buttons: GroupButton[];
  layout: GroupLayout;
  variant: GroupVariant;
  shape: GroupShape;
  size: GroupSize;
  align: GroupAlign;
  iconPosition: "before" | "after";
  fullWidth: boolean;
}

export const BUTTON_ICONS: ReadonlyArray<{ id: string; glyph: string; label: string }> = [
  { id: "none", glyph: "", label: "No icon" },
  { id: "chat", glyph: "💬", label: "Chat / WhatsApp" },
  { id: "video", glyph: "🎥", label: "Video / Meet" },
  { id: "calendar", glyph: "📅", label: "Calendar" },
  { id: "ticket", glyph: "🎟️", label: "Ticket / RSVP" },
  { id: "link", glyph: "🔗", label: "Link" },
  { id: "mail", glyph: "✉️", label: "Mail" },
  { id: "rocket", glyph: "🚀", label: "Rocket" },
  { id: "location", glyph: "📍", label: "Location" },
  { id: "download", glyph: "⬇️", label: "Download" },
  { id: "play", glyph: "▶️", label: "Play" },
  { id: "star", glyph: "⭐", label: "Star" },
  { id: "arrow", glyph: "→", label: "Arrow" },
];

export const BRAND_SWATCHES: ReadonlyArray<{ hex: string; label: string }> = [
  { hex: "#1A73E8", label: "Google Blue" },
  { hex: "#EA4335", label: "Google Red" },
  { hex: "#FBBC04", label: "Google Yellow" },
  { hex: "#34A853", label: "Google Green" },
  { hex: "#25D366", label: "WhatsApp" },
  { hex: "#0F172A", label: "Ink" },
  { hex: "#7C3AED", label: "Violet" },
  { hex: "#F97316", label: "Orange" },
];

export const MAX_GROUP_BUTTONS = 3;

export function newButton(index: number): GroupButton {
  const defaults: GroupButton[] = [
    { text: "Join WhatsApp Group", url: "{{whatsapp_link}}", color: "#25D366", textColor: "#FFFFFF", icon: "chat" },
    { text: "Join Google Meet", url: "{{meet_link}}", color: "#1A73E8", textColor: "#FFFFFF", icon: "video" },
    { text: "Learn more", url: "https://", color: "#0F172A", textColor: "#FFFFFF", icon: "arrow" },
  ];
  return { ...defaults[index % defaults.length] };
}

export const DEFAULT_GROUP: ButtonGroupConfig = {
  buttons: [newButton(0), newButton(1)],
  layout: "inline",
  variant: "filled",
  shape: "pill",
  size: "medium",
  align: "center",
  iconPosition: "before",
  fullWidth: false,
};

export const GROUP_PRESETS: ReadonlyArray<{ id: string; label: string; config: ButtonGroupConfig }> = [
  { id: "community", label: "WhatsApp + Meet", config: DEFAULT_GROUP },
  {
    id: "rsvp",
    label: "Single RSVP",
    config: {
      ...DEFAULT_GROUP,
      buttons: [{ text: "Register now", url: "https://", color: "#1A73E8", textColor: "#FFFFFF", icon: "ticket" }],
      size: "large",
      shape: "rounded",
    },
  },
  {
    id: "duo",
    label: "Primary + outline",
    config: {
      ...DEFAULT_GROUP,
      buttons: [
        { text: "Add to calendar", url: "https://", color: "#1A73E8", textColor: "#FFFFFF", icon: "calendar" },
        { text: "View details", url: "https://", color: "#1A73E8", textColor: "#FFFFFF", icon: "arrow", variant: "outline" },
      ],
      variant: "filled",
      iconPosition: "before",
    },
  },
  {
    id: "stack",
    label: "Stacked soft",
    config: {
      ...DEFAULT_GROUP,
      buttons: [newButton(0), newButton(1), newButton(2)],
      layout: "stacked",
      variant: "soft",
      fullWidth: true,
    },
  },
];

const SIZES: Record<GroupSize, { padding: string; fontSize: string }> = {
  small: { padding: "8px 16px", fontSize: "13px" },
  medium: { padding: "12px 24px", fontSize: "15px" },
  large: { padding: "16px 32px", fontSize: "17px" },
};
const RADII: Record<GroupShape, string> = { pill: "999px", rounded: "10px", square: "2px" };

/** Mix a hex colour with white (amount 0..1 of white). */
export function tint(hex: string, amount: number): string {
  const m = hex.replace("#", "").match(/^([0-9a-f]{6})$/i);
  if (!m) return "#EEF2FF";
  const n = parseInt(m[1], 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount).toString(16).padStart(2, "0");
  return `#${mix((n >> 16) & 255)}${mix((n >> 8) & 255)}${mix(n & 255)}`.toUpperCase();
}

/** Resolved colours for a button under the group's variant. */
export function resolveColors(b: GroupButton, groupVariant: GroupVariant) {
  const variant = b.variant ?? groupVariant;
  if (variant === "outline") return { bg: "#FFFFFF", fg: b.color, border: b.color };
  if (variant === "soft") {
    const soft = tint(b.color, 0.85);
    return { bg: soft, fg: b.color, border: soft };
  }
  return { bg: b.color, fg: b.textColor, border: b.color };
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Visible label HTML including the emoji icon. */
export function labelHtml(b: GroupButton, iconPosition: "before" | "after"): string {
  const glyph = BUTTON_ICONS.find((i) => i.id === b.icon)?.glyph ?? "";
  const text = `<strong>${escapeHtml(b.text || "Button")}</strong>`;
  if (!glyph) return text;
  return iconPosition === "after" ? `${text}&nbsp;&nbsp;${glyph}` : `${glyph}&nbsp;&nbsp;${text}`;
}

function nativeButton(b: GroupButton, cfg: ButtonGroupConfig, align: GroupAlign): UnlayerContent {
  const { bg, fg, border } = resolveColors(b, cfg.variant);
  const size = SIZES[cfg.size];
  return {
    type: "button",
    values: {
      containerPadding: "6px",
      href: { name: "web", values: { href: b.url || "#", target: "_blank" } },
      buttonColors: { color: fg, backgroundColor: bg, hoverColor: fg, hoverBackgroundColor: bg },
      size: cfg.fullWidth ? { autoWidth: false, width: "100%" } : { autoWidth: true, width: "100%" },
      padding: size.padding,
      border: {
        borderTopWidth: "2px",
        borderTopStyle: "solid",
        borderTopColor: border,
        borderLeftWidth: "2px",
        borderLeftStyle: "solid",
        borderLeftColor: border,
        borderRightWidth: "2px",
        borderRightStyle: "solid",
        borderRightColor: border,
        borderBottomWidth: "2px",
        borderBottomStyle: "solid",
        borderBottomColor: border,
      },
      borderRadius: RADII[cfg.shape],
      fontSize: size.fontSize,
      lineHeight: "120%",
      textAlign: align,
      text: labelHtml(b, cfg.iconPosition),
    },
  };
}

/** A native Unlayer row for the group (one column per button when inline). */
export function groupToUnlayerRow(cfg: ButtonGroupConfig): Record<string, unknown> {
  const buttons = cfg.buttons.slice(0, MAX_GROUP_BUTTONS);
  if (cfg.layout === "stacked" || buttons.length === 1) {
    return {
      cells: [1],
      columns: [{ contents: buttons.map((b) => nativeButton(b, cfg, cfg.align)), values: {} }],
      values: { padding: "8px 0px" },
    };
  }
  // Side by side: the outer buttons hug the middle so the group reads as one unit.
  const alignFor = (i: number): GroupAlign => {
    if (cfg.fullWidth) return "center";
    if (i === 0) return buttons.length === 1 ? cfg.align : "right";
    if (i === buttons.length - 1) return "left";
    return "center";
  };
  return {
    cells: buttons.map(() => 1),
    columns: buttons.map((b, i) => ({ contents: [nativeButton(b, cfg, alignFor(i))], values: {} })),
    values: { padding: "8px 0px" },
  };
}

/** Inline styles used by the dialog's live preview (mirrors the native output). */
export function previewStyle(b: GroupButton, cfg: ButtonGroupConfig): Record<string, string> {
  const { bg, fg, border } = resolveColors(b, cfg.variant);
  const size = SIZES[cfg.size];
  return {
    backgroundColor: bg,
    color: fg,
    border: `2px solid ${border}`,
    borderRadius: RADII[cfg.shape],
    padding: size.padding,
    fontSize: size.fontSize,
    fontWeight: "700",
    lineHeight: "1.2",
    textDecoration: "none",
    display: cfg.fullWidth ? "block" : "inline-block",
    textAlign: "center",
    fontFamily: "'Google Sans', Roboto, Arial, sans-serif",
  };
}
