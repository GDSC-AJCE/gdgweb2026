"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { RiExternalLinkLine, RiSearchLine, RiTeamLine, RiUserLine } from "@remixicon/react";
import { db } from "@/lib/firebase";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { InputBase } from "@/components/base/input/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui";
import { dialogSurface } from "@/components/admin/mail-studio/dialogs/surface";
import { EmptyState } from "@/components/admin/EmptyState";
import AddRegistrationsModal from "@/components/certificates/AddRegistrationsModal";
import { cx } from "@/utils/cx";

interface Registration {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  department?: string;
  college?: string;
  graduationYear?: string | number;
  registeredAt: Date | null;
  isTeam: boolean;
  teamName?: string;
  teamMembers: Array<{ name?: string; email?: string }>;
  paymentStatus?: string;
  paymentAmount?: number;
  paymentUtr?: string;
  checkedIn: boolean;
  responses: Array<[string, string]>;
}

interface EventRegistrationsDialogProps {
  event: { id: string; title?: string; attendees?: unknown[]; rsvps?: unknown[] } | null;
  onClose: () => void;
}

const PAYMENT_COLOR: Record<string, "lime" | "yellow" | "rose"> = {
  verified: "lime",
  pending_verification: "yellow",
  rejected: "rose",
};

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "object" && value !== null && "toDate" in value && typeof (value as { toDate: unknown }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate();
  }
  const d = new Date(value as string | number);
  return Number.isNaN(d.getTime()) ? null : d;
}

function text(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function normalise(id: string, raw: Record<string, unknown>): Registration {
  const responses = raw.customFormResponses && typeof raw.customFormResponses === "object"
    ? Object.entries(raw.customFormResponses as Record<string, unknown>)
        .map(([k, v]): [string, string] => [k, text(v)])
        .filter(([, v]) => v !== "")
    : [];
  return {
    id,
    name: text(raw.name) || "Unnamed",
    email: text(raw.email),
    phoneNumber: text(raw.phoneNumber) || undefined,
    department: text(raw.department) || undefined,
    college: text(raw.college) || undefined,
    graduationYear: (raw.graduationYear as string | number | undefined) || undefined,
    registeredAt: toDate(raw.registeredAt),
    isTeam: Boolean(raw.isTeamRegistration || raw.participationType === "team"),
    teamName: text(raw.teamName) || undefined,
    teamMembers: Array.isArray(raw.teamMembers) ? (raw.teamMembers as Array<{ name?: string; email?: string }>) : [],
    paymentStatus: text(raw.paymentStatus) || undefined,
    paymentAmount: typeof raw.paymentAmount === "number" ? raw.paymentAmount : undefined,
    paymentUtr: text(raw.paymentUtr) || undefined,
    checkedIn: Boolean(raw.checkedIn),
    responses,
  };
}

export default function EventRegistrationsDialog({ event, onClose }: EventRegistrationsDialogProps) {
  const eventId = event?.id;
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const existingEmails = useMemo(() => new Set(rows.map((r) => r.email.toLowerCase()).filter(Boolean)), [rows]);

  useEffect(() => {
    if (!eventId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setRows([]);
    setSearch("");
    setExpanded(null);
    (async () => {
      try {
        const snap = await getDocs(query(collection(db, "events", eventId, "participants"), orderBy("registeredAt", "desc")));
        if (cancelled) return;
        setRows(snap.docs.map((d) => normalise(d.id, d.data())));
      } catch (err) {
        console.error("Error loading event registrations:", err);
        if (!cancelled) setError("Could not load registrations. Check your permissions and try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [eventId, reloadKey]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => [r.name, r.email, r.phoneNumber, r.department, r.teamName].some((v) => v?.toLowerCase().includes(q)));
  }, [rows, search]);

  const teamCount = rows.filter((r) => r.isTeam).length;
  const pendingPayments = rows.filter((r) => r.paymentStatus === "pending_verification").length;

  return (
    <Dialog open={Boolean(event)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className={cx(dialogSurface, "flex max-h-[85vh] max-w-3xl flex-col gap-4")}>
        <DialogHeader>
          <DialogTitle className="text-title-3-semibold text-text-primary">Registrations</DialogTitle>
          <DialogDescription className="text-body-regular text-text-secondary">{event?.title}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <Chip color="blue" variant="caption">{rows.length} registered</Chip>
          {teamCount > 0 && <Chip color="purple" variant="caption">{teamCount} teams</Chip>}
          {pendingPayments > 0 && <Chip color="yellow" variant="caption">{pendingPayments} payments to verify</Chip>}
          <div className="ms-auto min-w-[14rem] flex-1 sm:flex-none">
            <InputBase leadingIcon={RiSearchLine} type="search" aria-label="Search registrations" placeholder="Search name, email, team…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-separator-border">
          {loading ? (
            <p className="p-8 text-center text-body-regular text-text-secondary">Loading registrations…</p>
          ) : error ? (
            <p className="p-8 text-center text-body-regular text-text-error-primary">{error}</p>
          ) : rows.length === 0 ? (
            <EmptyState title="No registrations yet" description="People who register on the public event page will appear here." />
          ) : filtered.length === 0 ? (
            <p className="p-8 text-center text-body-regular text-text-secondary">No registrations match “{search}”.</p>
          ) : (
            <ul className="divide-y divide-separator-border">
              {filtered.map((r) => {
                const isOpen = expanded === r.id;
                const hasMore = r.isTeam || r.responses.length > 0 || Boolean(r.paymentStatus);
                return (
                  <li key={r.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-background-secondary-default text-foreground-icon-secondary">
                        {r.isTeam ? <RiTeamLine className="size-4" aria-hidden /> : <RiUserLine className="size-4" aria-hidden />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-body-semibold text-text-primary">{r.name}</p>
                          {r.checkedIn && <Chip color="lime" variant="caption">Checked in</Chip>}
                          {r.paymentStatus && (
                            <Chip color={PAYMENT_COLOR[r.paymentStatus] ?? "neutral"} variant="caption">
                              {r.paymentStatus.replace(/_/g, " ")}
                            </Chip>
                          )}
                        </div>
                        <p className="truncate text-caption-1-regular text-text-secondary">{r.email}</p>
                        <p className="mt-0.5 text-caption-2-regular text-text-tertiary">
                          {[r.phoneNumber, r.department, r.graduationYear && `Batch ${r.graduationYear}`, r.college].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="text-caption-2-regular text-text-tertiary">
                          {r.registeredAt ? r.registeredAt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—"}
                        </span>
                        {hasMore && (
                          <Button type="button" variant="ghost" size="xs" onClick={() => setExpanded(isOpen ? null : r.id)} aria-expanded={isOpen}>
                            {isOpen ? "Hide details" : "Details"}
                          </Button>
                        )}
                      </div>
                    </div>

                    {isOpen && (
                      <dl className="mt-3 grid gap-2 rounded-xl bg-background-secondary-default p-3 text-caption-1-regular sm:grid-cols-2">
                        {r.isTeam && (
                          <div className="sm:col-span-2">
                            <dt className="text-text-tertiary">Team</dt>
                            <dd className="text-text-primary">
                              {r.teamName || "Unnamed team"} · {r.teamMembers.length + 1} members
                              {r.teamMembers.length > 0 && (
                                <span className="block text-text-secondary">
                                  {r.teamMembers.map((m) => [m.name, m.email].filter(Boolean).join(" ")).join("; ")}
                                </span>
                              )}
                            </dd>
                          </div>
                        )}
                        {r.paymentStatus && (
                          <div className="sm:col-span-2">
                            <dt className="text-text-tertiary">Payment</dt>
                            <dd className="text-text-primary">
                              {r.paymentAmount !== undefined ? `₹${r.paymentAmount}` : "—"}
                              {r.paymentUtr && <span className="text-text-secondary"> · UTR {r.paymentUtr}</span>}
                            </dd>
                          </div>
                        )}
                        {r.responses.map(([question, answer]) => (
                          <div key={question}>
                            <dt className="text-text-tertiary">{question}</dt>
                            <dd className="break-words text-text-primary">{answer}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-separator-border pt-3">
          {eventId && (
            <Link
              href={`/core/events/${eventId}?tab=participants`}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-body-semibold text-text-primary hover:bg-background-secondary-hover"
            >
              Open full manager <RiExternalLinkLine className="size-4" aria-hidden />
            </Link>
          )}
          <Button type="button" variant="secondary" onClick={() => setIsAdding(true)}>Add registrations</Button>
          <Button type="button" variant="primary" onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
      {eventId && (
        <AddRegistrationsModal
          eventId={eventId}
          eventTitle={event?.title}
          open={isAdding}
          existingEmails={existingEmails}
          onClose={() => setIsAdding(false)}
          onAdded={() => setReloadKey((k) => k + 1)}
        />
      )}
    </Dialog>
  );
}
