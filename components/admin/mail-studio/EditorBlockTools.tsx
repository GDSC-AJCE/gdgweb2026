"use client";

import { useEffect, useState } from "react";
import { RiAddLine, RiCloseLine, RiCursorLine, RiMagicLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

const TIP_KEY = "gdg_mail_editor_button_tip_dismissed";

/** Toolbar button that opens the button-group builder. */
export function AddButtonsButton({ disabled, onPress }: { disabled: boolean; onPress: () => void }) {
  return (
    <Button variant="secondary" size="small" leadingIcon={RiAddLine} onClick={onPress} disabled={disabled}>
      <span className="hidden md:inline">Add buttons</span>
    </Button>
  );
}

/**
 * Shown under the editor toolbar.
 * - HTML blocks present → offer to convert them into editable blocks.
 * - Otherwise → a one-time tip on dragging and styling buttons.
 */
export function EditorBlockBanner({
  count,
  convertTried,
  onConvert,
}: {
  count: number;
  convertTried: boolean;
  onConvert: () => void;
}) {
  const [tipDismissed, setTipDismissed] = useState(true);

  useEffect(() => {
    try {
      setTipDismissed(window.localStorage.getItem(TIP_KEY) === "1");
    } catch {
      setTipDismissed(false);
    }
  }, []);

  if (count > 0 && convertTried) {
    return (
      <div className="flex flex-none items-center gap-3 border-b border-separator-border bg-background-secondary-default px-4 py-2.5">
        <RiMagicLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
        <p className="min-w-0 flex-1 text-body-regular text-text-secondary">
          {count} multi-column layout{count === 1 ? " stays" : "s stay"} as HTML so the email doesn’t break — click{" "}
          {count === 1 ? "it" : "one"} to edit its code. Everything else is now drag-and-drop.
        </p>
      </div>
    );
  }

  if (count > 0) {
    return (
      <div className="flex flex-none flex-wrap items-center gap-3 border-b border-separator-border bg-status-yellow-background/50 px-4 py-2.5">
        <RiMagicLine className="size-5 shrink-0 text-status-yellow-text" aria-hidden />
        <p className="min-w-0 flex-1 text-body-regular text-text-primary">
          <span className="text-body-semibold">
            {count} block{count === 1 ? " is" : "s are"} raw HTML
          </span>{" "}
          — buttons and text inside {count === 1 ? "it" : "them"} can’t be dragged or restyled.
        </p>
        <Button variant="primary" size="small" leadingIcon={RiMagicLine} onClick={onConvert}>
          Make editable
        </Button>
      </div>
    );
  }

  if (tipDismissed) return null;
  return (
    <div className="flex flex-none items-center gap-3 border-b border-separator-border bg-status-blue-background/40 px-4 py-2.5">
      <RiCursorLine className="size-5 shrink-0 text-status-blue-text" aria-hidden />
      <p className="min-w-0 flex-1 text-body-regular text-text-primary">
        Drag <span className="text-body-semibold">Buttons</span> (a row of up to 3 buttons with icons) or{" "}
        <span className="text-body-semibold">Button</span> from the Content panel onto the email, then click it to change its
        text, link, colours, icon and style on the right.
      </p>
      <button
        type="button"
        aria-label="Dismiss tip"
        onClick={() => {
          setTipDismissed(true);
          try {
            window.localStorage.setItem(TIP_KEY, "1");
          } catch {
            /* per-viewer convenience only */
          }
        }}
        className="rounded-full p-1 text-foreground-icon-secondary hover:bg-background-primary-default/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <RiCloseLine className="size-4" aria-hidden />
      </button>
    </div>
  );
}
