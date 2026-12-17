import { formatDistanceToNow } from "date-fns";
import type { NotificationCenterItem } from "@/components/application/notification-center/notification-center";

/** Firestore Timestamp | {seconds} | ISO string | Date -> Date (or null). */
function toDate(v: any): Date | null {
  if (!v) return null;
  if (typeof v.toDate === "function") return v.toDate();
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000);
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

function ago(v: any): string {
  const d = toDate(v);
  return d ? formatDistanceToNow(d, { addSuffix: true }) : "";
}

function initials(name: string): string {
  const parts = name.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

function humanise(action: string): string {
  const text = action.replace(/[_-]+/g, " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Activity";
}

/**
 * Notifications are derived from real records only:
 *  - pending execom applications (unread, actionable)
 *  - the latest audit-log entries
 * Nothing is invented; with no records the notification centre shows its empty state.
 */
export function buildAdminNotifications(input: { applications: any[]; auditLogs: any[] }): NotificationCenterItem[] {
  const items: NotificationCenterItem[] = [];

  input.applications
    .filter((a) => (a.status || "pending") === "pending")
    .slice(0, 5)
    .forEach((a) => {
      const who = a.name || a.email || "A candidate";
      items.push({
        id: `app-${a.id}`,
        category: "mentions",
        group: "Recruitment",
        title: "New execom application",
        description: `${who} is waiting for review.`,
        timestamp: ago(a.submittedAt),
        unread: true,
        avatar: { initials: initials(String(who)), alt: String(who), src: a.photoURL || undefined },
        actions: [{ id: "review-app", label: "Review application", variant: "primary" }],
      });
    });

  input.auditLogs.slice(0, 5).forEach((l) => {
    items.push({
      id: `log-${l.id}`,
      category: "system",
      group: "Activity",
      title: humanise(String(l.action || "")),
      description: [l.performedBy, l.target, typeof l.details === "string" ? l.details : ""].filter(Boolean).join(" · "),
      timestamp: ago(l.timestamp),
      unread: false,
      status: "neutral",
    });
  });

  return items;
}
