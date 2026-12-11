"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  RiArrowDownSLine,
  RiDeleteBinLine,
  RiImageAddLine,
  RiQuillPenLine,
  RiSparkling2Fill,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { InputBase } from "@/components/base/input/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { toast } from "@/components/ui";
import { cx } from "@/utils/cx";
import { NativeSelect } from "@/components/admin/controls";
import { FieldLabel, Panel, PanelHeader, Spinner, textAreaClass } from "../ui";
import {
  ACCENT_SWATCHES,
  AI_MERGE_TAGS,
  DETAIL_FIELDS,
  NEGATIVE_PRESETS,
  TONE_PRESETS,
  type EventDetails,
} from "./aiPresets";

export interface AiBrief {
  prompt: string;
  category: string;
  tone: string;
  themeColor: string;
  templateFormat: "shortlisted" | "standard";
  details: EventDetails;
  negativePrompt: string;
  temperature: number;
  banner: string;
}

export interface AiEventOption {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  slug: string;
}

interface AiBriefPanelProps {
  brief: AiBrief;
  events: AiEventOption[];
  eventsLoaded: boolean;
  onPickEvent: (id: string) => void;
  onChange: (patch: Partial<AiBrief>) => void;
  generating: boolean;
  canGenerate: boolean;
  onGenerate: () => void;
}

/** Collapsible section with a chevron, styled like the rest of the studio. */
function Section({ title, hint, children, defaultOpen = false }: { title: string; hint?: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-separator-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-2xl"
      >
        <span>
          <span className="block text-body-semibold text-text-primary">{title}</span>
          {hint && <span className="block text-caption-1-regular text-text-secondary">{hint}</span>}
        </span>
        <RiArrowDownSLine className={cx("size-5 shrink-0 text-foreground-icon-secondary transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && <div className="space-y-4 border-t border-separator-border px-4 py-4">{children}</div>}
    </div>
  );
}

function containsPreset(text: string, preset: string): boolean {
  return text
    .split(/[,;\n]/)
    .map((s) => s.trim().toLowerCase())
    .includes(preset.toLowerCase());
}

function togglePreset(text: string, preset: string): string {
  const parts = text.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  const has = parts.some((p) => p.toLowerCase() === preset.toLowerCase());
  return (has ? parts.filter((p) => p.toLowerCase() !== preset.toLowerCase()) : [...parts, preset]).join(", ");
}

const MAX_BANNER_BYTES = 300_000;

export function AiBriefPanel({ brief, events, eventsLoaded, onPickEvent, onChange, generating, canGenerate, onGenerate }: AiBriefPanelProps) {
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [bannerUrl, setBannerUrl] = useState("");

  const insertTag = (tag: string) => {
    const el = promptRef.current;
    const start = el?.selectionStart ?? brief.prompt.length;
    const end = el?.selectionEnd ?? brief.prompt.length;
    onChange({ prompt: brief.prompt.slice(0, start) + tag + brief.prompt.slice(end) });
    window.setTimeout(() => {
      el?.focus();
      el?.setSelectionRange(start + tag.length, start + tag.length);
    }, 0);
  };

  const readBanner = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file (PNG, JPG or WebP).");
      return;
    }
    if (file.size > MAX_BANNER_BYTES) {
      toast.error("That image is over 300 KB — it would make the email too large to save. Paste a hosted image URL instead.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" && onChange({ banner: reader.result });
    reader.readAsDataURL(file);
  };

  const creativity = brief.temperature <= 0.35 ? "Precise" : brief.temperature <= 0.75 ? "Balanced" : "Creative";

  return (
    <Panel labelledBy="ai-brief-heading">
      <PanelHeader id="ai-brief-heading" icon={RiQuillPenLine} title="Brief" description="Tell Gemini what this email is about." />

      <div className="space-y-5">
        <div>
          <FieldLabel htmlFor="ai-prompt" hint={`${brief.prompt.length} characters`}>
            What should the email say?
          </FieldLabel>
          <textarea
            id="ai-prompt"
            ref={promptRef}
            rows={5}
            value={brief.prompt}
            onChange={(e) => onChange({ prompt: e.target.value })}
            placeholder="e.g. Invite all CS students to a Flutter workshop next Saturday at 10 AM in Lab 3…"
            className={textAreaClass}
          />
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-caption-1-regular text-text-tertiary">Insert:</span>
            {AI_MERGE_TAGS.map(({ tag, label }) => (
              <button
                key={tag}
                type="button"
                title={`Insert ${label}`}
                onClick={() => insertTag(tag)}
                className="rounded-full bg-background-secondary-default px-2.5 py-1 font-mono text-caption-1-regular text-text-secondary transition hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 @lg:grid-cols-2">
          <div>
            <p className="mb-1.5 text-body-medium text-text-primary">Layout</p>
            <SegmentedControl
              aria-label="Email layout"
              selectedKeys={[brief.templateFormat]}
              onSelectionChange={(keys) => {
                const next = Array.from(keys)[0];
                if (next === "shortlisted" || next === "standard") onChange({ templateFormat: next });
              }}
            >
              <SegmentedControlItem id="shortlisted">GDG branded</SegmentedControlItem>
              <SegmentedControlItem id="standard">Simple</SegmentedControlItem>
            </SegmentedControl>
          </div>
          <div>
            <FieldLabel htmlFor="ai-category">Email type</FieldLabel>
            <InputBase id="ai-category" value={brief.category} onChange={(e) => onChange({ category: e.target.value })} />
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-body-medium text-text-primary">Tone</p>
          <div role="radiogroup" aria-label="Tone" className="flex flex-wrap gap-1.5">
            {TONE_PRESETS.map((t) => {
              const selected = brief.tone === t.value;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChange({ tone: t.value })}
                  className={cx(
                    "rounded-full px-3 py-1.5 text-caption-1-medium transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                    selected ? "bg-text-primary text-background-primary-default" : "bg-background-secondary-default text-text-secondary hover:text-text-primary",
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-body-medium text-text-primary">Accent colour</p>
          <div role="radiogroup" aria-label="Accent colour" className="flex flex-wrap items-center gap-1.5">
            {ACCENT_SWATCHES.map((s) => {
              const selected = brief.themeColor.toUpperCase() === s.hex.toUpperCase();
              return (
                <button
                  key={s.hex}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={s.label}
                  title={s.label}
                  onClick={() => onChange({ themeColor: s.hex })}
                  className={cx("size-7 rounded-full border border-black/10 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring", selected && "ring-2 ring-text-primary ring-offset-2")}
                  style={{ backgroundColor: s.hex }}
                />
              );
            })}
            <label title="Custom colour" className="relative inline-flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-separator-border-strong text-caption-2-medium text-text-secondary">
              +
              <input type="color" value={brief.themeColor} onChange={(e) => onChange({ themeColor: e.target.value })} aria-label="Custom accent colour" className="absolute inset-0 cursor-pointer opacity-0" />
            </label>
          </div>
        </div>

        <Section title="Event details" hint="Facts Gemini must use — dates, links, venue" defaultOpen>
          <div>
            <FieldLabel htmlFor="ai-event-pick" hint={eventsLoaded ? `${events.length} in your backend` : "Loading…"}>
              Fill from an existing event
            </FieldLabel>
            <NativeSelect id="ai-event-pick" value="" onChange={(e) => e.target.value && onPickEvent(e.target.value)} disabled={!events.length}>
              <option value="">{events.length ? "Choose an event…" : eventsLoaded ? "No events created yet" : "Loading events…"}</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                  {ev.date ? ` — ${ev.date}` : ""}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="grid gap-3 @lg:grid-cols-2">
            {DETAIL_FIELDS.map((f) => (
              <div key={f.key}>
                <FieldLabel htmlFor={`ai-d-${f.key}`}>{f.label}</FieldLabel>
                <InputBase
                  id={`ai-d-${f.key}`}
                  value={brief.details[f.key]}
                  onChange={(e) => onChange({ details: { ...brief.details, [f.key]: e.target.value } })}
                  fieldClassName={f.mono ? "font-mono" : undefined}
                />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Advanced" hint="Creativity, things to avoid, header banner">
          <div>
            <FieldLabel htmlFor="ai-temp" hint={`${creativity} · ${brief.temperature.toFixed(1)}`}>
              Creativity
            </FieldLabel>
            <input
              id="ai-temp"
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={brief.temperature}
              onChange={(e) => onChange({ temperature: Number(e.target.value) })}
              className="w-full accent-[var(--color-text-primary)]"
            />
          </div>
          <div>
            <p className="mb-1.5 text-body-medium text-text-primary">Avoid</p>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {NEGATIVE_PRESETS.map((p) => {
                const on = containsPreset(brief.negativePrompt, p);
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onChange({ negativePrompt: togglePreset(brief.negativePrompt, p) })}
                    className={cx(
                      "rounded-full px-2.5 py-1 text-caption-1-medium transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      on ? "bg-notification-error-background text-notification-error-foreground" : "bg-background-secondary-default text-text-secondary hover:text-text-primary",
                    )}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
            <InputBase aria-label="Other things to avoid" placeholder="Anything else to avoid…" value={brief.negativePrompt} onChange={(e) => onChange({ negativePrompt: e.target.value })} />
          </div>
          <div>
            <p className="mb-1.5 text-body-medium text-text-primary">Header banner</p>
            {brief.banner ? (
              <div className="flex items-center gap-3 rounded-2xl bg-background-secondary-default p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={brief.banner} alt="Header banner preview" className="h-14 w-32 rounded-lg object-cover" />
                <span className="min-w-0 flex-1 truncate text-caption-1-regular text-text-secondary">
                  {brief.banner.startsWith("data:") ? "Uploaded image" : brief.banner}
                </span>
                <Button variant="ghost" size="small" leadingIcon={RiDeleteBinLine} onClick={() => onChange({ banner: "" })}>
                  Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files[0];
                    if (f) readBanner(f);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-separator-border-strong px-4 py-4 text-body-regular text-text-secondary transition hover:border-border-focus-ring hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <RiImageAddLine className="size-5" aria-hidden /> Drop or choose an image (≤300 KB)
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { const f = e.target.files?.[0]; if (f) readBanner(f); e.target.value = ""; }} />
                <div className="flex gap-2">
                  <InputBase aria-label="Banner image URL" placeholder="…or paste a hosted image URL (https://)" value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} fieldClassName="font-mono" />
                  <Button
                    variant="secondary"
                    onClick={() => {
                      if (!bannerUrl.trim().toLowerCase().startsWith("https://")) {
                        toast.error("Use an https:// image link.");
                        return;
                      }
                      onChange({ banner: bannerUrl.trim() });
                      setBannerUrl("");
                    }}
                    disabled={!bannerUrl.trim()}
                  >
                    Use
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Section>

        <Button
          variant="primary"
          className="h-11 w-full rounded-full"
          leadingIcon={generating ? Spinner : RiSparkling2Fill}
          onClick={onGenerate}
          disabled={generating || !canGenerate || !brief.prompt.trim()}
        >
          {generating ? "Gemini is writing your email…" : "Generate email"}
        </Button>
      </div>
    </Panel>
  );
}
