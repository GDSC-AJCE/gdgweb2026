"use client";

/**
 * Admin control kit — the few controls BoardUI doesn't ship as ready-made components
 * (native select, textarea). They use the same tokens as BoardUI's InputBase / Select trigger,
 * so every field in the admin panel looks and behaves the same.
 *
 * Buttons  -> @/components/base/buttons/button  (Button / ButtonLink)
 * Icon     -> @/components/base/buttons/icon-button (IconButton)
 * Text     -> @/components/base/input/input (InputBase)
 * Chips    -> @/components/base/badges/chip (Chip)
 */
import { forwardRef, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { RiArrowDownSLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

const FIELD =
  "w-full rounded-2lg bg-background-tertiary-default font-sans text-body-regular text-text-primary " +
  "placeholder:text-text-tertiary outline-none ring-2 ring-inset ring-transparent transition " +
  "hover:ring-border-button-hover focus:ring-border-focus-ring disabled:cursor-not-allowed " +
  "disabled:bg-input-disabled-background disabled:text-input-disabled-text aria-invalid:ring-border-error-default";

export const NativeSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function NativeSelect(
  { className, children, ...props },
  ref,
) {
  return (
    <span className="relative block w-full">
      <select ref={ref} {...props} className={cx(FIELD, "h-9 cursor-pointer appearance-none py-0 pe-9 ps-2.5", className)}>
        {children}
      </select>
      <RiArrowDownSLine aria-hidden className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-foreground-icon-secondary" />
    </span>
  );
});

export const AdminTextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function AdminTextArea(
  { className, rows = 3, ...props },
  ref,
) {
  return <textarea ref={ref} rows={rows} {...props} className={cx(FIELD, "resize-y p-2.5", className)} />;
});
