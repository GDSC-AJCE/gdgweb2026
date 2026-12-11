"use client";

import { useEffect, useState, type ReactNode } from "react";
import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { InputBase } from "@/components/base/input/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Switch } from "@/components/ui";
import { cx } from "@/utils/cx";
import {
  BRAND_SWATCHES,
  BUTTON_ICONS,
  DEFAULT_GROUP,
  GROUP_PRESETS,
  MAX_GROUP_BUTTONS,
  newButton,
  previewStyle,
  type ButtonGroupConfig,
  type GroupButton,
  type GroupVariant,
} from "../buttonGroup";
import { FieldLabel } from "../ui";
import { dialogSurface } from "./surface";

interface Option<T extends string> {
  id: T;
  label: ReactNode;
}

/** BoardUI segmented control bound to a string union value. */
function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ReadonlyArray<Option<T>>;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-body-medium text-text-primary">{label}</p>
      <SegmentedControl
        aria-label={label}
        selectedKeys={[value]}
        onSelectionChange={(keys) => {
          const next = Array.from(keys)[0];
          const match = options.find((o) => o.id === next);
          if (match) onChange(match.id);
        }}
      >
        {options.map((o) => (
          <SegmentedControlItem key={o.id} id={o.id}>
            {o.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

function ColorRow({ value, onChange, label }: { value: string; onChange: (hex: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      {BRAND_SWATCHES.map((s) => (
        <button
          key={s.hex}
          type="button"
          title={s.label}
          aria-label={`${label}: ${s.label}`}
          aria-pressed={value.toUpperCase() === s.hex}
          onClick={() => onChange(s.hex)}
          className={cx(
            "size-7 rounded-full border border-black/10 transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            value.toUpperCase() === s.hex && "ring-2 ring-text-primary ring-offset-2",
          )}
          style={{ backgroundColor: s.hex }}
        />
      ))}
      <label className="relative inline-flex size-7 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-separator-border-strong text-caption-2-medium text-text-secondary" title="Custom colour">
        <span aria-hidden>+</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          aria-label={`${label}: custom colour`}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
      <code className="ml-1 font-mono text-caption-1-regular text-text-tertiary">{value}</code>
    </div>
  );
}

const VARIANT_OPTIONS: ReadonlyArray<Option<GroupVariant>> = [
  { id: "filled", label: "Filled" },
  { id: "outline", label: "Outline" },
  { id: "soft", label: "Soft" },
];

function ButtonCard({
  index,
  button,
  groupVariant,
  canRemove,
  onChange,
  onRemove,
}: {
  index: number;
  button: GroupButton;
  groupVariant: GroupVariant;
  canRemove: boolean;
  onChange: (patch: Partial<GroupButton>) => void;
  onRemove: () => void;
}) {
  const effective = button.variant ?? groupVariant;
  return (
    <fieldset className="space-y-4 rounded-2xl border border-separator-border p-4">
      <legend className="sr-only">Button {index + 1}</legend>
      <div className="flex items-center justify-between">
        <span className="text-body-semibold text-text-primary">Button {index + 1}</span>
        {canRemove && (
          <Button variant="ghost" size="xs" leadingIcon={RiDeleteBinLine} onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={`bg-text-${index}`}>Label</FieldLabel>
          <InputBase id={`bg-text-${index}`} value={button.text} onChange={(e) => onChange({ text: e.target.value })} />
        </div>
        <div>
          <FieldLabel htmlFor={`bg-url-${index}`}>Link</FieldLabel>
          <InputBase id={`bg-url-${index}`} value={button.url} onChange={(e) => onChange({ url: e.target.value })} fieldClassName="font-mono" />
          <div className="mt-1.5 flex flex-wrap gap-1">
            {["{{whatsapp_link}}", "{{meet_link}}"].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onChange({ url: tag })}
                className="rounded-full bg-background-secondary-default px-2 py-0.5 font-mono text-caption-2-medium text-text-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-body-medium text-text-primary">Colour</p>
        <ColorRow label={`Button ${index + 1} colour`} value={button.color} onChange={(color) => onChange({ color })} />
      </div>
      {effective === "filled" && (
        <div>
          <p className="mb-1.5 text-body-medium text-text-primary">Text colour</p>
          <div className="flex gap-1.5">
            {["#FFFFFF", "#0F172A"].map((hex) => (
              <button
                key={hex}
                type="button"
                aria-pressed={button.textColor.toUpperCase() === hex}
                onClick={() => onChange({ textColor: hex })}
                className={cx(
                  "rounded-full border border-separator-border px-3 py-1 text-caption-1-medium",
                  button.textColor.toUpperCase() === hex ? "bg-text-primary text-background-primary-default" : "text-text-secondary",
                )}
              >
                {hex === "#FFFFFF" ? "White" : "Dark"}
              </button>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="mb-1.5 text-body-medium text-text-primary">Icon</p>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Button ${index + 1} icon`}>
          {BUTTON_ICONS.map((icon) => (
            <button
              key={icon.id}
              type="button"
              role="radio"
              aria-checked={button.icon === icon.id}
              title={icon.label}
              aria-label={icon.label}
              onClick={() => onChange({ icon: icon.id })}
              className={cx(
                "flex size-9 items-center justify-center rounded-xl border text-base transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                button.icon === icon.id
                  ? "border-text-primary bg-background-secondary-default"
                  : "border-separator-border hover:bg-background-secondary-default",
              )}
            >
              {icon.glyph || <span className="text-caption-2-medium text-text-tertiary">None</span>}
            </button>
          ))}
        </div>
      </div>
      <Choice
        label="Style for this button"
        value={button.variant ?? "group"}
        options={[{ id: "group", label: "Same as group" }, ...VARIANT_OPTIONS]}
        onChange={(v) => onChange({ variant: v === "group" ? undefined : (v as GroupVariant) })}
      />
    </fieldset>
  );
}

function Preview({ cfg }: { cfg: ButtonGroupConfig }) {
  const stacked = cfg.layout === "stacked";
  const justify = cfg.align === "left" ? "flex-start" : cfg.align === "right" ? "flex-end" : "center";
  return (
    <div className="rounded-2xl bg-background-tertiary-default p-4">
      <div className="rounded-xl bg-white p-6 shadow-xs">
        <p className="mb-4 text-center font-sans text-[14px] text-neutral-500">Email preview</p>
        <div className="flex flex-wrap gap-3" style={{ flexDirection: stacked ? "column" : "row", justifyContent: justify, alignItems: stacked ? (cfg.fullWidth ? "stretch" : justify) : "center" }}>
          {cfg.buttons.map((b, i) => {
            const glyph = BUTTON_ICONS.find((x) => x.id === b.icon)?.glyph;
            return (
              <span key={i} style={{ ...previewStyle(b, cfg), flex: cfg.fullWidth && !stacked ? "1 1 0" : undefined }}>
                {glyph && cfg.iconPosition === "before" && <span className="mr-2">{glyph}</span>}
                {b.text || "Button"}
                {glyph && cfg.iconPosition === "after" && <span className="ml-2">{glyph}</span>}
              </span>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-caption-1-regular text-text-secondary">
        Inserted as native blocks — side-by-side buttons stack automatically on phones.
      </p>
    </div>
  );
}

interface ButtonGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (cfg: ButtonGroupConfig) => void;
}

export function ButtonGroupDialog({ open, onOpenChange, onInsert }: ButtonGroupDialogProps) {
  const [cfg, setCfg] = useState<ButtonGroupConfig>(DEFAULT_GROUP);
  useEffect(() => {
    if (open) setCfg(DEFAULT_GROUP);
  }, [open]);

  const set = (patch: Partial<ButtonGroupConfig>) => setCfg((c) => ({ ...c, ...patch }));
  const setButton = (i: number, patch: Partial<GroupButton>) =>
    setCfg((c) => ({ ...c, buttons: c.buttons.map((b, idx) => (idx === i ? { ...b, ...patch } : b)) }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cx(dialogSurface, "flex max-h-[92vh] max-w-5xl flex-col gap-4")}>
        <DialogHeader>
          <DialogTitle className="text-title-3-semibold text-text-primary">Add buttons</DialogTitle>
          <DialogDescription className="text-body-regular text-text-secondary">
            Build a row of up to three buttons with your own colours, icons and style.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2" aria-label="Presets">
          {GROUP_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setCfg(p.config)}
              className="rounded-full border border-separator-border px-3 py-1.5 text-caption-1-medium text-text-secondary transition hover:bg-background-secondary-default hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto md:grid-cols-[minmax(0,1fr)_340px] md:overflow-hidden">
          <div className="space-y-5 md:overflow-y-auto md:pr-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <Choice label="Arrange" value={cfg.layout} onChange={(layout) => set({ layout })} options={[{ id: "inline", label: "Side by side" }, { id: "stacked", label: "Stacked" }]} />
              <Choice label="Style" value={cfg.variant} onChange={(variant) => set({ variant })} options={VARIANT_OPTIONS} />
              <Choice label="Shape" value={cfg.shape} onChange={(shape) => set({ shape })} options={[{ id: "pill", label: "Pill" }, { id: "rounded", label: "Rounded" }, { id: "square", label: "Square" }]} />
              <Choice label="Size" value={cfg.size} onChange={(size) => set({ size })} options={[{ id: "small", label: "S" }, { id: "medium", label: "M" }, { id: "large", label: "L" }]} />
              <Choice label="Align" value={cfg.align} onChange={(align) => set({ align })} options={[{ id: "left", label: "Left" }, { id: "center", label: "Center" }, { id: "right", label: "Right" }]} />
              <Choice label="Icon position" value={cfg.iconPosition} onChange={(iconPosition) => set({ iconPosition })} options={[{ id: "before", label: "Before" }, { id: "after", label: "After" }]} />
            </div>
            <label className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default px-4 py-3">
              <span className="text-body-medium text-text-primary">Full-width buttons</span>
              <Switch checked={cfg.fullWidth} onCheckedChange={(fullWidth) => set({ fullWidth })} aria-label="Full-width buttons" />
            </label>

            {cfg.buttons.map((b, i) => (
              <ButtonCard
                key={i}
                index={i}
                button={b}
                groupVariant={cfg.variant}
                canRemove={cfg.buttons.length > 1}
                onChange={(patch) => setButton(i, patch)}
                onRemove={() => set({ buttons: cfg.buttons.filter((_, idx) => idx !== i) })}
              />
            ))}
            {cfg.buttons.length < MAX_GROUP_BUTTONS && (
              <Button variant="secondary" leadingIcon={RiAddLine} onClick={() => set({ buttons: [...cfg.buttons, newButton(cfg.buttons.length)] })}>
                Add another button
              </Button>
            )}
          </div>

          <div className="md:sticky md:top-0">
            <Preview cfg={cfg} />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-separator-border pt-4">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onInsert(cfg);
              onOpenChange(false);
            }}
          >
            Insert {cfg.buttons.length} button{cfg.buttons.length === 1 ? "" : "s"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
