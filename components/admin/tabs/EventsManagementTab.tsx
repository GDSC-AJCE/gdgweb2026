"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Plus,
  Edit2,
  Trash2,
  Users,
  Eye,
  Download,
  ExternalLink,
  Clock,
  MapPin,
  Search,
  Bell,
  Mail,
  ChevronLeft,
  ChevronRight,
  Grid,
  List,
  Check,
  Share2,
  Send,
  CalendarPlus,
  Info,
  X,
  Sparkles,
  Link2,
  Video,
  Award,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { syncFromGDGCommunity } from "@/lib/bevySync";
import { doc, getDoc, getDocs, deleteDoc, addDoc, collection, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import * as XLSX from "xlsx";
import Link from "next/link";
import CreativeEventPoster from "@/components/programs/CreativeEventPoster";
import EventsDataTable from "../events/EventsDataTable";
import EventRegistrationsDialog from "../events/EventRegistrationsDialog";
import { Tag, TagGroup } from "@/components/base/tag-group/tag-group";
import { Input } from "@/components/ui/Input";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { IconButton } from "@/components/base/buttons/icon-button";
import { NativeSelect, AdminTextArea } from "@/components/admin/controls";

interface EventsManagementTabProps {
  events: any[];
  onRefresh: () => void;
  onOpenCreateModal: () => void;
  onOpenEditModal: (event: any) => void;
  adminName?: string;
  theme?: "light" | "dark";
  onNavigateTab?: (tab: any) => void;
  initialViewMode?: "calendar" | "cards" | "table";
  defaultView?: "calendar" | "cards" | "table";
}

// Color palettes for event badges matching BoardUI reference image
const EVENT_COLOR_PALETTES_DARK = [
  {
    bg: "bg-emerald-950/80 hover:bg-emerald-900/90",
    text: "text-emerald-400",
    border: "border-emerald-800/60",
    dot: "bg-emerald-400",
  },
  {
    bg: "bg-rose-950/80 hover:bg-rose-900/90",
    text: "text-rose-400",
    border: "border-rose-800/60",
    dot: "bg-rose-400",
  },
  {
    bg: "bg-purple-950/80 hover:bg-purple-900/90",
    text: "text-purple-300",
    border: "border-purple-800/60",
    dot: "bg-purple-400",
  },
  {
    bg: "bg-blue-950/80 hover:bg-blue-900/90",
    text: "text-blue-300",
    border: "border-blue-800/60",
    dot: "bg-blue-400",
  },
  {
    bg: "bg-teal-950/80 hover:bg-teal-900/90",
    text: "text-teal-300",
    border: "border-teal-800/60",
    dot: "bg-teal-400",
  },
];

const EVENT_COLOR_PALETTES_LIGHT = [
  {
    bg: "bg-emerald-50 hover:bg-emerald-100",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  {
    bg: "bg-rose-50 hover:bg-rose-100",
    text: "text-rose-700",
    border: "border-rose-200",
    dot: "bg-rose-500",
  },
  {
    bg: "bg-purple-50 hover:bg-purple-100",
    text: "text-purple-700",
    border: "border-purple-200",
    dot: "bg-purple-500",
  },
  {
    bg: "bg-blue-50 hover:bg-blue-100",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  {
    bg: "bg-teal-50 hover:bg-teal-100",
    text: "text-teal-700",
    border: "border-teal-200",
    dot: "bg-teal-500",
  },
];

// Helper to detect if an item is a meeting, activity, or event
function getItemType(item: any): "meeting" | "activity" | "event" {
  const cat = (item.category || "").toLowerCase();
  const title = (item.title || "").toLowerCase();
  const desc = (item.description || "").toLowerCase();
  const loc = (item.location || "").toLowerCase();

  if (
    item.isMeeting ||
    cat === "meeting" ||
    cat === "execom_call" ||
    cat === "meetup" ||
    title.includes("meeting") ||
    title.includes("sync") ||
    title.includes("call") ||
    title.includes("interview") ||
    loc.includes("meet.google.com") ||
    loc.includes("zoom") ||
    item.meetingLink
  ) {
    return "meeting";
  }

  if (
    cat === "activity" ||
    cat === "workshop" ||
    cat === "hackathon" ||
    cat === "studyjam" ||
    cat === "competition" ||
    title.includes("activity") ||
    title.includes("workshop") ||
    title.includes("hackathon") ||
    title.includes("challenge") ||
    desc.includes("activity")
  ) {
    return "activity";
  }

  return "event";
}

// Robust date parser that handles Timestamps, ISO strings, and local dates safely
function parseEventDate(val: any): Date | null {
  if (!val) return null;
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  if (typeof val?.toDate === "function") {
    try {
      const d = val.toDate();
      return isNaN(d.getTime()) ? null : d;
    } catch {
      // ignore
    }
  }
  if (typeof val?.seconds === "number") {
    const d = new Date(val.seconds * 1000);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
    if (dateMatch) {
      const y = parseInt(dateMatch[1], 10);
      const m = parseInt(dateMatch[2], 10) - 1;
      const d = parseInt(dateMatch[3], 10);
      return new Date(y, m, d);
    }
    const parsed = new Date(trimmed);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  if (typeof val === "number") {
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

// Helper to pick consistent color palette for an event, meeting, or activity
function getEventColor(event: any, isDark: boolean = true) {
  const itemType = getItemType(event);

  if (itemType === "meeting") {
    return isDark
      ? {
          bg: "bg-purple-950/80 hover:bg-purple-900/90",
          text: "text-purple-300",
          border: "border-purple-800/70",
          dot: "bg-purple-400",
        }
      : {
          bg: "bg-purple-50 hover:bg-purple-100",
          text: "text-purple-700",
          border: "border-purple-200",
          dot: "bg-purple-500",
        };
  }

  if (itemType === "activity") {
    return isDark
      ? {
          bg: "bg-emerald-950/80 hover:bg-emerald-900/90",
          text: "text-emerald-300",
          border: "border-emerald-800/70",
          dot: "bg-emerald-400",
        }
      : {
          bg: "bg-emerald-50 hover:bg-emerald-100",
          text: "text-emerald-700",
          border: "border-emerald-200",
          dot: "bg-emerald-500",
        };
  }

  const str = (event.title || "") + (event.category || "") + (event.id || "");
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palettes = isDark ? EVENT_COLOR_PALETTES_DARK : EVENT_COLOR_PALETTES_LIGHT;
  const index = Math.abs(hash) % palettes.length;
  return palettes[index];
}

// Helper to generate Google Calendar Web Intent URL
function getGoogleCalendarUrl(event: any) {
  const title = encodeURIComponent(event.title || "GDG AJCE Event");
  const details = encodeURIComponent(
    `${event.description || "Organized by Google Developer Groups on Campus AJCE."}\n\nCategory: ${event.category || "Workshop"}\nVenue: ${event.location || "Amal Jyothi College of Engineering"}`
  );
  const location = encodeURIComponent(
    event.location || "Amal Jyothi College of Engineering, Koovappally, Kerala"
  );

  let startIso = "";
  let endIso = "";

  try {
    const eventDate = event.date ? new Date(event.date) : new Date();
    const timeStr = event.time || "10:00";
    const [hours, minutes] = timeStr.split(":").map(Number);
    if (!isNaN(hours)) eventDate.setHours(hours, minutes || 0, 0);

    const endDate = new Date(eventDate.getTime() + 2 * 60 * 60 * 1000); // 2 hrs

    const formatGcalDate = (d: Date) =>
      d.toISOString().replace(/-|:|\.\d\d\d/g, "");

    startIso = formatGcalDate(eventDate);
    endIso = formatGcalDate(endDate);
  } catch {
    const now = new Date();
    startIso = now.toISOString().replace(/-|:|\.\d\d\d/g, "");
    endIso = new Date(now.getTime() + 2 * 60 * 60 * 1000)
      .toISOString()
      .replace(/-|:|\.\d\d\d/g, "");
  }

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startIso}/${endIso}&details=${details}&location=${location}`;
}

// Helper to trigger direct client-side .ICS download
function downloadIcsFile(event: any) {
  try {
    const d = event.date ? new Date(event.date) : new Date();
    const [h, m] = (event.time || "10:00").split(":").map(Number);
    if (!isNaN(h)) d.setHours(h, m || 0, 0);
    const end = new Date(d.getTime() + 2 * 60 * 60 * 1000);

    const formatIcs = (date: Date) =>
      date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//GDG on Campus AJCE//Events//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${event.id || Date.now()}@gdgajce.org`,
      `DTSTAMP:${formatIcs(new Date())}`,
      `DTSTART:${formatIcs(d)}`,
      `DTEND:${formatIcs(end)}`,
      `SUMMARY:${(event.title || "GDG Event").replace(/\n/g, " ")}`,
      `DESCRIPTION:${(event.description || "Organized by GDG on Campus AJCE").replace(/\n/g, "\\n")}`,
      `LOCATION:${(event.location || "Amal Jyothi College of Engineering").replace(/\n/g, " ")}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob(["\ufeff" + icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(event.title || "event").toLowerCase().replace(/[^a-z0-9]/g, "_")}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Failed to download ICS:", err);
    alert("Could not generate calendar file.");
  }
}

export default function EventsManagementTab({
  events,
  onRefresh,
  onOpenCreateModal,
  onOpenEditModal,
  adminName = "Admin",
  theme = "light",
  onNavigateTab,
  initialViewMode,
  defaultView = "calendar",
}: EventsManagementTabProps) {
  const isDark = theme === "dark";
  const activeInitialMode = initialViewMode || defaultView || "calendar";
  // View mode: calendar (Month Grid) vs cards (Visual Posters) vs table (BoardUI TanStack Data Table)
  const [viewMode, setViewMode] = useState<"calendar" | "cards" | "table">(activeInitialMode);

  useEffect(() => {
    const mode = initialViewMode || defaultView;
    if (mode) {
      setViewMode(mode);
    }
  }, [initialViewMode, defaultView]);

  // Filter & Search
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("all");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Calendar State (defaults to current month/year)
  const [currentDate, setCurrentDate] = useState(() => new Date());

  // Modals state
  const router = useRouter();
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [registrationsEvent, setRegistrationsEvent] = useState<any | null>(null);
  const [isNotifyCoreOpen, setIsNotifyCoreOpen] = useState(false);
  const [notifyTargetEvent, setNotifyTargetEvent] = useState<any | null>(null);
  const [customNotifyMessage, setCustomNotifyMessage] = useState("");
  const [isSendingNotification, setIsSendingNotification] = useState(false);
  const [notifySuccessMsg, setNotifySuccessMsg] = useState<string | null>(null);

  const [isGCalModalOpen, setIsGCalModalOpen] = useState(false);
  const [isSyncingBevy, setIsSyncingBevy] = useState(false);
  const [isNotificationBellOpen, setIsNotificationBellOpen] = useState(false);
  const [copiedIcsUrl, setCopiedIcsUrl] = useState(false);
  const bellRef = React.useRef<HTMLDivElement>(null);

  const handleBevySync = async () => {
    if (isSyncingBevy) return;
    setIsSyncingBevy(true);
    try {
      const summary = await syncFromGDGCommunity();
      toast.success(
        `Synced ${summary.totalEvents} events from GDG Community (${summary.created} new, ${summary.updated} updated).`
      );
      onRefresh();
    } catch (error: any) {
      console.error("GDG Community sync failed:", error);
      toast.error(error?.message || "Failed to sync from gdg.community.dev.");
    } finally {
      setIsSyncingBevy(false);
    }
  };

  // Close event notification bell on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setIsNotificationBellOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsNotificationBellOpen(false);
    }
    if (isNotificationBellOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isNotificationBellOpen]);

  // Additional meetings and activities loaded from settings/execomSchedule
  const [scheduledMeetings, setScheduledMeetings] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    const fetchScheduledMeetings = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "execomSchedule"));
        if (snap.exists() && snap.data()?.days && isMounted) {
          const daysList = snap.data().days as any[];
          const meetingEvents: any[] = [];
          daysList.forEach((day: any) => {
            if (!day.date) return;
            const firstPanel = day.panels?.[0];
            const panelNames = (day.panels || []).map((p: any) => p.name).join(", ");
            meetingEvents.push({
              id: `sched-meeting-${day.id || Math.random().toString(36).slice(2)}`,
              title: day.sessionName ? `Meeting: ${day.sessionName}` : "Execom Meeting / Sync",
              date: day.date,
              time: firstPanel?.startTime || "14:00",
              category: "meeting",
              isMeeting: true,
              location: firstPanel?.meetingLink ? "Google Meet" : "Campus Conference Hall",
              meetingLink: firstPanel?.meetingLink || "https://meet.google.com",
              description: `Official chapter meeting or interview review session. Panels: ${panelNames || "General Execom"}.`,
              attendees: (day.panels || []).flatMap((p: any) => p.slots || []),
            });
          });
          setScheduledMeetings(meetingEvents);
        }
      } catch (err) {
        console.warn("Could not load execom schedule meetings:", err);
      }
    };

    fetchScheduledMeetings();
    return () => {
      isMounted = false;
    };
  }, []);

  // Merge events with scheduled meetings and activities
  const allCalendarEvents = useMemo(() => {
    const existingIds = new Set(events.map((e) => e.id));
    const extra = scheduledMeetings.filter((m) => !existingIds.has(m.id));
    return [...events, ...extra];
  }, [events, scheduledMeetings]);

  // Month navigation helpers
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth(); // 0 - 11

  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const monthYearLabel = `${monthName} ${currentYear}`;

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Calendar Grid Days Calculation
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun, 1 = Mon, ...
    const totalDaysInMonth = lastDayOfMonth.getDate();

    // Days from previous month
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    const days: Array<{
      date: Date;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      events: any[];
    }> = [];

    // Fill leading days from previous month
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1, prevMonthLastDay - i);
      days.push({
        date: d,
        dayNumber: prevMonthLastDay - i,
        isCurrentMonth: false,
        isToday: false,
        events: [],
      });
    }

    const today = new Date();
    const isTodayDate = (d: Date) =>
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();

    // Fill current month days
    for (let i = 1; i <= totalDaysInMonth; i++) {
      const d = new Date(currentYear, currentMonth, i);
      days.push({
        date: d,
        dayNumber: i,
        isCurrentMonth: true,
        isToday: isTodayDate(d),
        events: [],
      });
    }

    // Fill trailing days to complete a multiple of 7 (target 35 or 42 cells for uniform rectangular layout)
    const targetLength = days.length <= 35 ? 35 : 42;
    const remainingCells = targetLength - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      const d = new Date(currentYear, currentMonth + 1, i);
      days.push({
        date: d,
        dayNumber: i,
        isCurrentMonth: false,
        isToday: false,
        events: [],
      });
    }

    // Map all events, meetings, and activities into calendar days using robust date parsing
    allCalendarEvents.forEach((ev) => {
      const evDate = parseEventDate(ev.date || ev.startDate || ev.sessionDate || ev.scheduledAt);
      if (!evDate) return;

      days.forEach((cell) => {
        if (
          cell.date.getFullYear() === evDate.getFullYear() &&
          cell.date.getMonth() === evDate.getMonth() &&
          cell.date.getDate() === evDate.getDate()
        ) {
          cell.events.push(ev);
        }
      });
    });

    return days;
  }, [currentYear, currentMonth, allCalendarEvents]);

  // Filtered events for cards view
  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      const matchesSearch =
        (e.title || "").toLowerCase().includes(search.toLowerCase()) ||
        (e.location || "").toLowerCase().includes(search.toLowerCase()) ||
        (e.category || "").toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;

      const eventDate = e.date ? new Date(e.date) : null;
      const now = new Date();

      if (filter === "upcoming") return eventDate && eventDate >= now;
      if (filter === "past") return eventDate && eventDate < now;
      return true;
    });
  }, [events, search, filter]);

  // Upcoming events count for notification badge
  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return events
      .filter((e) => e.date && new Date(e.date) >= now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [events]);
  const upcomingEventsCount = upcomingEvents.length;

  const handleDelete = async (event: any) => {
    if (!confirm(`Are you sure you want to delete "${event.title}"?`)) return;
    setDeletingId(event.id);

    try {
      await deleteDoc(doc(db, "events", event.id));
      try {
        await addDoc(collection(db, "auditLogs"), {
          action: "EVENT_DELETE",
          performedBy: adminName,
          target: event.title,
          details: `Deleted event: ${event.title}`,
          timestamp: Timestamp.now(),
        });
      } catch (e) {}

      if (selectedEvent?.id === event.id) {
        setSelectedEvent(null);
      }

      onRefresh();
    } catch (err) {
      console.error("Error deleting event:", err);
      alert("Failed to delete event.");
    } finally {
      setDeletingId(null);
    }
  };

  const exportAttendees = async (event: any) => {
    let attendees = event.attendees || event.rsvps || [];
    if (attendees.length === 0 && event.id) {
      try {
        const snap = await getDocs(collection(db, "events", event.id, "participants"));
        attendees = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      } catch (err) {
        console.error("Failed to fetch participants for export:", err);
      }
    }
    if (attendees.length === 0) {
      toast.info("No registered attendees for this event yet.");
      return;
    }

    const data = attendees.map((a: any, i: number) => ({
      "No.": i + 1,
      Name: a.name || a.displayName || "Unknown",
      Email: a.email || "",
      Department: a.department || a.dept || "",
      "Phone / WhatsApp": a.phone || a.phoneNumber || "",
      "Registered At": a.registeredAt?.toDate
        ? a.registeredAt.toDate().toISOString()
        : a.registeredAt || "",
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendees");
    XLSX.writeFile(
      wb,
      `${(event.title || "event").replace(/[^a-zA-Z0-9]/g, "_")}_attendees.xlsx`
    );
  };

  // Dispatch email notification to core team
  const handleSendCoreNotification = async () => {
    if (!notifyTargetEvent) return;
    setIsSendingNotification(true);
    setNotifySuccessMsg(null);

    try {
      const res = await fetch("/api/events/notify-core", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: notifyTargetEvent,
          customMessage: customNotifyMessage,
          adminName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to dispatch email notification");
      }

      setNotifySuccessMsg(
        `Notification successfully delivered to ${data.recipientCount} core members!`
      );
      setCustomNotifyMessage("");
      setTimeout(() => {
        setIsNotifyCoreOpen(false);
        setNotifySuccessMsg(null);
      }, 2500);
    } catch (err: any) {
      alert(err.message || "Failed to notify core members.");
    } finally {
      setIsSendingNotification(false);
    }
  };

  const copyIcsSubscriptionUrl = () => {
    const url = `${window.location.origin}/api/events/calendar.ics`;
    navigator.clipboard.writeText(url);
    setCopiedIcsUrl(true);
    setTimeout(() => setCopiedIcsUrl(false), 2000);
  };

  return (
    <div className={`space-y-6 select-none font-sans text-text-primary`}>
      {/* ======================================================== */}
      {/* BOARDUI TOP TOOLBAR & CONTROLS */}
      {/* ======================================================== */}
      <div className={`rounded-3xl p-5 shadow-xs border transition-colors bg-background-primary-default border-separator-border/80`}>
        {/* ROW 1: TITLE & TOP ACTIONS */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Title & Quick Stats */}
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className={`text-2xl font-bold tracking-tight text-text-primary`}>
                {viewMode === "calendar" ? "Events Calendar" : "Manage Events"}
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-mono transition-colors bg-background-secondary-default border-separator-border text-text-secondary`}>
                {events.length} total events
              </span>
            </div>
            <p className={`text-xs mt-1 text-text-secondary`}>
              {viewMode === "calendar"
                ? "Monthly schedule, synchronized meetings, and Google Calendar integration."
                : "Search, filter, inspect attendee registrations, and manage event details."}
            </p>
          </div>

          {/* Right: Top Row Action Bar */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap sm:flex-nowrap">
            {/* Notification Bell with red badge */}
            <div className="relative" ref={bellRef}>
              <IconButton
                type="button"
                icon={Bell}
                size="medium"
                aria-label={upcomingEventsCount > 0 ? `Upcoming events, ${upcomingEventsCount} scheduled` : "Upcoming events"}
                aria-haspopup="dialog"
                aria-expanded={isNotificationBellOpen}
                onClick={() => setIsNotificationBellOpen((open) => !open)}
                title="Upcoming events"
              />
              {upcomingEventsCount > 0 && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-text-primary px-1 text-[10px] font-semibold leading-none text-background-primary-default ring-2 ring-background-primary-default"
                >
                  {upcomingEventsCount > 9 ? "9+" : upcomingEventsCount}
                </span>
              )}

              <AnimatePresence>
                {isNotificationBellOpen && (
                  <motion.div
                    role="dialog"
                    aria-label="Upcoming events"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] origin-top-right rounded-2xl border border-separator-border bg-background-primary-default p-3 text-text-primary shadow-xl"
                  >
                    <div className="mb-2 flex items-center justify-between px-1">
                      <h4 className="text-body-semibold text-text-primary">Upcoming events</h4>
                      <span className="text-caption-2-regular text-text-tertiary">{upcomingEventsCount} scheduled</span>
                    </div>

                    <ul className="max-h-72 space-y-1 overflow-y-auto">
                      {upcomingEvents.slice(0, 5).map((ev) => (
                        <li key={ev.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEvent(ev);
                              setIsNotificationBellOpen(false);
                            }}
                            className="w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-background-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-text-primary"
                          >
                            <span className="block truncate text-caption-1-semibold text-text-primary">{ev.title}</span>
                            <span className="mt-0.5 block text-caption-2-regular text-text-secondary">
                              {new Date(ev.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                              {ev.time ? ` · ${ev.time}` : ""}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    {upcomingEvents.length === 0 && (
                      <p className="px-3 py-6 text-center text-caption-1-regular text-text-tertiary">No upcoming events scheduled.</p>
                    )}
                    {upcomingEvents.length > 5 && (
                      <p className="mt-2 border-t border-separator-border px-1 pt-2 text-caption-2-regular text-text-tertiary">
                        +{upcomingEvents.length - 5} more in the list view
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mail / Envelope Icon - Broadcast to Core Members */}
            <IconButton type="button" icon={Mail} size="medium" aria-label="Send Notification to Core Members" onClick={() => {
                const upcoming = events.find(
                  (e) => e.date && new Date(e.date) >= new Date()
                );
                setNotifyTargetEvent(upcoming || events[0] || null);
                setIsNotifyCoreOpen(true);
              }} title="Send Notification to Core Members" />

            {/* GDG Community (Bevy) Sync Button */}
            <Button
              type="button"
              variant="secondary"
              size="small"
              leadingIcon={RefreshCw}
              className="whitespace-nowrap"
              disabled={isSyncingBevy}
              onClick={handleBevySync}
              title="Sync public events, chapter overview, and sponsors from gdg.community.dev"
            >
              {isSyncingBevy ? "Syncing..." : "Sync Bevy"}
            </Button>

            {/* Google Calendar Sync Button */}
            <Button type="button" variant="secondary" size="small" leadingIcon={CalendarPlus} className="whitespace-nowrap" onClick={() => setIsGCalModalOpen(true)} title="Sync & Connect Google Calendar">
Google Calendar
</Button>

            {/* + New Event Button (BoardUI Blue Accent) */}
            <Button type="button" variant="primary" size="small" leadingIcon={Plus} className="whitespace-nowrap" onClick={onOpenCreateModal}>
New event
</Button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* ROW 2: VIEW MODES, CONTROLS & FILTERS                    */}
        {/* ======================================================== */}
        <div className={`pt-4 mt-4 border-t flex flex-col md:flex-row md:items-center justify-between gap-3.5 border-separator-border`}>
          {/* Left Side: Month Navigator (Calendar) OR Search & Filters (Cards/Table) */}
          {viewMode === "calendar" ? (
            <div className="flex items-center">
              {/* Month Navigator Capsule: < [Month Year] > */}
              <div className={`flex items-center rounded-xl border px-1 py-1 bg-background-secondary-default border-separator-border`}>
                <IconButton type="button" icon={ChevronLeft} size="medium" aria-label="Previous Month" onClick={prevMonth} title="Previous Month" />
                <button type="button"
                  onClick={goToToday}
                  className={`px-3 py-1 text-xs font-semibold transition cursor-pointer text-text-secondary hover:text-text-primary`}
                  title="Jump to Today"
                >
                  {monthYearLabel}
                </button>
                <IconButton type="button" icon={ChevronRight} size="medium" aria-label="Next Month" onClick={nextMonth} title="Next Month" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-tertiary`} />
                <Input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events, venues..."
                  className={`pl-9 h-9 w-full rounded-xl text-xs bg-background-primary-default border-separator-border text-text-primary placeholder:text-text-placeholder`}
                />
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-0.5 sm:pb-0">
                <TagGroup
                  aria-label="Filter events by status"
                  selectionMode="single"
                  selectedKeys={new Set([filter])}
                  onSelectionChange={(keys) => {
                    const next = Array.from(keys)[0] as "all" | "upcoming" | "past" | undefined;
                    if (next) setFilter(next);
                  }}
                  disallowEmptySelection
                  size="small"
                >
                  <Tag id="all" color="neutral">All Events</Tag>
                  <Tag id="upcoming" color="lime">Upcoming</Tag>
                  <Tag id="past" color="soft">Concluded</Tag>
                </TagGroup>
              </div>
            </div>
          )}

          {/* Right Side: View Mode Sub-Tabs */}
          <div className="flex items-center justify-start md:justify-end overflow-x-auto pb-0.5 md:pb-0">
            {/* Sub-Tabs: Manage Events (Cards) | Data Table (List) | Calendar | Certificates */}
            <div className={`flex items-center p-1 rounded-xl border shrink-0 bg-background-secondary-default border-separator-border`}>
              <button
                type="button"
                onClick={() => {
                  setViewMode("cards");
                  onNavigateTab?.("events");
                }}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  viewMode === "cards"
                    ?"bg-background-primary-default text-text-primary shadow-xs border border-separator-border/60 dark:shadow-xs"
                    :"text-text-secondary hover:text-text-primary"
                }`}
                title="Manage Events Cards & Posters"
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewMode("table");
                  onNavigateTab?.("events-list");
                }}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  viewMode === "table"
                    ?"bg-background-primary-default text-text-primary shadow-xs border border-separator-border/60 dark:shadow-xs"
                    :"text-text-secondary hover:text-text-primary"
                }`}
                title="BoardUI TanStack Data Table"
              >
                <List className="w-3.5 h-3.5" />
                <span>Data Table</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewMode("calendar");
                  onNavigateTab?.("calendar");
                }}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  viewMode === "calendar"
                    ?"bg-background-primary-default text-text-primary shadow-xs border border-separator-border/60 dark:shadow-xs"
                    :"text-text-secondary hover:text-text-primary"
                }`}
                title="Month Calendar Schedule"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Calendar</span>
              </button>

              {onNavigateTab && (
                <Button type="button" variant="ghost" size="xs" leadingIcon={Award} className="hidden whitespace-nowrap" onClick={() => onNavigateTab("certificates")} title="Issue & Manage Certificates">
Certificates
</Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* VIEW 1: BOARDUI MONTH GRID (EXACT REFERENCE DESIGN)      */}
      {/* ======================================================== */}
      {viewMode === "calendar" && (
        <div className="space-y-3">
          {/* Calendar Category Legend & Status Indicator */}
          <div className="flex items-center justify-between flex-wrap gap-2 px-1">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span className={`text-[11px] font-bold uppercase tracking-wider text-text-tertiary`}>
                Legend:
              </span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/60 dark:border-purple-800/60 dark:text-purple-300`}>
                <Video className="w-3.5 h-3.5 text-purple-500" />
                <span>Meetings & Syncs</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/60 dark:text-emerald-300`}>
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                <span>Activities & Workshops</span>
              </span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950/60 dark:border-blue-800/60 dark:text-blue-300`}>
                <CalendarIcon className="w-3.5 h-3.5 text-blue-500" />
                <span>Chapter Events</span>
              </span>
            </div>

            <span className={`text-[11px] font-mono text-text-secondary`}>
              {allCalendarEvents.length} total scheduled
            </span>
          </div>

          {/* Day of Week Headers - Exactly 7 Columns matching the grid */}
          <div className="grid grid-cols-7 gap-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className={`text-center py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors border bg-background-secondary-default text-text-secondary border-separator-border/60`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Month Days Grid */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((cell, idx) => {
              const hasEvents = cell.events.length > 0;
              const displayEvents = cell.events.slice(0, 3);
              const overflowCount = cell.events.length - 3;

              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (hasEvents) {
                      setSelectedEvent(cell.events[0]);
                    } else {
                      onOpenCreateModal();
                    }
                  }}
                  className={`min-h-[125px] rounded-2xl p-2.5 flex flex-col justify-start transition-all cursor-pointer group border ${
                    cell.isCurrentMonth
                      ?"bg-background-primary-default border-separator-border/90 hover:border-slate-400 shadow-2xs hover:shadow-md dark:hover:border-zinc-600 dark:hover:shadow-md"
                      :"bg-background-secondary-default/60 border-separator-border/50 opacity-40 hover:opacity-75 dark:opacity-40 dark:hover:opacity-75"
                  }`}
                >
                  {/* Top Bar: Uniform Date Number Badge & Month Indicator */}
                  <div className="flex items-center justify-between w-full mb-1.5 pb-1 border-b border-zinc-700/15 dark:border-zinc-800/60">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold transition-all ${
                          cell.isToday
                            ? "bg-blue-600 text-white shadow-xs ring-2 ring-blue-400/40"
                            : cell.isCurrentMonth
                              ?"text-text-primary group-hover:bg-background-secondary-hover"
                              :"text-text-tertiary"
                        }`}
                      >
                        {cell.dayNumber}
                      </span>

                      {/* Display month tag on the 1st day of the month */}
                      {cell.dayNumber === 1 && (
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                          cell.isCurrentMonth
                            ?"bg-background-tertiary-default text-text-secondary"
                            :"bg-background-secondary-default text-text-tertiary"
                        }`}>
                          {cell.date.toLocaleString("default", { month: "short" })}
                        </span>
                      )}
                    </div>

                    {/* Quick Add indicator on hover for current month days */}
                    {cell.isCurrentMonth && (
                      <span
                        className={`opacity-0 group-hover:opacity-100 transition text-xs font-bold px-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-background-tertiary-hover`}
                        title="Add Event or Meeting"
                      >
                        +
                      </span>
                    )}
                  </div>

                  {/* Event Badges List - Top-aligned vertical stack */}
                  <div className="space-y-1.5 w-full flex-1">
                    {displayEvents.map((ev: any) => {
                      const itemType = getItemType(ev);
                      const palette = getEventColor(ev, isDark);
                      const timeStr = ev.time || "10:00";

                      return (
                        <div
                          key={ev.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(ev);
                          }}
                          className={`rounded-lg px-2 py-1 text-[11px] font-medium border flex items-center justify-between gap-1 transition-all hover:scale-[1.02] shadow-2xs ${palette.bg} ${palette.text} ${palette.border}`}
                          title={`${ev.title} (${timeStr})`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            {itemType === "meeting" ? (
                              <Video className="w-3 h-3 text-purple-400 shrink-0" />
                            ) : itemType === "activity" ? (
                              <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                            ) : (
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${palette.dot}`} />
                            )}
                            <span className="truncate max-w-[85px] sm:max-w-[100px] font-semibold">
                              {ev.title}
                            </span>
                          </div>
                          <span className="text-[10px] opacity-75 font-mono shrink-0">
                            {timeStr}
                          </span>
                        </div>
                      );
                    })}

                    {/* Overflow Badge */}
                    {overflowCount > 0 && (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(cell.events[0]);
                        }}
                        className={`text-[10px] font-bold pl-1 transition cursor-pointer text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300`}
                      >
                        +{overflowCount} more...
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* VIEW 2: CARDS GRID (DETAILED MANAGEMENT & ROSTERS)       */}
      {/* ======================================================== */}
      {viewMode === "cards" && (
        <>
          {filteredEvents.length === 0 ? (
            <div className={`p-12 text-center rounded-3xl border text-xs bg-background-primary-default border-separator-border text-text-secondary shadow-xs`}>
              No events found matching your filter criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => {
                const attendeeCount = Math.max(
                  (event.attendees || event.rsvps || []).length,
                  event.participantsCount || 0
                );
                const isPast = event.date && new Date(event.date) < new Date();
                const gcalUrl = getGoogleCalendarUrl(event);
                const resolvedPosterUrl =
                  event.posterUrl ||
                  event.bannerUrl ||
                  event.imageUrl ||
                  event.image ||
                  event.coverImage ||
                  null;

                return (
                  <div
                    key={event.id}
                    role="link"
                    tabIndex={0}
                    aria-label={`Manage ${event.title}`}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("a,button,[role=button]")) return;
                      router.push(`/core/events/${event.id}`);
                    }}
                    onKeyDown={(e) => {
                      if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        router.push(`/core/events/${event.id}`);
                      }
                    }}
                    className="group cursor-pointer rounded-3xl border shadow-xs transition flex flex-col overflow-hidden bg-background-primary-default border-separator-border hover:border-text-tertiary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary"
                  >
                    {/* Poster Thumbnail - Edge-to-edge full width */}
                    <div
                      className={`w-full shrink-0 overflow-hidden border-b border-separator-border ${
                        resolvedPosterUrl ? "" : "h-40"
                      }`}
                    >
                      <CreativeEventPoster
                        posterUrl={resolvedPosterUrl}
                        title={event.title}
                        category={event.category || "Event"}
                        isClosed={isPast}
                        seed={event.slug || event.title}
                        showBadges={false}
                        aspectRatio={resolvedPosterUrl ? "wide" : "auto"}
                        className="border-b-0"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                      <div className="space-y-3">
                      {/* Top Bar: Category & Status */}
                      <div className="flex items-center justify-between">
                        <span className={`px-3 py-1 rounded-full border text-[10px] font-mono font-bold bg-background-secondary-default border-separator-border text-text-secondary`}>
                          {event.category || "Workshop"}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                            isPast
                              ?"bg-background-secondary-default text-text-secondary border border-separator-border"
                              :"bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-400 dark:border dark:border-emerald-800/50"
                          }`}
                        >
                          {isPast ? "Past Event" : "Upcoming"}
                        </span>
                      </div>

                      {/* Title & Description */}
                      <div>
                        <h4 className={`text-lg font-bold leading-tight line-clamp-2 text-text-primary`}>
                          {event.title}
                        </h4>
                        <p className={`text-xs line-clamp-2 mt-1.5 text-text-secondary`}>
                          {event.description ||
                            "Hands-on developer workshop hosted by GDG on Campus AJCE."}
                        </p>
                      </div>

                      {/* Metadata */}
                      <div className={`space-y-1.5 pt-2 text-xs text-text-secondary`}>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[#ff705d]" />
                          <span>
                            {event.date
                              ? new Date(event.date).toLocaleDateString()
                              : "TBA"}{" "}
                            • {event.time || "10:00 AM"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#4285F4]" />
                          <span className="truncate">
                            {event.location ||
                              "Amal Jyothi College of Engineering"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-[#34A853]" />
                          <span>{attendeeCount} Registered Attendees</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="pt-4 border-t flex items-center justify-between flex-wrap gap-2 border-separator-border">
                      <div className="flex flex-wrap items-center gap-1">
                        {/* Add to Google Calendar */}
                        <a
                          href={gcalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="grid h-8 w-8 place-items-center rounded-lg transition bg-background-secondary-default hover:bg-background-tertiary-hover text-[#4285F4]"
                          title="Add to Google Calendar"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                        </a>

                        {/* Issue Certificates */}
                        <Link
                          href={`/core/events/${event.id}?tab=certificates`}
                          className="grid h-8 w-8 place-items-center rounded-lg transition bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 dark:bg-blue-950/40 dark:hover:bg-blue-900/60 dark:text-blue-400 dark:border-blue-900/50"
                          title="Issue Certificates"
                        >
                          <Award className="w-3.5 h-3.5" />
                        </Link>

                        {/* Export .ICS */}
                        <IconButton type="button" icon={Download} size="small" aria-label="Download .ICS file" onClick={() => downloadIcsFile(event)} title="Download .ICS file" />

                        {/* Notify Core Members */}
                        <IconButton type="button" icon={Mail} size="small" aria-label="Send Core Notification" onClick={() => {
                            setNotifyTargetEvent(event);
                            setIsNotifyCoreOpen(true);
                          }} title="Send Core Notification" />

                        {/* Edit */}
                        <IconButton type="button" icon={Edit2} size="small" aria-label="Edit Event" onClick={() => onOpenEditModal(event)} title="Edit Event" />

                        {/* View Registrations */}
                        <IconButton type="button" icon={Eye} size="small" aria-label="View registrations" onClick={() => setRegistrationsEvent(event)} title="View registrations" />

                        {/* Export XLSX */}
                        <IconButton type="button" icon={Users} size="small" aria-label="Export XLSX Attendee List" onClick={() => exportAttendees(event)} title="Export XLSX Attendee List" />

                        {/* Delete */}
                        <IconButton type="button" icon={Trash2} size="small" aria-label="Delete Event" onClick={() => handleDelete(event)} disabled={deletingId === event.id} title="Delete Event" />
                      </div>

                      {event.slug && (
                        <Link
                          href={`/programs/${event.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs font-semibold transition text-text-secondary hover:text-text-primary shrink-0"
                        >
                          <span>Public Page</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ======================================================== */}
      {/* VIEW 3: BOARDUI TANSTACK DATA TABLE (TABLE / LIST VIEW)  */}
      {/* ======================================================== */}
      {viewMode === "table" && (
        <EventsDataTable
          events={filteredEvents}
          onOpenEditModal={onOpenEditModal}
          onDeleteEvent={(id) => {
            const ev = events.find((e) => e.id === id);
            if (ev) handleDelete(ev);
          }}
          onExportAttendees={exportAttendees}
          onViewRegistrations={setRegistrationsEvent}
          onNavigateTab={onNavigateTab}
          theme={theme}
        />
      )}

      <EventRegistrationsDialog event={registrationsEvent} onClose={() => setRegistrationsEvent(null)} />

      {/* ======================================================== */}
      {/* MODAL 1: EVENT QUICK VIEW & ACTIONS (BOARDUI STYLE)      */}
      {/* ======================================================== */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 border bg-background-primary-default border-separator-border text-text-primary`}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold uppercase ${
                      getItemType(selectedEvent) === "meeting"
                        ?"bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-950/80 dark:border-purple-800 dark:text-purple-300"
                        : getItemType(selectedEvent) === "activity"
                          ?"bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/80 dark:border-emerald-800 dark:text-emerald-300"
                          :"bg-background-secondary-default border-separator-border text-text-secondary"
                    }`}>
                      {getItemType(selectedEvent) === "meeting"
                        ? "Meeting / Sync"
                        : getItemType(selectedEvent) === "activity"
                          ? "Activity / Workshop"
                          : selectedEvent.category || "Event"}
                    </span>
                    {(selectedEvent.isMeeting || selectedEvent.meetingLink) && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-purple-500">
                        <Video className="w-3 h-3" />
                        <span>Online Session</span>
                      </span>
                    )}
                  </div>
                  <h3 className={`text-xl font-bold mt-1.5 text-text-primary`}>
                    {selectedEvent.title}
                  </h3>
                </div>
                <IconButton type="button" icon={X} size="medium" aria-label="Close" onClick={() => setSelectedEvent(null)} />
              </div>

              {/* Event Description */}
              <p className={`text-xs leading-relaxed text-text-secondary`}>
                {selectedEvent.description ||
                  "No detailed description provided for this session."}
              </p>

              {/* Metadata Details */}
              <div className={`grid grid-cols-2 gap-3 p-3.5 rounded-2xl border text-xs bg-background-secondary-default border-separator-border`}>
                <div>
                  <span className={`text-[10px] uppercase tracking-wider block text-text-tertiary font-semibold`}>
                    Date & Time
                  </span>
                  <p className={`font-semibold mt-0.5 text-text-primary`}>
                    {selectedEvent.date
                      ? (parseEventDate(selectedEvent.date)?.toLocaleDateString() || selectedEvent.date)
                      : "TBA"}{" "}
                    • {selectedEvent.time || "10:00 AM"}
                  </p>
                </div>
                <div>
                  <span className={`text-[10px] uppercase tracking-wider block text-text-tertiary font-semibold`}>
                    Venue
                  </span>
                  <p className={`font-semibold mt-0.5 truncate text-text-primary`}>
                    {selectedEvent.location || (selectedEvent.meetingLink ? "Google Meet" : "Amal Jyothi Campus")}
                  </p>
                </div>
                <div>
                  <span className={`text-[10px] uppercase tracking-wider block text-text-tertiary font-semibold`}>
                    Attendees
                  </span>
                  <p className={`font-semibold mt-0.5 text-text-primary`}>
                    {(selectedEvent.attendees || selectedEvent.rsvps || []).length}{" "}
                    Registered
                  </p>
                </div>
                <div>
                  <span className={`text-[10px] uppercase tracking-wider block text-text-tertiary font-semibold`}>
                    Status
                  </span>
                  <p className="font-semibold text-emerald-500 mt-0.5">
                    {selectedEvent.date &&
                    new Date(selectedEvent.date) < new Date()
                      ? "Completed"
                      : "Upcoming / Scheduled"}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <Button type="button" variant="secondary" size="small" leadingIcon={Users} className="w-full" onClick={() => setRegistrationsEvent(selectedEvent)}>
                  View registrations
                </Button>
                {/* Core Event Operations: Certificates & Mailer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-zinc-800/40">
                  {onNavigateTab ? (
                    <Button type="button" variant="primary" size="small" leadingIcon={Award} onClick={() => {
                        setSelectedEvent(null);
                        onNavigateTab("certificates");
                      }}>
Issue Certificates
</Button>
                  ) : (
                    <Link
                      href={`/core/events/${selectedEvent.id}?tab=certificates`}
                      className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#4285F4] hover:bg-[#3367d6] text-white text-xs font-semibold shadow-sm transition active:scale-95"
                    >
                      <Award className="w-4 h-4" />
                      <span>Issue Certificates</span>
                    </Link>
                  )}

                  <Link
                    href={`/core/events/${selectedEvent.id}?tab=mail`}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm transition active:scale-95"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Send Mail to Attendees</span>
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {/* Join Video Meeting if meeting link exists, otherwise Add to Google Cal */}
                  {selectedEvent.meetingLink ? (
                    <a
                      href={selectedEvent.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-sm transition active:scale-95 cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                      <span>Join Meeting</span>
                    </a>
                  ) : (
                    <a
                      href={getGoogleCalendarUrl(selectedEvent)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition active:scale-95 cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      <span>Add to Google Cal</span>
                    </a>
                  )}

                  {/* Send Core Member Notification */}
                  <Button type="button" variant="ghost" size="small" leadingIcon={Mail} onClick={() => {
                      setNotifyTargetEvent(selectedEvent);
                      setIsNotifyCoreOpen(true);
                      setSelectedEvent(null);
                    }}>
Notify Core Team
</Button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Button type="button" variant="secondary" size="small" leadingIcon={Download} onClick={() => downloadIcsFile(selectedEvent)}>
.ICS File
</Button>

                  <Button type="button" variant="secondary" size="small" leadingIcon={Edit2} onClick={() => {
                      onOpenEditModal(selectedEvent);
                      setSelectedEvent(null);
                    }}>
Edit Event
</Button>

                  <Button type="button" variant="secondary" size="small" leadingIcon={Users} onClick={() => exportAttendees(selectedEvent)}>
Roster (.xlsx)
</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================================================== */}
      {/* MODAL 2: NOTIFY CORE MEMBERS WITH GOOGLE CALENDAR INVITE */}
      {/* ======================================================== */}
      <AnimatePresence>
        {isNotifyCoreOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 border bg-background-primary-default border-separator-border text-text-primary`}
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2.5 rounded-xl border bg-purple-50 border-purple-200 text-purple-600 dark:bg-purple-950/80 dark:border-purple-800/60 dark:text-purple-400`}>
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className={`text-base font-bold text-text-primary`}>
                      Notify Core Members
                    </h3>
                    <p className={`text-xs text-text-secondary`}>
                      Dispatches an official email broadcast with 1-click Google
                      Calendar RSVP.
                    </p>
                  </div>
                </div>
                <IconButton type="button" icon={X} size="medium" aria-label="Close" onClick={() => setIsNotifyCoreOpen(false)} />
              </div>

              {/* Event Picker if not preselected */}
              <div className="space-y-1.5">
                <label className={`text-xs font-semibold text-text-secondary`}>
                  Target Event
                </label>
                <NativeSelect value={notifyTargetEvent?.id || ""} onChange={(e) => {
                    const ev = events.find((x) => x.id === e.target.value);
                    setNotifyTargetEvent(ev || null);
                  }} className="w-full">
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} (
                      {ev.date
                        ? new Date(ev.date).toLocaleDateString()
                        : "TBA"}
                      )
                    </option>
                  ))}
                </NativeSelect>
              </div>

              {/* Custom Message Field */}
              <div className="space-y-1.5">
                <label className={`text-xs font-semibold text-text-secondary`}>
                  Custom Organizer Instructions (Optional)
                </label>
                <AdminTextArea value={customNotifyMessage} onChange={(e) => setCustomNotifyMessage(e.target.value)} placeholder="e.g. All core leads are requested to arrive 45 minutes prior for audio/visual setup..." rows={3} className="w-full" />
              </div>

              {/* Feature Highlights Card */}
              <div className={`p-3.5 rounded-2xl border space-y-2 text-xs bg-background-secondary-default border-separator-border text-text-secondary`}>
                <div className={`flex items-center gap-2 font-medium text-text-primary`}>
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" />
                  <span>Automatic Execom Directory Broadcast</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Emails are dispatched to all verified GDG Execom leads and
                  coordinators. Each email includes an embedded{" "}
                  <strong className={"text-text-primary"}>
                    "Add to Google Calendar"
                  </strong>{" "}
                  button, venue directions, and audit tracking.
                </p>
              </div>

              {/* Success Message Banner */}
              {notifySuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{notifySuccessMsg}</span>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button type="button" variant="secondary" size="small" onClick={() => setIsNotifyCoreOpen(false)}>
Cancel
</Button>
                <Button type="button" variant="ghost" size="small" leadingIcon={Send} onClick={handleSendCoreNotification} disabled={isSendingNotification || !notifyTargetEvent}>
{isSendingNotification ? "Dispatching..." : "Send Notification"}
</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================================================== */}
      {/* MODAL 3: GOOGLE CALENDAR SYNC & SUBSCRIPTION DIALOG      */}
      {/* ======================================================== */}
      <AnimatePresence>
        {isGCalModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 border bg-background-primary-default border-separator-border text-text-primary`}
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2.5 rounded-xl border bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/80 dark:border-blue-800/60 dark:text-blue-400`}>
                    <CalendarPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className={`text-base font-bold text-text-primary`}>
                      Google Calendar Integration
                    </h3>
                    <p className={`text-xs text-text-secondary`}>
                      Sync chapter events directly with personal or Google
                      Workspace calendars.
                    </p>
                  </div>
                </div>
                <IconButton type="button" icon={X} size="medium" aria-label="Close" onClick={() => setIsGCalModalOpen(false)} />
              </div>

              {/* Options */}
              <div className="space-y-3">
                {/* 1. Live Calendar ICS Feed URL */}
                <div className={`p-3.5 rounded-2xl border space-y-2 bg-background-secondary-default border-separator-border`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold text-text-primary`}>
                      Chapter iCal Subscription Feed (.ICS)
                    </span>
                    <button type="button"
                      onClick={copyIcsSubscriptionUrl}
                      className="inline-flex items-center gap-1 text-[11px] text-blue-500 hover:underline cursor-pointer"
                    >
                      {copiedIcsUrl ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="w-3 h-3" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className={`text-[11px] text-text-secondary`}>
                    Add this subscription link to Google Calendar (under{" "}
                    <em>Other Calendars &gt; From URL</em>) to auto-sync all GDG
                    events in real-time.
                  </p>
                </div>

                {/* 2. Direct Open Google Calendar */}
                <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 bg-background-secondary-default border-separator-border`}>
                  <div>
                    <h4 className={`text-xs font-semibold text-text-primary`}>
                      Open Google Calendar
                    </h4>
                    <p className={`text-[11px] text-text-secondary`}>
                      Launch Google Calendar in your browser.
                    </p>
                  </div>
                  <a
                    href="https://calendar.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition bg-background-tertiary-default hover:bg-slate-300 text-text-primary dark:hover:bg-zinc-700`}
                  >
                    <span>Launch</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* 3. Download Full Calendar ICS */}
                <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 bg-background-secondary-default border-separator-border`}>
                  <div>
                    <h4 className={`text-xs font-semibold text-text-primary`}>
                      Download Master .ICS
                    </h4>
                    <p className={`text-[11px] text-text-secondary`}>
                      Import all chapter workshops into Apple, Outlook, or
                      Android calendars.
                    </p>
                  </div>
                  <a
                    href="/api/events/calendar.ics"
                    download="gdg_ajce_events.ics"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs text-white font-semibold transition"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download</span>
                  </a>
                </div>
              </div>

              {/* Close */}
              <div className="pt-2 flex justify-end">
                <Button type="button" variant="ghost" size="small" onClick={() => setIsGCalModalOpen(false)}>
Close
</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
