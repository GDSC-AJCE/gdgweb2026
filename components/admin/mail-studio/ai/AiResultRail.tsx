"use client";

import { useMemo, useState } from "react";
import {
  RiCheckLine,
  RiComputerLine,
  RiFileCopyLine,
  RiFullscreenLine,
  RiLayoutMasonryLine,
  RiRefreshLine,
  RiSave3Line,
  RiSmartphoneLine,
  RiSparkling2Line,
  RiSwapLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { IconButton } from "@/components/base/buttons/icon-button";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Skeleton, Switch, toast } from "@/components/ui";
import type { GeneratedEmailResult } from "@/lib/gemini";
import { cx } from "@/utils/cx";
import { dialogSurface } from "../dialogs/surface";
import { Spinner } from "../ui";
import { SAMPLE_STUDENT_DATA } from "./aiPresets";
import type { SubjectIdea } from "./useGemini";

type ResultTab = "preview" | "subjects" | "html";
type Device = "desktop" | "mobile";

function displayHtml(raw: string, simulate: boolean): string {
  if (!simulate) return raw;
  return Object.entries(SAMPLE_STUDENT_DATA).reduce(
    (html, [token, value]) => html.split(token).join(value),
    raw,
  );
}

function metrics(r: GeneratedEmailResult) {
  const text = [r.subject, r.previewText, r.headline, r.summary, (r.bodyHtml || "").replace(/<[^>]+>/g, " ")].join(" ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return { words, seconds: Math.max(15, Math.round((words / 200) * 60)) };
}

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${what} copied.`);
  } catch {
    toast.error("Clipboard is unavailable in this browser.");
  }
}

interface AiResultRailProps {
  result: GeneratedEmailResult | null;
  generating: boolean;
  subjects: SubjectIdea[];
  loadingSubjects: boolean;
  activeTemplateName?: string;
  busy: boolean;
  onPickSubject: (subject: string) => void;
  onMoreSubjects: () => void;
  onSaveAndUse: () => void;
  onOpenInEditor: () => void;
  onReplaceActive: () => void;
}

function EmptyState() {
  return (
    <div className="rounded-2xl bg-background-primary-default p-6 shadow-card">
      <span className="mb-4 flex size-11 items-center justify-center rounded-full bg-status-purple-background text-status-purple-text">
        <RiSparkling2Line className="size-5" aria-hidden />
      </span>
      <p className="text-headline-semibold text-text-primary">Your draft appears here</p>
      <ol className="mt-3 space-y-2 text-body-regular text-text-secondary">
        {["Pick a preset or write a brief", "Press Generate email", "Save it as a template, then send from Compose"].map((s, i) => (
          <li key={s} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-secondary-default text-caption-1-semibold text-text-primary">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function AiResultRail(props: AiResultRailProps) {
  const { result, generating } = props;
  const [tab, setTab] = useState<ResultTab>("preview");
  const [device, setDevice] = useState<Device>("desktop");
  const [simulate, setSimulate] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const html = useMemo(() => (result ? displayHtml(result.fullHtml, simulate) : ""), [result, simulate]);
  const m = result ? metrics(result) : null;

  const frame = (fill: boolean) => (
    <div className={cx("flex justify-center rounded-2xl bg-background-tertiary-default p-2.5", fill && "h-full")}>
      <div className={cx("w-full overflow-hidden rounded-xl bg-white shadow-xs transition-[max-width]", device === "mobile" ? "max-w-[360px]" : "max-w-full", fill ? "h-full" : "h-[480px]")}>
        <iframe title="Generated email preview" srcDoc={html} sandbox="" className="block h-full w-full border-0" />
      </div>
    </div>
  );

  return (
    <aside aria-labelledby="ai-result-heading" className="space-y-4 rounded-3xl bg-background-secondary-default p-4 sm:p-5 @4xl:sticky @4xl:top-24">
      <div className="flex items-baseline justify-between px-1">
        <h3 id="ai-result-heading" className="text-headline-semibold text-text-primary">
          Draft
        </h3>
        {m && (
          <span className="text-caption-1-regular text-text-secondary">
            {m.words} words · ~{Math.ceil(m.seconds / 60)} min read
          </span>
        )}
      </div>

      {generating && !result ? (
        <div className="space-y-3 rounded-2xl bg-background-primary-default p-4 shadow-card" aria-busy="true">
          <Skeleton className="h-5 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-1/2 rounded-lg" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      ) : !result ? (
        <EmptyState />
      ) : (
        <>
          <div className={cx("rounded-2xl bg-background-primary-default p-4 shadow-card transition-opacity", generating && "opacity-60")}>
            <p className="text-caption-2-semibold uppercase tracking-wider text-text-tertiary">Subject</p>
            <div className="flex items-start justify-between gap-2">
              <p className="text-body-semibold text-text-primary">{result.subject}</p>
              <IconButton size="small" icon={RiFileCopyLine} aria-label="Copy subject" onClick={() => copy(result.subject, "Subject")} />
            </div>
            {result.previewText && <p className="mt-1 text-caption-1-regular text-text-secondary">{result.previewText}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              aria-label="Draft view"
              selectedKeys={[tab]}
              onSelectionChange={(keys) => {
                const next = Array.from(keys)[0];
                if (next === "preview" || next === "subjects" || next === "html") setTab(next);
              }}
            >
              <SegmentedControlItem id="preview">Preview</SegmentedControlItem>
              <SegmentedControlItem id="subjects">Subjects</SegmentedControlItem>
              <SegmentedControlItem id="html">HTML</SegmentedControlItem>
            </SegmentedControl>
            {tab === "preview" && (
              <div className="flex items-center gap-1.5">
                <SegmentedControl
                  aria-label="Preview device"
                  selectedKeys={[device]}
                  onSelectionChange={(keys) => {
                    const next = Array.from(keys)[0];
                    if (next === "desktop" || next === "mobile") setDevice(next);
                  }}
                >
                  <SegmentedControlItem id="desktop" aria-label="Desktop">
                    <RiComputerLine className="size-4" aria-hidden />
                  </SegmentedControlItem>
                  <SegmentedControlItem id="mobile" aria-label="Mobile">
                    <RiSmartphoneLine className="size-4" aria-hidden />
                  </SegmentedControlItem>
                </SegmentedControl>
                <IconButton size="small" icon={RiFullscreenLine} aria-label="Full-size preview" onClick={() => setExpanded(true)} />
              </div>
            )}
          </div>

          {tab === "preview" && (
            <div className="space-y-2">
              <label className="flex items-center justify-between gap-2 px-1 text-caption-1-medium text-text-secondary">
                Preview with placeholder values
                <Switch checked={simulate} onCheckedChange={setSimulate} aria-label="Preview with placeholder values" />
              </label>
              {frame(false)}
            </div>
          )}

          {tab === "subjects" && (
            <div className="space-y-2">
              {props.subjects.map((s) => {
                const current = s.text === result.subject;
                return (
                  <button
                    key={s.text}
                    type="button"
                    onClick={() => props.onPickSubject(s.text)}
                    aria-pressed={current}
                    className={cx(
                      "flex w-full items-start gap-3 rounded-2xl bg-background-primary-default px-3 py-3 text-left shadow-card transition hover:bg-background-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      current && "ring-2 ring-text-primary",
                    )}
                  >
                    <span aria-hidden className="text-base leading-5">{s.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-medium text-text-primary">{s.text}</span>
                      <span className="text-caption-1-regular text-text-secondary">{s.style}</span>
                    </span>
                    {current && <RiCheckLine className="size-4 shrink-0 text-text-primary" aria-label="In use" />}
                  </button>
                );
              })}
              <Button variant="secondary" className="w-full" leadingIcon={props.loadingSubjects ? Spinner : RiRefreshLine} onClick={props.onMoreSubjects} disabled={props.loadingSubjects}>
                More ideas
              </Button>
            </div>
          )}

          {tab === "html" && (
            <div className="space-y-2">
              <pre className="max-h-[480px] overflow-auto rounded-2xl bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-slate-100">{result.fullHtml}</pre>
              <Button variant="secondary" className="w-full" leadingIcon={RiFileCopyLine} onClick={() => copy(result.fullHtml, "HTML")}>
                Copy HTML
              </Button>
            </div>
          )}

          <div className="space-y-2 border-t border-separator-border pt-4">
            <Button variant="primary" className="h-11 w-full rounded-full" leadingIcon={props.busy ? Spinner : RiSave3Line} onClick={props.onSaveAndUse} disabled={props.busy || generating}>
              Save as template & use
            </Button>
            <Button variant="secondary" className="h-11 w-full rounded-full" leadingIcon={RiLayoutMasonryLine} onClick={props.onOpenInEditor} disabled={generating}>
              Fine-tune in visual editor
            </Button>
            {props.activeTemplateName && (
              <Button variant="ghost" className="w-full" leadingIcon={RiSwapLine} onClick={props.onReplaceActive} disabled={props.busy || generating}>
                Replace “{props.activeTemplateName}” with this draft
              </Button>
            )}
          </div>
        </>
      )}

      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className={cx(dialogSurface, "flex h-[92vh] max-w-5xl flex-col gap-3")}>
          <DialogHeader className="pr-10">
            <DialogTitle className="text-title-3-semibold">{result?.headline || "Draft preview"}</DialogTitle>
            <DialogDescription className="truncate text-body-regular text-text-secondary">{result?.subject}</DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1">{frame(true)}</div>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
