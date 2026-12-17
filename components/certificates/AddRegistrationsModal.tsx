"use client";

import React, { useMemo, useState } from "react";
import { collection, doc, Timestamp, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/base/buttons/button";
import { InputBase } from "@/components/base/input/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui";
import { dialogSurface } from "@/components/admin/mail-studio/dialogs/surface";
import { FieldLabel, Spinner } from "@/components/admin/mail-studio/ui";
import { AdminTextArea } from "@/components/admin/controls";
import { cx } from "@/utils/cx";

type Mode = "individual" | "bulk";

interface NewRegistration {
  name: string;
  email: string;
  phoneNumber: string;
  department: string;
  graduationYear: string;
  college: string;
}

interface ParsedRow {
  line: number;
  data: NewRegistration;
  error?: string;
}

interface AddRegistrationsModalProps {
  eventId: string;
  eventTitle?: string;
  /** Emails already registered, lower-cased, so duplicates are skipped. */
  existingEmails: ReadonlySet<string>;
  open: boolean;
  onClose: () => void;
  onAdded: (count: number) => void;
}

const DEFAULT_COLLEGE = "Amal Jyothi College of Engineering";
const BATCH_LIMIT = 400; // Firestore allows 500 writes per batch
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COLUMNS = ["name", "email", "phone", "department", "year", "college"] as const;

const EMPTY_FORM: NewRegistration = { name: "", email: "", phoneNumber: "", department: "", graduationYear: "", college: DEFAULT_COLLEGE };

/** Minimal CSV/TSV line splitter that honours double-quoted fields. */
function splitLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (ch === delimiter && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += ch;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function parseBulk(raw: string, existing: ReadonlySet<string>): ParsedRow[] {
  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return [];
  const delimiter = lines[0].includes("\t") ? "\t" : ",";

  // Optional header row: first line mentions "email" and has no "@".
  const first = splitLine(lines[0], delimiter).map((c) => c.toLowerCase());
  const hasHeader = first.some((c) => c.includes("email")) && !lines[0].includes("@");
  const order: string[] = hasHeader
    ? first.map((h) => (h.includes("mail") ? "email" : h.includes("phone") || h.includes("mobile") ? "phone" : h.includes("dep") || h.includes("branch") ? "department" : h.includes("year") || h.includes("batch") ? "year" : h.includes("college") ? "college" : h.includes("name") ? "name" : ""))
    : [...COLUMNS];
  const body = hasHeader ? lines.slice(1) : lines;

  const seen = new Set<string>();
  return body.map((line, idx) => {
    const cells = splitLine(line, delimiter);
    const pick = (key: string) => {
      const at = order.indexOf(key);
      return at >= 0 ? (cells[at] ?? "") : "";
    };
    const data: NewRegistration = {
      name: pick("name"),
      email: pick("email").toLowerCase(),
      phoneNumber: pick("phone"),
      department: pick("department"),
      graduationYear: pick("year"),
      college: pick("college") || DEFAULT_COLLEGE,
    };
    const lineNo = idx + 1 + (hasHeader ? 1 : 0);
    let error: string | undefined;
    if (!data.name) error = "Missing name";
    else if (!EMAIL_RE.test(data.email)) error = "Invalid email";
    else if (existing.has(data.email)) error = "Already registered";
    else if (seen.has(data.email)) error = "Duplicate in this list";
    if (!error) seen.add(data.email);
    return { line: lineNo, data, error };
  });
}

export default function AddRegistrationsModal({ eventId, eventTitle, existingEmails, open, onClose, onAdded }: AddRegistrationsModalProps) {
  const [mode, setMode] = useState<Mode>("individual");
  const [form, setForm] = useState<NewRegistration>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [bulkText, setBulkText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const rows = useMemo(() => parseBulk(bulkText, existingEmails), [bulkText, existingEmails]);
  const valid = rows.filter((r) => !r.error);
  const invalid = rows.filter((r) => r.error);

  const reset = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setBulkText("");
    setSaveError(null);
  };

  const close = () => {
    if (saving) return;
    reset();
    onClose();
  };

  const write = async (people: NewRegistration[]) => {
    setSaving(true);
    setSaveError(null);
    try {
      for (let i = 0; i < people.length; i += BATCH_LIMIT) {
        const batch = writeBatch(db);
        for (const p of people.slice(i, i + BATCH_LIMIT)) {
          batch.set(doc(collection(db, "events", eventId, "participants")), {
            name: p.name.trim(),
            email: p.email.trim().toLowerCase(),
            phoneNumber: p.phoneNumber.trim(),
            college: p.college.trim(),
            department: p.department.trim(),
            graduationYear: p.graduationYear.trim(),
            userId: "manual",
            addedManually: true,
            registeredAt: Timestamp.now(),
            paymentStatus: "verified",
            checkedIn: false,
          });
        }
        await batch.commit();
      }
      onAdded(people.length);
      reset();
      onClose();
    } catch (err) {
      console.error("Error adding registrations:", err);
      setSaveError("Could not save. Check your permissions and try again.");
    } finally {
      setSaving(false);
    }
  };

  const submitIndividual = (e: React.FormEvent) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim()) return setFormError("Name is required");
    if (!EMAIL_RE.test(email)) return setFormError("Enter a valid email address");
    if (existingEmails.has(email)) return setFormError("This email is already registered");
    setFormError(null);
    void write([{ ...form, email }]);
  };

  const patch = (p: Partial<NewRegistration>) => setForm((f) => ({ ...f, ...p }));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className={cx(dialogSurface, "flex max-h-[88vh] max-w-xl flex-col gap-4 overflow-y-auto")}>
        <DialogHeader>
          <DialogTitle className="text-title-3-semibold text-text-primary">Add registrations</DialogTitle>
          <DialogDescription className="text-body-regular text-text-secondary">
            {eventTitle ? `Register people for ${eventTitle}.` : "Register people for this event."} They are marked as manually added and verified.
          </DialogDescription>
        </DialogHeader>

        <SegmentedControl
          aria-label="Registration type"
          selectedKeys={[mode]}
          onSelectionChange={(keys) => {
            const next = Array.from(keys)[0];
            if (next === "individual" || next === "bulk") setMode(next);
          }}
        >
          <SegmentedControlItem id="individual">Individual</SegmentedControlItem>
          <SegmentedControlItem id="bulk">Bulk</SegmentedControlItem>
        </SegmentedControl>

        {mode === "individual" ? (
          <form onSubmit={submitIndividual} noValidate className="space-y-3">
            <div>
              <FieldLabel htmlFor="reg-name">Full name</FieldLabel>
              <InputBase id="reg-name" type="text" value={form.name} onChange={(e) => patch({ name: e.target.value })} placeholder="Full name" />
            </div>
            <div>
              <FieldLabel htmlFor="reg-email">Email</FieldLabel>
              <InputBase id="reg-email" type="email" value={form.email} onChange={(e) => patch({ email: e.target.value })} placeholder="name@example.com" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="reg-phone">Phone</FieldLabel>
                <InputBase id="reg-phone" type="tel" value={form.phoneNumber} onChange={(e) => patch({ phoneNumber: e.target.value })} placeholder="+91…" />
              </div>
              <div>
                <FieldLabel htmlFor="reg-year">Graduation year</FieldLabel>
                <InputBase id="reg-year" type="text" value={form.graduationYear} onChange={(e) => patch({ graduationYear: e.target.value })} placeholder="2027" />
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="reg-dept">Department</FieldLabel>
              <InputBase id="reg-dept" type="text" value={form.department} onChange={(e) => patch({ department: e.target.value })} placeholder="CSE" />
            </div>
            <div>
              <FieldLabel htmlFor="reg-college">College</FieldLabel>
              <InputBase id="reg-college" type="text" value={form.college} onChange={(e) => patch({ college: e.target.value })} />
            </div>
            {(formError || saveError) && <p role="alert" className="text-caption-1-regular text-text-error-primary">{formError || saveError}</p>}
            <div className="flex justify-end gap-2 border-t border-separator-border pt-4">
              <Button type="button" variant="ghost" onClick={close} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="primary" leadingIcon={saving ? Spinner : undefined} disabled={saving}>{saving ? "Saving…" : "Add registration"}</Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <div>
              <FieldLabel htmlFor="reg-bulk">Paste rows</FieldLabel>
              <AdminTextArea
                id="reg-bulk"
                rows={6}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={"Name, Email, Phone, Department, Year, College\n(one person per line — paste from Sheets or Excel too)"}
                spellCheck={false}
                className="font-mono"
              />
              <p className="mt-1 text-caption-2-regular text-text-tertiary">
                Columns: name, email, phone, department, year, college. Only name and email are required. A header row is detected automatically.
              </p>
            </div>

            {rows.length > 0 && (
              <div className="rounded-2xl border border-separator-border">
                <div className="flex flex-wrap items-center gap-3 border-b border-separator-border px-3 py-2 text-caption-1-semibold">
                  <span className="text-text-primary">{valid.length} ready to add</span>
                  {invalid.length > 0 && <span className="text-text-error-primary">{invalid.length} skipped</span>}
                </div>
                <ul className="max-h-48 divide-y divide-separator-border overflow-y-auto">
                  {rows.map((r) => (
                    <li key={r.line} className="flex items-center justify-between gap-3 px-3 py-1.5 text-caption-1-regular">
                      <span className="min-w-0 truncate text-text-primary">
                        {r.data.name || "—"} <span className="text-text-tertiary">{r.data.email}</span>
                      </span>
                      <span className={cx("shrink-0", r.error ? "text-text-error-primary" : "text-state-success-text")}>
                        {r.error ?? "OK"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {saveError && <p role="alert" className="text-caption-1-regular text-text-error-primary">{saveError}</p>}
            <div className="flex justify-end gap-2 border-t border-separator-border pt-4">
              <Button type="button" variant="ghost" onClick={close} disabled={saving}>Cancel</Button>
              <Button type="button" variant="primary" leadingIcon={saving ? Spinner : undefined} disabled={saving || valid.length === 0} onClick={() => void write(valid.map((r) => r.data))}>
                {saving ? "Saving…" : valid.length > 0 ? `Add ${valid.length} registration${valid.length === 1 ? "" : "s"}` : "Add registrations"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
