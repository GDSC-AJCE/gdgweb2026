"use client";

import React, { useState } from "react";
import { RiArrowDownCircleLine, RiArrowUpCircleLine, RiCoinsLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { InputBase } from "@/components/base/input/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui";
import { dialogSurface } from "@/components/admin/mail-studio/dialogs/surface";
import { FieldLabel, Spinner } from "@/components/admin/mail-studio/ui";
import { cx } from "@/utils/cx";

type FundType = "expense" | "income";

interface AddFundModalProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
  processing: boolean;
}

export default function AddFundModal({ onClose, onSubmit, processing }: AddFundModalProps) {
  const [formData, setFormData] = useState({
    amount: "",
    type: "expense" as FundType,
    reason: "",
    destination: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!formData.amount || Number.isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) next.amount = "Enter an amount greater than 0";
    if (!formData.reason.trim()) next.reason = "Reason is required";
    if (formData.type === "expense" && !formData.destination.trim()) next.destination = "Payee / vendor is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ ...formData, amount: Number(formData.amount) });
  };

  const patch = (p: Partial<typeof formData>) => setFormData((f) => ({ ...f, ...p }));
  const isExpense = formData.type === "expense";

  return (
    <Dialog open onOpenChange={(open) => !open && !processing && onClose()}>
      <DialogContent className={cx(dialogSurface, "max-w-md")}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-title-3-semibold text-text-primary">
            <RiCoinsLine className="size-5 text-foreground-icon-secondary" aria-hidden /> Record transaction
          </DialogTitle>
          <DialogDescription className="text-body-regular text-text-secondary">Adds an entry to the chapter ledger.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <SegmentedControl
            aria-label="Transaction type"
            selectedKeys={[formData.type]}
            onSelectionChange={(keys) => {
              const next = Array.from(keys)[0];
              if (next === "expense" || next === "income") patch({ type: next });
            }}
          >
            <SegmentedControlItem id="expense">
              <span className="inline-flex items-center gap-1.5">
                <RiArrowDownCircleLine className="size-4 text-text-error-primary" aria-hidden /> Expense
              </span>
            </SegmentedControlItem>
            <SegmentedControlItem id="income">
              <span className="inline-flex items-center gap-1.5">
                <RiArrowUpCircleLine className="size-4 text-state-success-text" aria-hidden /> Income
              </span>
            </SegmentedControlItem>
          </SegmentedControl>

          <div>
            <FieldLabel htmlFor="fund-amount">Amount (INR)</FieldLabel>
            <InputBase
              id="fund-amount"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              leadingAddon={<span className="ps-1 text-body-semibold text-text-secondary">₹</span>}
              value={formData.amount}
              onChange={(e) => patch({ amount: e.target.value })}
              placeholder="0"
              aria-invalid={Boolean(errors.amount) || undefined}
            />
            {errors.amount && <p className="mt-1 text-caption-1-regular text-text-error-primary">{errors.amount}</p>}
          </div>

          <div>
            <FieldLabel htmlFor="fund-reason">Reason / description</FieldLabel>
            <InputBase id="fund-reason" type="text" value={formData.reason} onChange={(e) => patch({ reason: e.target.value })} placeholder="What was this for?" aria-invalid={Boolean(errors.reason) || undefined} />
            {errors.reason && <p className="mt-1 text-caption-1-regular text-text-error-primary">{errors.reason}</p>}
          </div>

          <div>
            <FieldLabel htmlFor="fund-party">{isExpense ? "Vendor / payee" : "Source / sponsor"}</FieldLabel>
            <InputBase
              id="fund-party"
              type="text"
              value={formData.destination}
              onChange={(e) => patch({ destination: e.target.value })}
              placeholder={isExpense ? "Who was paid?" : "Where did it come from? (optional)"}
              aria-invalid={Boolean(errors.destination) || undefined}
            />
            {errors.destination && <p className="mt-1 text-caption-1-regular text-text-error-primary">{errors.destination}</p>}
          </div>

          <div>
            <FieldLabel htmlFor="fund-date">Date</FieldLabel>
            <InputBase id="fund-date" type="date" value={formData.date} onChange={(e) => patch({ date: e.target.value })} />
          </div>

          <div className="flex justify-end gap-2 border-t border-separator-border pt-4">
            <Button type="button" variant="ghost" onClick={onClose} disabled={processing}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" leadingIcon={processing ? Spinner : undefined} disabled={processing}>
              {processing ? "Saving…" : "Save entry"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
