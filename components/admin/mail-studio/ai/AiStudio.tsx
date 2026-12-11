"use client";

import { useEffect, useState } from "react";
import { RiKey2Line, RiSparkling2Fill } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { InputBase } from "@/components/base/input/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { GDG_COLORS } from "@/lib/gemini";
import { cx } from "@/utils/cx";
import { TemplateNameDialog } from "../dialogs/TemplateDialogs";
import { dialogSurface } from "../dialogs/surface";
import { FieldLabel, Spinner } from "../ui";
import { AiBriefPanel, type AiBrief, type AiEventOption } from "./AiBriefPanel";
import { AiResultRail } from "./AiResultRail";
import { AI_PRESETS, DEFAULT_DETAILS, TONE_PRESETS, type AiPreset } from "./aiPresets";
import { useGemini } from "./useGemini";

const TILE_TONES = [
  "bg-status-yellow-background/70",
  "bg-status-blue-background/60",
  "bg-status-purple-background",
  "bg-status-lime-background/60",
  "bg-status-rose-background/60",
  "bg-status-orange-background/60",
];

export interface AiStudioProps {
  templateIds: string[];
  activeTemplate: { id: string; name: string } | null;
  onSaveNew: (name: string, html: string, design: unknown, subject: string) => Promise<boolean>;
  onReplace: (id: string, html: string, design: unknown, subject: string) => Promise<boolean>;
  onOpenInEditor: (design: unknown, html: string) => void;
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").slice(0, 6).join(" ");
}

export default function AiStudio({ templateIds, activeTemplate, onSaveNew, onReplace, onOpenInEditor }: AiStudioProps) {
  const gemini = useGemini();
  const [brief, setBrief] = useState<AiBrief>({
    prompt: "",
    category: "Event Announcement",
    tone: TONE_PRESETS[0].value,
    themeColor: GDG_COLORS.blue,
    templateFormat: "shortlisted",
    details: DEFAULT_DETAILS,
    negativePrompt: "",
    temperature: 0.7,
    banner: "",
  });
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [keyOpen, setKeyOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  const [saveOpen, setSaveOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (keyOpen) setKeyDraft(gemini.apiKey);
  }, [keyOpen, gemini.apiKey]);

  // Real events from the backend feed the brief; nothing is pre-filled with invented details.
  const [events, setEvents] = useState<AiEventOption[]>([]);
  const [eventsLoaded, setEventsLoaded] = useState(false);
  useEffect(() => {
    let cancelled = false;
    getDocs(collection(db, "events"))
      .then((snap) => {
        if (cancelled) return;
        setEvents(
          snap.docs
            .map((d) => {
              const x = d.data();
              return { id: d.id, title: String(x.title || "Untitled event"), date: String(x.date || ""), time: String(x.time || ""), location: String(x.location || ""), slug: String(x.slug || "") };
            })
            .sort((p, q) => q.date.localeCompare(p.date)),
        );
      })
      .catch(() => !cancelled && setEvents([]))
      .finally(() => !cancelled && setEventsLoaded(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const pickEvent = (id: string) => {
    const ev = events.find((e) => e.id === id);
    if (!ev) return;
    const parsed = ev.date ? new Date(ev.date) : null;
    const prettyDate = parsed && !Number.isNaN(parsed.getTime()) ? parsed.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : ev.date;
    setActivePreset(null);
    setBrief((b) => ({
      ...b,
      prompt: b.prompt.trim() ? b.prompt : `Announce "${ev.title}" to chapter members.`,
      details: {
        ...b.details,
        eventName: ev.title,
        date: prettyDate,
        time: ev.time,
        venue: ev.location,
        rsvpLink: ev.slug && typeof window !== "undefined" ? `${window.location.origin}/programs/${ev.slug}` : b.details.rsvpLink,
      },
    }));
  };

  const applyPreset = (p: AiPreset) => {
    setActivePreset(p.id);
    setBrief((b) => ({ ...b, prompt: p.prompt, category: p.category, themeColor: p.color, tone: p.tone, details: { ...b.details, ...p.details } }));
  };

  const result = gemini.result;
  const { status } = gemini;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 @4xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="relative flex min-h-[188px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#1e3a8a] via-[#4338ca] to-[#f59e0b] p-5 text-white">
          <div aria-hidden className="pointer-events-none absolute -bottom-14 -right-10 size-44 rounded-full bg-white/15 blur-2xl" />
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-2.5 py-0.5 text-caption-2-medium" aria-live="polite">
            {status.loading ? (
              <Spinner className="size-3" aria-hidden />
            ) : (
              <span aria-hidden className={cx("size-1.5 rounded-full", status.online ? "bg-[#4ade80]" : "bg-[#fca5a5]")} />
            )}
            {status.loading ? "Checking Gemini…" : status.online ? `Online · ${status.model ?? "Gemini"}` : "Gemini offline"}
          </span>
          <div className="relative">
            <p className="text-title-2-semibold">Write with Gemini</p>
            <p className="text-caption-1-regular text-white/80">
              {status.online ? "Describe the email — Gemini writes and designs it in your GDG style." : status.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setKeyOpen(true)}
            className="relative inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-caption-1-semibold text-[#111827] shadow-xs transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <RiKey2Line className="size-3.5" aria-hidden /> {gemini.apiKey ? "Change API key" : "Add API key"}
          </button>
        </div>

        <section aria-labelledby="ai-presets-heading" className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-card">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 id="ai-presets-heading" className="text-headline-semibold text-text-primary">
              Start from a preset
            </h3>
            <span className="text-caption-1-regular text-text-secondary">Fills the brief — edit anything after</span>
          </div>
          <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @7xl:grid-cols-3">
            {AI_PRESETS.map((p, i) => {
              const selected = activePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => applyPreset(p)}
                  className={cx(
                    "flex items-center gap-3 rounded-2xl p-3 text-left transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                    selected ? "bg-text-primary text-background-primary-default shadow-md" : cx(TILE_TONES[i % TILE_TONES.length], "text-text-primary hover:brightness-[0.97]"),
                  )}
                >
                  <span aria-hidden className={cx("flex size-9 shrink-0 items-center justify-center rounded-full text-base", selected ? "bg-background-primary-default/15" : "bg-background-primary-default/70")}>
                    {p.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-body-semibold">{p.label}</span>
                    <span className={cx("block truncate text-caption-1-regular", selected ? "opacity-70" : "text-text-secondary")}>{p.category}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_400px] @6xl:grid-cols-[minmax(0,1fr)_460px]">
        <AiBriefPanel
          brief={brief}
          events={events}
          eventsLoaded={eventsLoaded}
          onPickEvent={pickEvent}
          onChange={(patch) => setBrief((b) => ({ ...b, ...patch }))}
          generating={gemini.generating}
          canGenerate={!status.loading}
          onGenerate={() =>
            void gemini.generate({
              prompt: brief.prompt,
              category: brief.category,
              tone: brief.tone,
              themeColor: brief.themeColor,
              details: brief.details,
              templateFormat: brief.templateFormat,
              negativePrompt: brief.negativePrompt,
              temperature: brief.temperature,
              headerBannerUrl: brief.banner,
            })
          }
        />
        <AiResultRail
          result={result}
          generating={gemini.generating}
          subjects={gemini.subjects}
          loadingSubjects={gemini.loadingSubjects}
          activeTemplateName={activeTemplate?.name}
          busy={busy}
          onPickSubject={(subject) => result && gemini.setResult({ ...result, subject })}
          onMoreSubjects={() => void gemini.moreSubjects(result?.headline || brief.prompt, brief.category)}
          onSaveAndUse={() => setSaveOpen(true)}
          onOpenInEditor={() => result && onOpenInEditor(result.unlayerDesign, result.fullHtml)}
          onReplaceActive={() => setReplaceOpen(true)}
        />
      </div>

      <Dialog open={keyOpen} onOpenChange={setKeyOpen}>
        <DialogContent className={cx(dialogSurface, "max-w-md")}>
          <DialogHeader>
            <DialogTitle className="text-title-3-semibold text-text-primary">Gemini API key</DialogTitle>
            <DialogDescription className="text-body-regular text-text-secondary">
              Optional — only needed if the server has no key. Stored in this browser only.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              gemini.saveKey(keyDraft);
              setKeyOpen(false);
            }}
          >
            <div>
              <FieldLabel htmlFor="gemini-key">API key</FieldLabel>
              <InputBase id="gemini-key" type="password" autoComplete="off" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} placeholder="AIza…" fieldClassName="font-mono" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setKeyOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" leadingIcon={RiSparkling2Fill}>
                Save & test
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <TemplateNameDialog
        open={saveOpen}
        mode="create"
        initialName={result ? slug(result.headline || result.subject) : ""}
        existingIds={templateIds}
        onOpenChange={setSaveOpen}
        onSubmit={async (name) => {
          if (!result) return false;
          setBusy(true);
          const ok = await onSaveNew(name, result.fullHtml, result.unlayerDesign, result.subject);
          setBusy(false);
          return ok;
        }}
      />

      <AlertDialog open={replaceOpen} onOpenChange={setReplaceOpen}>
        <AlertDialogContent className={dialogSurface}>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-title-3-semibold text-text-primary">Replace “{activeTemplate?.name}”?</AlertDialogTitle>
            <AlertDialogDescription className="text-body-regular text-text-secondary">
              Its current design is overwritten by this AI draft for every admin. Use “Save as template & use” to keep both.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep current</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!result || !activeTemplate) return;
                setBusy(true);
                await onReplace(activeTemplate.id, result.fullHtml, result.unlayerDesign, result.subject);
                setBusy(false);
              }}
            >
              Replace template
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
