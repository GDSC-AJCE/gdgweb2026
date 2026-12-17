"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, collectionGroup, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { Award, CalendarDays, ExternalLink, QrCode, Ticket } from "lucide-react";
import { SiteEmpty } from "@/components/site/States";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/firebase";

export interface MemberRegistration {
  id: string;
  eventId: string;
  eventTitle: string;
  eventSlug?: string;
  eventDate?: string;
  ticketId?: string;
  status?: string;
  checkedIn?: boolean;
  paymentStatus?: string;
  registeredAtMs: number;
}

export interface MemberCertificate {
  id: string;
  certificateId: string;
  eventTitle: string;
  templateName?: string;
  issueDate?: string;
  issuedAtMs: number;
}

function toMillis(ts: any): number {
  if (!ts) return 0;
  if (typeof ts?.toMillis === "function") return ts.toMillis();
  if (typeof ts?.seconds === "number") return ts.seconds * 1000;
  const parsed = Date.parse(String(ts));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatDate(ts: any, fallback?: string): string {
  if (fallback) return fallback;
  const ms = toMillis(ts);
  if (!ms) return "";
  return new Date(ms).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

interface ProfileActivityProps {
  uid: string;
  email?: string | null;
  mode: "tickets" | "certificates";
  onCountsChange?: (counts: { tickets: number; certificates: number }) => void;
}

/** Loads and displays a member's event tickets or verified certificates. */
export default function ProfileActivity({ uid, email, mode, onCountsChange }: ProfileActivityProps) {
  const [loading, setLoading] = useState(true);
  const [registrations, setRegistrations] = useState<MemberRegistration[]>([]);
  const [certificates, setCertificates] = useState<MemberCertificate[]>([]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      const normalizedEmail = email?.toLowerCase().trim() || "";

      // 1. Registrations & tickets across events/{eventId}/participants
      const regMap = new Map<string, any>();
      const addRegSnap = (snap: Awaited<ReturnType<typeof getDocs>>) => {
        snap.docs.forEach((d) => {
          const data = d.data() as Record<string, any>;
          const eventId = data.eventId || d.ref.parent.parent?.id || "";
          const key = `${eventId}:${d.id}`;
          if (!regMap.has(key)) regMap.set(key, { id: d.id, eventId, ...data });
        });
      };

      await Promise.allSettled([
        getDocs(query(collectionGroup(db, "participants"), where("userId", "==", uid))).then(addRegSnap),
        ...(normalizedEmail
          ? [getDocs(query(collectionGroup(db, "participants"), where("email", "==", normalizedEmail))).then(addRegSnap)]
          : []),
        ...(email && email !== normalizedEmail
          ? [getDocs(query(collectionGroup(db, "participants"), where("email", "==", email))).then(addRegSnap)]
          : []),
      ]);

      const rawRegs = Array.from(regMap.values());
      const uniqueEventIds = Array.from(new Set(rawRegs.map((r) => r.eventId).filter(Boolean)));
      const eventMeta = new Map<string, { title: string; slug?: string; date?: string }>();

      await Promise.allSettled(
        uniqueEventIds.map(async (eventId) => {
          const snap = await getDoc(doc(db, "events", eventId));
          if (snap.exists()) {
            const ev = snap.data() as Record<string, any>;
            eventMeta.set(eventId, {
              title: ev.title || ev.name || "GDG AJCE Event",
              slug: ev.slug || eventId,
              date: formatDate(ev.date || ev.startDate, typeof ev.date === "string" ? ev.date : undefined),
            });
          }
        })
      );

      const resolvedRegs: MemberRegistration[] = rawRegs
        .map((r) => {
          const meta = eventMeta.get(r.eventId);
          return {
            id: r.id,
            eventId: r.eventId,
            eventTitle: r.eventTitle || meta?.title || "GDG AJCE Event",
            eventSlug: r.eventSlug || meta?.slug,
            eventDate: meta?.date || formatDate(r.registeredAt),
            ticketId: r.ticketId,
            status: r.status || "confirmed",
            checkedIn: Boolean(r.checkedIn),
            paymentStatus: r.paymentStatus,
            registeredAtMs: toMillis(r.registeredAt),
          };
        })
        .sort((a, b) => b.registeredAtMs - a.registeredAtMs);

      // 2. Certificates across issuedCertificates, root certificates, and users/{uid}/certificates
      const certMap = new Map<string, any>();
      const addCertSnap = (snap: Awaited<ReturnType<typeof getDocs>>) => {
        snap.docs.forEach((d) => {
          const data = d.data() as Record<string, any>;
          const key = data.certificateId || d.id;
          if (!certMap.has(key)) certMap.set(key, { id: d.id, certificateId: key, ...data });
        });
      };

      await Promise.allSettled([
        getDocs(query(collectionGroup(db, "issuedCertificates"), where("userId", "==", uid))).then(addCertSnap),
        ...(normalizedEmail
          ? [
              getDocs(query(collectionGroup(db, "issuedCertificates"), where("recipientEmail", "==", normalizedEmail))).then(addCertSnap),
              getDocs(query(collection(db, "certificates"), where("recipientEmail", "==", normalizedEmail))).then(addCertSnap),
            ]
          : []),
        ...(email && email !== normalizedEmail
          ? [getDocs(query(collectionGroup(db, "issuedCertificates"), where("recipientEmail", "==", email))).then(addCertSnap)]
          : []),
        getDocs(collection(db, "users", uid, "certificates")).then(addCertSnap),
      ]);

      const resolvedCerts: MemberCertificate[] = Array.from(certMap.values())
        .map((c) => ({
          id: c.id,
          certificateId: c.certificateId || c.id,
          eventTitle: c.eventTitle || c.templateName || "GDG AJCE Certificate",
          templateName: c.templateName,
          issueDate: formatDate(c.issuedAt, c.issueDate) || "Verified",
          issuedAtMs: toMillis(c.issuedAt),
        }))
        .sort((a, b) => b.issuedAtMs - a.issuedAtMs);

      if (!cancelled) {
        setRegistrations(resolvedRegs);
        setCertificates(resolvedCerts);
        onCountsChange?.({ tickets: resolvedRegs.length, certificates: resolvedCerts.length });
        setLoading(false);
      }
    };

    load().catch((err) => {
      console.error("Failed to load member activity:", err);
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [uid, email]);

  if (loading) {
    return (
      <div className="site-card space-y-3 p-6 sm:p-8">
        <div className="h-6 w-44 animate-pulse rounded-lg bg-site-fill" />
        <div className="h-20 w-full animate-pulse rounded-2xl bg-site-wash" />
        <div className="h-20 w-full animate-pulse rounded-2xl bg-site-wash" />
      </div>
    );
  }

  if (mode === "tickets") {
    if (registrations.length === 0) {
      return (
        <div className="site-card p-6 sm:p-8">
          <SiteEmpty
            icon={Ticket}
            title="No event tickets yet"
            description="Register for a workshop, hackathon, or meetup to get your verifiable entry pass here."
            action={
              <Button variant="blue" size="square" asChild>
                <Link href="/programs">Browse events</Link>
              </Button>
            }
          />
        </div>
      );
    }

    return (
      <div className="site-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="site-title text-[28px] leading-tight">Tickets &amp; events</h2>
            <p className="mt-1 text-[15px] text-site-body">Your chapter registrations and QR entry passes.</p>
          </div>
          <Button variant="frame" size="square" asChild>
            <Link href="/programs">Explore events</Link>
          </Button>
        </div>

        <ul className="mt-6 space-y-3">
          {registrations.map((reg) => {
            const statusVariant = reg.checkedIn
              ? "tag-green"
              : reg.status === "cancelled" || reg.paymentStatus === "rejected"
                ? "tag-red"
                : reg.status === "waitlisted" || reg.paymentStatus === "pending"
                  ? "tag-yellow"
                  : "tag-blue";
            const statusLabel = reg.checkedIn
              ? "Checked in"
              : reg.paymentStatus === "pending"
                ? "Payment pending"
                : reg.status === "waitlisted"
                  ? "Waitlisted"
                  : reg.status === "cancelled"
                    ? "Cancelled"
                    : "Confirmed";

            return (
              <li
                key={`${reg.eventId}-${reg.id}`}
                className="flex flex-col justify-between gap-4 rounded-site-media border border-site-line bg-site-wash/55 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariant}>{statusLabel}</Badge>
                    {reg.eventDate && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-site-muted">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                        {reg.eventDate}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[16px] font-semibold text-site-ink">{reg.eventTitle}</p>
                  {reg.ticketId && (
                    <p className="font-mono text-[12px] text-site-muted">Ticket ID: {reg.ticketId}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {reg.ticketId && (
                    <Button variant="blue" size="square" asChild>
                      <Link href={`/verify/${encodeURIComponent(reg.ticketId)}`}>
                        <QrCode className="h-4 w-4" /> View pass
                      </Link>
                    </Button>
                  )}
                  {reg.eventSlug && (
                    <Button variant="frame" size="square" asChild>
                      <Link href={`/programs/${reg.eventSlug}`}>
                        Event <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (certificates.length === 0) {
    return (
      <div className="site-card p-6 sm:p-8">
        <SiteEmpty
          icon={Award}
          title="No certificates yet"
          description="Certificates issued for events and workshops you attend will appear here."
          action={
            <Button variant="blue" size="square" asChild>
              <Link href="/programs">Browse events</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="site-card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="site-title text-[28px] leading-tight">Verified certificates</h2>
          <p className="mt-1 text-[15px] text-site-body">Download, share, or verify your earned credentials.</p>
        </div>
        <Button variant="blue" size="square" asChild>
          <Link href="/profile/certificates">Open full gallery</Link>
        </Button>
      </div>

      <ul className="mt-6 space-y-3">
        {certificates.map((cert) => (
          <li
            key={cert.certificateId}
            className="flex flex-col justify-between gap-4 rounded-site-media border border-site-line bg-site-wash/55 p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="tag-green">Verified</Badge>
                {cert.issueDate && <span className="text-[12px] font-medium text-site-muted">{cert.issueDate}</span>}
              </div>
              <p className="truncate text-[16px] font-semibold text-site-ink">{cert.eventTitle}</p>
              <p className="font-mono text-[12px] text-site-muted">{cert.certificateId}</p>
            </div>
            <Button variant="frame" size="square" asChild>
              <Link href={`/verify/${encodeURIComponent(cert.certificateId)}`}>
                Verify <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
