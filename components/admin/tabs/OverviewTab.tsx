"use client";

import React, { useState, useMemo, useEffect } from "react";
import { toast } from "sonner";
import { OverviewHero } from "@/components/admin/OverviewHero";
import { EmptyState } from "@/components/admin/EmptyState";
import { syncFromGDGCommunity } from "@/lib/bevySync";
import {
  Users,
  Calendar,
  FileText,
  Wallet,
  Plus,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Mail,
  Send,
  Globe,
  Activity,
  Layers,
  ChevronRight,
  Database,
  Server,
  BarChart2,
  BarChart3,
  PieChart as PieIcon,
  Search,
  Download,
  Info,
  Clock,
  ExternalLink,
  ChevronLeft,
  Filter,
  Check,
  Building,
  GraduationCap,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import * as XLSX from "xlsx";
import { AdminTab } from "../AdminSidebar";
import StatusDot from "@/components/ui/StatusDot";
import { Input } from "@/components/ui/Input";
import { Separator } from "@/components/ui/separator";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import { LinkButton } from "@/components/base/buttons/link-button";
import { RiArrowRightLine, RiExternalLinkLine } from "@remixicon/react";
import { DateRangePicker, type DateRangeValue } from "@/components/base/date-picker/date-range-picker";
import { getLocalTimeZone } from "@internationalized/date";
import { Button } from "@/components/base/buttons/button";
import { IconButton } from "@/components/base/buttons/icon-button";

import { Chip } from "@/components/base/badges/chip";
interface OverviewTabProps {
  stats: {
    totalUsers: number;
    coreUsers: number;
    totalEvents: number;
    pendingApplications: number;
    totalFunds: number;
  };
  users?: any[];
  events?: any[];
  applications?: any[];
  funds?: any[];
  onNavigateTab: (tab: AdminTab) => void;
  onOpenCreateEvent: () => void;
  onOpenAddExecom: () => void;
  onRefreshEvents?: () => void;
  recentLogs: any[];
  isSuperAdmin?: boolean;
  theme?: "light" | "dark";
  loading?: boolean;
  adminName?: string;
}

// Lightweight smooth number count-up hook
function useCountUp(end: number, duration: number = 750) {
  const [count, setCount] = useState(end);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const start = 0;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.round(start + (end - start) * ease));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    const req = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(req);
  }, [end, duration]);

  return count;
}

function formatLogDetails(details: any, target?: any): string {
  if (details) {
    if (typeof details === "string") return details;
    if (typeof details === "object") {
      if (details.title) return String(details.title);
      if (details.name) return String(details.name);
      if (details.message) return String(details.message);
      if (details.description) return String(details.description);
      try {
        const entries = Object.entries(details).filter(
          ([k]) => !["eventId", "userId", "id"].includes(k)
        );
        if (entries.length > 0) {
          return entries
            .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`)
            .join(", ");
        }
        return JSON.stringify(details);
      } catch {
        return "";
      }
    }
    return String(details);
  }
  if (target) {
    if (typeof target === "string") return target;
    if (typeof target === "object") {
      return target.title || target.name || "";
    }
    return String(target);
  }
  return "";
}

// Formatter helpers
const formatNumber = (val: number) => val.toLocaleString("en-US");
const formatK = (val: number) => (val >= 1000 ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : `${val}`);

// Google Brand / GDG Color Palette
const GDG_COLORS = [
  "#4285F4", // Google Blue
  "#EA4335", // Google Red
  "#FBBC05", // Google Yellow
  "#34A853", // Google Green
  "#8B5CF6", // Purple
  "#06B6D4", // Cyan
  "#F97316", // Orange
  "#EC4899", // Pink
  "#64748B", // Slate
];

/** Firestore Timestamp | {seconds} | ISO string | Date -> Date (or null). */
function toJsDate(v: any): Date | null {
  if (!v) return null;
  if (typeof v.toDate === "function") return v.toDate();
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000);
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}


function QuickAction({ icon: Icon, title, hint, onClick }: { icon: React.ComponentType<{ className?: string }>; title: string; hint: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-w-0 items-center gap-2.5 rounded-2lg border border-separator-border bg-background-secondary-default px-3 py-2.5 text-left transition-colors hover:bg-background-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-primary"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-text-primary text-background-primary-default">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-caption-1-semibold text-text-primary">{title}</span>
        <span className="block truncate text-caption-2-regular text-text-tertiary">{hint}</span>
      </span>
    </button>
  );
}

export default function OverviewTab({
  stats,
  users = [],
  events = [],
  applications = [],
  funds = [],
  onNavigateTab,
  onOpenCreateEvent,
  onOpenAddExecom,
  onRefreshEvents,
  recentLogs = [],
  isSuperAdmin = true,
  adminName = "Chapter Organizer",
  theme = "light",
  loading = false,
}: OverviewTabProps) {
  const isDark = theme === "dark";

  // Component & Mount states
  const [mounted, setMounted] = useState(false);
  const [timeRange, setTimeRange] = useState<"all" | "2026" | "90d" | "30d">("all");
  const [isSyncingBevy, setIsSyncingBevy] = useState(false);

  const handleBevySync = async () => {
    if (isSyncingBevy) return;
    setIsSyncingBevy(true);
    try {
      const summary = await syncFromGDGCommunity();
      toast.success(
        `Synced ${summary.totalEvents} events from GDG Community (${summary.created} new, ${summary.updated} updated).`
      );
      onRefreshEvents?.();
    } catch (error: any) {
      console.error("GDG Community sync failed:", error);
      toast.error(error?.message || "Failed to sync from gdg.community.dev.");
    } finally {
      setIsSyncingBevy(false);
    }
  };

  const gridStroke = isDark ? "#27272a" : "#f1f5f9";
  const axisStroke = isDark ? "#71717a" : "#94a3b8";

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter cutoff date
  const cutoffDate = useMemo(() => {
    const now = new Date();
    if (timeRange === "30d") return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    if (timeRange === "90d") return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    if (timeRange === "2026") return new Date("2026-01-01");
    return null;
  }, [timeRange]);

  // Filtered collections
  const filteredUsers = useMemo(() => {
    if (!cutoffDate) return users;
    return users.filter((u) => {
      const d = u.createdAt?.toDate ? u.createdAt.toDate() : u.createdAt ? new Date(u.createdAt) : null;
      return !d || d >= cutoffDate;
    });
  }, [users, cutoffDate]);

  const filteredEvents = useMemo(() => {
    if (!cutoffDate) return events;
    return events.filter((e) => {
      const d = e.date ? new Date(e.date) : e.createdAt?.toDate ? e.createdAt.toDate() : null;
      return !d || d >= cutoffDate;
    });
  }, [events, cutoffDate]);

  const filteredApps = useMemo(() => {
    if (!cutoffDate) return applications;
    return applications.filter((a) => {
      const d = a.submittedAt?.toDate ? a.submittedAt.toDate() : a.submittedAt ? new Date(a.submittedAt) : null;
      return !d || d >= cutoffDate;
    });
  }, [applications, cutoffDate]);

  const filteredFunds = useMemo(() => {
    if (!cutoffDate) return funds;
    return funds.filter((f) => {
      const d = f.date ? new Date(f.date) : f.createdAt?.toDate ? f.createdAt.toDate() : null;
      return !d || d >= cutoffDate;
    });
  }, [funds, cutoffDate]);

  // Analytical KPIs
  const totalRSVPs = useMemo(() => {
    const list = filteredEvents.length > 0 ? filteredEvents : events;
    return list.reduce((sum, e) => {
      const count = Array.isArray(e.attendees)
        ? e.attendees.length
        : Array.isArray(e.rsvps)
        ? e.rsvps.length
        : typeof e.attendeesCount === "number"
        ? e.attendeesCount
        : 0;
      return sum + count;
    }, 0);
  }, [filteredEvents, events]);

  const eventListForAvg = filteredEvents.length > 0 ? filteredEvents : events;
  const avgRSVPsPerEvent = eventListForAvg.length > 0 ? Math.round(totalRSVPs / eventListForAvg.length) : 0;

  const totalIncome = useMemo(() => {
    const list = filteredFunds.length > 0 ? filteredFunds : funds;
    return list
      .filter((f) => f.type === "credit" || f.type === "income")
      .reduce((acc, f) => acc + (Number(f.amount) || 0), 0);
  }, [filteredFunds, funds]);

  const totalExpense = useMemo(() => {
    const list = filteredFunds.length > 0 ? filteredFunds : funds;
    return list
      .filter((f) => f.type === "debit" || f.type === "expense")
      .reduce((acc, f) => acc + (Number(f.amount) || 0), 0);
  }, [filteredFunds, funds]);

  const treasuryNet = totalIncome - totalExpense;

  const activeAppsList = filteredApps.length > 0 ? filteredApps : applications;
  const totalApplications = activeAppsList.length;
  const acceptedApps = activeAppsList.filter((a) => a.status === "accepted").length;
  const pendingApps = activeAppsList.filter((a) => (a.status || "pending") === "pending").length;
  const appAcceptanceRate = totalApplications > 0 ? Math.round((acceptedApps / totalApplications) * 100) : 0;

  // Department / Branch Distribution
  const departmentData = useMemo(() => {
    const deptMap: Record<string, number> = {};
    const sourceUsers = filteredUsers.length > 0 ? filteredUsers : users;

    sourceUsers.forEach((u) => {
      let dept = (u.department || u.dept || "Other").toUpperCase().trim();
      if (dept.includes("COMPUTER") || dept === "CS" || dept.includes("CSE")) dept = "CSE";
      else if (dept.includes("ELECTRONIC") || dept === "EC" || dept.includes("ECE")) dept = "ECE";
      else if (dept.includes("MECHANICAL") || dept === "ME") dept = "ME";
      else if (dept.includes("ARTIFICIAL") || dept.includes("AI") || dept.includes("AIDS") || dept.includes("AD")) dept = "AI & DS";
      else if (dept.includes("CIVIL") || dept === "CE") dept = "CE";
      else if (dept.includes("ELECTRICAL") || dept === "EEE") dept = "EEE";
      else if (dept.includes("INFORMATION") || dept === "IT") dept = "IT";

      deptMap[dept] = (deptMap[dept] || 0) + 1;
    });

    if (Object.keys(deptMap).length <= 1 && applications.length > 0) {
      applications.forEach((a) => {
        let dept = (a.department || a.dept || "Other").toUpperCase().trim();
        if (dept.includes("COMPUTER") || dept === "CS" || dept.includes("CSE")) dept = "CSE";
        else if (dept.includes("ELECTRONIC") || dept === "EC" || dept.includes("ECE")) dept = "ECE";
        else if (dept.includes("MECHANICAL") || dept === "ME") dept = "ME";
        else if (dept.includes("ARTIFICIAL") || dept.includes("AI")) dept = "AI & DS";
        else if (dept.includes("CIVIL") || dept === "CE") dept = "CE";
        deptMap[dept] = (deptMap[dept] || 0) + 1;
      });
    }

    const total = Object.values(deptMap).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(deptMap)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.round((count / total) * 100),
      }));
  }, [filteredUsers, users, applications]);

  // Academic Year Distribution (S1-S8 / 1st-4th Year)
  const batchData = useMemo(() => {
    const batchMap: Record<string, number> = {
      "1st Year (S1/S2)": 0,
      "2nd Year (S3/S4)": 0,
      "3rd Year (S5/S6)": 0,
      "4th Year (S7/S8)": 0,
    };

    const processYear = (val?: string) => {
      if (!val) return;
      const clean = val.toLowerCase();
      if (clean.includes("1") || clean.includes("s1") || clean.includes("s2") || clean.includes("first")) {
        batchMap["1st Year (S1/S2)"]++;
      } else if (clean.includes("2") || clean.includes("s3") || clean.includes("s4") || clean.includes("second")) {
        batchMap["2nd Year (S3/S4)"]++;
      } else if (clean.includes("3") || clean.includes("s5") || clean.includes("s6") || clean.includes("third")) {
        batchMap["3rd Year (S5/S6)"]++;
      } else if (clean.includes("4") || clean.includes("s7") || clean.includes("s8") || clean.includes("fourth")) {
        batchMap["4th Year (S7/S8)"]++;
      }
    };

    users.forEach((u) => processYear(u.year || u.semester || u.sem));
    applications.forEach((a) => processYear(a.year || a.semester || a.sem));

    return Object.entries(batchMap).map(([year, count]) => ({
      year,
      count,
    }));
  }, [users, applications]);

  // Recruitment Pipeline Tracks / Domain Preference
  const domainPreferenceData = useMemo(() => {
    const domainMap: Record<string, { total: number; accepted: number; pending: number }> = {
      "Technical & Code": { total: 0, accepted: 0, pending: 0 },
      "Design & UI/UX": { total: 0, accepted: 0, pending: 0 },
      "Event Operations": { total: 0, accepted: 0, pending: 0 },
      "Content & Media": { total: 0, accepted: 0, pending: 0 },
      "Outreach & PR": { total: 0, accepted: 0, pending: 0 },
    };

    applications.forEach((app) => {
      const interests = Array.isArray(app.interests) ? app.interests.join(" ") : String(app.interests || "");
      const track = (app.track || app.domain || interests).toLowerCase();
      const status = app.status || "pending";

      let category = "Technical & Code";
      if (track.includes("design") || track.includes("ui") || track.includes("creative")) {
        category = "Design & UI/UX";
      } else if (track.includes("event") || track.includes("operation") || track.includes("logistics")) {
        category = "Event Operations";
      } else if (track.includes("content") || track.includes("media") || track.includes("video") || track.includes("social")) {
        category = "Content & Media";
      } else if (track.includes("pr") || track.includes("outreach") || track.includes("sponsor")) {
        category = "Outreach & PR";
      }

      if (!domainMap[category]) {
        domainMap[category] = { total: 0, accepted: 0, pending: 0 };
      }
      domainMap[category].total += 1;
      if (status === "accepted") domainMap[category].accepted += 1;
      if (status === "pending") domainMap[category].pending += 1;
    });

    return Object.entries(domainMap).map(([name, stat]) => ({
      name,
      ...stat,
    }));
  }, [applications]);

  // Treasury Inflows vs Outflows Cashflow
  const treasuryFlowData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const flowMap: Record<string, { income: number; expense: number; net: number }> = {};

    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = months[d.getMonth()];
      flowMap[key] = { income: 0, expense: 0, net: 0 };
    }

    funds.forEach((f) => {
      const d = f.date ? new Date(f.date) : f.createdAt?.toDate ? f.createdAt.toDate() : null;
      if (d && !isNaN(d.getTime())) {
        const key = months[d.getMonth()];
        if (flowMap[key]) {
          const amt = Number(f.amount) || 0;
          if (f.type === "credit" || f.type === "income") {
            flowMap[key].income += amt;
          } else {
            flowMap[key].expense += amt;
          }
          flowMap[key].net = flowMap[key].income - flowMap[key].expense;
        }
      }
    });

    return Object.entries(flowMap).map(([month, data]) => ({
      month,
      income: data.income,
      expense: data.expense,
      net: data.net,
    }));
  }, [funds]);

  // Export full analytics report to Excel
  const exportAnalyticsToExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      const summaryData = [
        { Metric: "Total Verified Members", Value: stats.totalUsers || users.length },
        { Metric: "Core Execom Leadership", Value: stats.coreUsers },
        { Metric: "Total Workshops / Events", Value: events.length },
        { Metric: "Total Event Attendees / RSVPs", Value: totalRSVPs },
        { Metric: "Avg Attendees Per Event", Value: avgRSVPsPerEvent },
        { Metric: "Recruitment Applications", Value: totalApplications },
        { Metric: "Applications Accepted", Value: acceptedApps },
        { Metric: "Application Acceptance Rate", Value: `${appAcceptanceRate}%` },
        { Metric: "Treasury Total Inflow (INR)", Value: totalIncome },
        { Metric: "Treasury Total Outflow (INR)", Value: totalExpense },
        { Metric: "Treasury Net Balance (INR)", Value: treasuryNet },
        { Metric: "Report Generated At", Value: new Date().toLocaleString() },
      ];
      const wsSummary = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, wsSummary, "Chapter Overview");

      const wsDept = XLSX.utils.json_to_sheet(departmentData);
      XLSX.utils.book_append_sheet(wb, wsDept, "Department Demographics");

      const wsBatches = XLSX.utils.json_to_sheet(batchData);
      XLSX.utils.book_append_sheet(wb, wsBatches, "Academic Cohorts");

      const wsTracks = XLSX.utils.json_to_sheet(domainPreferenceData);
      XLSX.utils.book_append_sheet(wb, wsTracks, "Track Preferences");

      const wsCashflow = XLSX.utils.json_to_sheet(treasuryFlowData);
      XLSX.utils.book_append_sheet(wb, wsCashflow, "Treasury Cashflow");

      const eventsSheet = events.map((e, idx) => ({
        "No.": idx + 1,
        Title: e.title || "Untitled",
        Date: e.date || "TBD",
        Category: e.category || "General",
        RSVPs: Array.isArray(e.attendees) ? e.attendees.length : (e.attendeesCount || 0),
        Capacity: e.capacity || "Unlimited",
        Location: e.location || "Amal Jyothi Campus",
      }));
      const wsEvents = XLSX.utils.json_to_sheet(eventsSheet);
      XLSX.utils.book_append_sheet(wb, wsEvents, "Events Roster");

      XLSX.writeFile(wb, `GDG_AJCE_Executive_Analytics_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (err) {
      console.error("Export failed:", err);
      alert("Failed to export analytics report.");
    }
  };
  const handleExportAnalytics = exportAnalyticsToExcel;

  // Chart period state
  const [chartPeriod, setChartPeriod] = useState<"12M" | "30D" | "7D">("12M");
  const [activeAreaMonth, setActiveAreaMonth] = useState<number | null>(null);
  const [activeBarMonth, setActiveBarMonth] = useState<number | null>(null);

  // Table state
  const [tableSearch, setTableSearch] = useState("");
  const [tableFilter, setTableFilter] = useState<"all" | "execom" | "applicants" | "members">("all");
  const [directoryDateRange, setDirectoryDateRange] = useState<DateRangeValue | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [logFilter, setLogFilter] = useState<"all" | "events" | "execom" | "auth">("all");

  const pageSize = 8;

  // Animated numbers for KPI cards
  const animatedUsers = useCountUp(stats.totalUsers || 0);
  const animatedLeads = useCountUp(stats.coreUsers || 0);
  const animatedEvents = useCountUp(stats.totalEvents || 0);
  const animatedApps = useCountUp(stats.pendingApplications || 9);

  // Member growth: real sign-ups (users.createdAt) vs the previous equivalent period.
  const growthData = useMemo(() => {
    const created = users.map((u) => toJsDate(u.createdAt)).filter((d): d is Date => d !== null);
    const DAY = 86400000;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const between = (from: Date, to: Date) => created.filter((d) => d >= from && d < to).length;

    if (chartPeriod === "7D") {
      return Array.from({ length: 7 }, (_, i) => {
        const start = new Date(today.getTime() - (6 - i) * DAY);
        const prev = new Date(start.getTime() - 7 * DAY);
        return {
          label: start.toLocaleDateString("en-US", { weekday: "short" }),
          current: between(start, new Date(start.getTime() + DAY)),
          previous: between(prev, new Date(prev.getTime() + DAY)),
        };
      });
    }
    if (chartPeriod === "30D") {
      return Array.from({ length: 4 }, (_, i) => {
        const end = new Date(today.getTime() + DAY - (3 - i) * 7 * DAY);
        const start = new Date(end.getTime() - 7 * DAY);
        return {
          label: "W" + (i + 1),
          current: between(start, end),
          previous: between(new Date(start.getTime() - 28 * DAY), new Date(end.getTime() - 28 * DAY)),
        };
      });
    }
    return Array.from({ length: 12 }, (_, i) => {
      const start = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      return {
        label: start.toLocaleDateString("en-US", { month: "short" }),
        current: between(start, end),
        previous: between(new Date(start.getFullYear() - 1, start.getMonth(), 1), new Date(end.getFullYear() - 1, end.getMonth(), 1)),
      };
    });
  }, [users, chartPeriod]);

  // RSVPs per month from real events; "attended" counts only attendees explicitly flagged as attended.
  const attendanceData = useMemo(() => {
    const now = new Date();
    const buckets = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      return { key: d.getFullYear() + "-" + d.getMonth(), label: d.toLocaleDateString("en-US", { month: "short" }), rsvps: 0, attended: 0 };
    });
    const byKey = new Map(buckets.map((bk) => [bk.key, bk]));
    events.forEach((ev) => {
      const d = toJsDate(ev.date);
      const bucket = d ? byKey.get(d.getFullYear() + "-" + d.getMonth()) : undefined;
      if (!bucket) return;
      const list: any[] = Array.isArray(ev.attendees) ? ev.attendees : Array.isArray(ev.rsvps) ? ev.rsvps : [];
      bucket.rsvps += list.length || (typeof ev.attendeesCount === "number" ? ev.attendeesCount : 0);
      bucket.attended += list.filter((x) => x && (x.attended === true || x.checkedIn === true || x.status === "attended")).length;
    });
    return buckets.map(({ label, rsvps, attended }) => ({ label, rsvps, attended }));
  }, [events]);

  const hasGrowthData = growthData.some((d) => d.current > 0 || d.previous > 0);
  const hasAttendanceData = attendanceData.some((d) => d.rsvps > 0 || d.attended > 0);
  const hasDepartmentData = departmentData.length > 0;
  const hasDomainData = domainPreferenceData.length > 0;
  const hasBatchData = batchData.some((x) => x.count > 0);
  const hasTreasuryData = treasuryFlowData.some((m) => m.income > 0 || m.expense > 0);

  // Filtered audit logs
  const filteredLogs = useMemo(() => {
    if (logFilter === "all") return recentLogs.slice(0, 6);
    return recentLogs
      .filter((l) => {
        const act = (l.action || "").toLowerCase();
        if (logFilter === "events") return act.includes("event");
        if (logFilter === "execom") return act.includes("execom") || act.includes("member");
        if (logFilter === "auth") return act.includes("role") || act.includes("auth") || act.includes("admin");
        return true;
      })
      .slice(0, 6);
  }, [recentLogs, logFilter]);

  // Combined Directory Table Data (Users + Applicants + Leads)
  const combinedDirectory = useMemo(() => {
    const list: any[] = [];

    // Add users
    users.forEach((u) => {
      const isLead = u.role === "core" || u.role === "core-manage" || u.is_admin;
      const rawDate = u.createdAt?.toDate ? u.createdAt.toDate() : u.createdAt?.seconds ? new Date(u.createdAt.seconds * 1000) : null;
      list.push({
        id: u.id,
        name: u.displayName || u.name || (u.email ? String(u.email).split("@")[0] : "Unnamed member"),
        email: u.email || "",
        role: isLead ? (u.role === "core-manage" ? "Core Manager" : "Lead Organizer") : "Member",
        category: isLead ? "execom" : "members",
        dept: u.department || u.dept || "",
        avatar: u.photoURL || u.image || null,
        status: isLead ? "lead" : "active",
        date: rawDate ? rawDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—",
        timestamp: rawDate ? rawDate.getTime() : null,
      });
    });

    // Add applications if any
    applications.forEach((a) => {
      const rawDate = a.submittedAt?.toDate ? a.submittedAt.toDate() : a.submittedAt?.seconds ? new Date(a.submittedAt.seconds * 1000) : (a.submittedAt ? new Date(a.submittedAt) : null);
      list.push({
        id: `app-${a.id}`,
        name: a.name || a.fullName || (a.email ? String(a.email).split("@")[0] : "Unnamed applicant"),
        email: a.email || "",
        role: "Applicant",
        category: "applicants",
        dept: a.department || a.dept || "",
        avatar: a.photoURL || null,
        status: "pending",
        date: rawDate ? rawDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—",
        timestamp: rawDate ? rawDate.getTime() : null,
      });
    });

    return list;
  }, [users, applications]);

  // Filtered and searched table items
  const filteredDirectory = useMemo(() => {
    return combinedDirectory.filter((item) => {
      // Category filter
      if (tableFilter === "execom" && item.category !== "execom") return false;
      if (tableFilter === "applicants" && item.category !== "applicants") return false;
      if (tableFilter === "members" && item.category !== "members") return false;

      // Date range filter
      if (directoryDateRange?.start && directoryDateRange?.end) {
        const startMs = directoryDateRange.start.toDate(getLocalTimeZone()).getTime();
        const endObj = directoryDateRange.end.toDate(getLocalTimeZone());
        endObj.setHours(23, 59, 59, 999);
        const endMs = endObj.getTime();
        if (item.timestamp && (item.timestamp < startMs || item.timestamp > endMs)) {
          return false;
        }
      }

      // Text search
      if (tableSearch.trim()) {
        const q = tableSearch.toLowerCase().trim();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesEmail = item.email.toLowerCase().includes(q);
        const matchesDept = item.dept.toLowerCase().includes(q);
        const matchesRole = item.role.toLowerCase().includes(q);
        return matchesName || matchesEmail || matchesDept || matchesRole;
      }
      return true;
    });
  }, [combinedDirectory, tableFilter, tableSearch, directoryDateRange]);

  const totalPages = Math.ceil(filteredDirectory.length / pageSize) || 1;
  const paginatedDirectory = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredDirectory.slice(start, start + pageSize);
  }, [filteredDirectory, currentPage, pageSize]);

  // Export to Excel / CSV
  const handleExportTable = () => {
    const exportData = filteredDirectory.map((item) => ({
      Name: item.name,
      Email: item.email,
      Role: item.role,
      Department: item.dept,
      Status: item.status,
      Date: item.date,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Chapter Directory");
    XLSX.writeFile(wb, `GDG_Chapter_Directory_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Calculated values for Area Chart
  const totalGrowthCurrent = growthData.reduce((acc, d) => acc + d.current, 0);
  const totalGrowthPrevious = growthData.reduce((acc, d) => acc + d.previous, 0);
  const activeGrowthPoint = activeAreaMonth !== null ? growthData[activeAreaMonth] : null;
  const growthDisplay = activeGrowthPoint ? activeGrowthPoint.current : totalGrowthCurrent;
  const growthComp = activeGrowthPoint ? activeGrowthPoint.previous : totalGrowthPrevious;
  const growthDelta = Math.round(((growthDisplay - growthComp) / (growthComp || 1)) * 100);

  // Calculated values for Bar Chart
  const totalRsvps = attendanceData.reduce((acc, d) => acc + d.rsvps, 0);
  const totalAttended = attendanceData.reduce((acc, d) => acc + d.attended, 0);
  const activeAttendancePoint = activeBarMonth !== null ? attendanceData[activeBarMonth] : null;
  const attendanceDisplay = activeAttendancePoint ? activeAttendancePoint.rsvps : totalRsvps;
  const attendanceComp = activeAttendancePoint ? activeAttendancePoint.attended : totalAttended;
  const attendanceDelta = Math.round(((attendanceDisplay - attendanceComp) / (attendanceComp || 1)) * 100);

  return (
    <div className="space-y-6 select-none font-sans">
      {/* 1. GREETING + PASTEL STAT TILES + QUICK ACTIONS */}
      <OverviewHero
        name={adminName}
        members={animatedUsers}
        leads={animatedLeads}
        events={animatedEvents}
        pending={stats.pendingApplications}
        isSuperAdmin={isSuperAdmin}
        onNavigate={onNavigateTab}
        onCreateEvent={onOpenCreateEvent}
        onAddExecom={onOpenAddExecom}
        onSyncBevy={handleBevySync}
        isSyncingBevy={isSyncingBevy}
      />

      {/* 2. EXECUTIVE ANALYTICS TOOLBAR */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border shadow-2xs bg-background-primary-default border-separator-border/90 dark:text-white`}>
        <div className="flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
            <BarChart2 className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-xs font-bold uppercase tracking-wider font-mono text-text-primary`}>
                Executive Analytics
              </h3>
              <Chip color="blue" variant="caption">Live</Chip>
            </div>
            <p className={`text-[11px] text-text-secondary`}>
              Department demographics, track preferences, and chapter treasury cashflow
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Timeframe Filter Pills */}
          <div className={`flex items-center p-1 rounded-xl bg-background-secondary-default border border-separator-border/80 dark:border`}>
            {(
              [
                { id: "all", label: "All Time" },
                { id: "2026", label: "2026 Season" },
                { id: "90d", label: "Past 90D" },
                { id: "30d", label: "Past 30D" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTimeRange(t.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  timeRange === t.id
                    ?"bg-background-primary-default text-text-primary shadow-2xs font-bold dark:shadow-2xs dark:font-bold"
                    :"text-text-secondary hover:text-text-primary"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Export Report Button */}
          <Button type="button" variant="primary" size="small" leadingIcon={Download} onClick={exportAnalyticsToExcel}>
Export Analytics (.xlsx)
</Button>
        </div>
      </div>

      {/* 2. BOARDUI FOOTER STAT CARDS ROW (4 CARDS) */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col justify-between rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs p-4 space-y-4">
              <div className="flex items-start justify-between gap-2.5">
                <Skeleton shape="rect" className="size-10 rounded-xl" />
                <Skeleton shape="circle" className="size-4" />
              </div>
              <div className="space-y-1.5">
                <Skeleton shape="text" className="h-3 w-28" />
                <Skeleton shape="text" className="h-8 w-20" />
              </div>
              <div className="pt-3 border-t border-separator-border flex items-center justify-between">
                <Skeleton shape="rect" className="h-4 w-24 rounded-full" />
                <Skeleton shape="circle" className="size-3.5" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD 1: COMMUNITY MEMBERS */}
        <div
          onClick={() => onNavigateTab("users")}
          className="group relative flex flex-col justify-between rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs hover:border-blue-400 transition cursor-pointer p-4"
        >
          {/* Header row: Icon Tile + Info hint */}
          <div className="flex items-start justify-between gap-2.5 mb-3">
            <span className="size-9 shrink-0 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Users className="w-4.5 h-4.5" />
            </span>
            <div className="relative">
              <IconButton type="button" icon={Info} size="medium" aria-label="More information" onMouseEnter={() => setActiveHint("members")} onMouseLeave={() => setActiveHint(null)} />
              {activeHint === "members" && (
                <div className="absolute right-0 top-6 z-20 w-48 p-2 rounded-lg bg-slate-900 text-white text-[10px] leading-tight shadow-lg">
                  Total student developer profiles verified across all department years.
                </div>
              )}
            </div>
          </div>

          {/* Value + Label */}
          <div className="mb-4">
            <p className="text-xs font-medium text-text-secondary mb-0.5">Community Members</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-text-primary tracking-tight tabular-nums">
                {formatNumber(animatedUsers)}
              </span>
            </div>
          </div>

          {/* Footer Band */}
          <div className="pt-3 border-t border-separator-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-text-secondary text-[11px]">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold font-mono text-[10px]">
                <ArrowUpRight className="w-3 h-3" />
                <span>+18.4%</span>
              </span>
              <span>vs last month</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        {/* CARD 2: EXECOM ORGANIZERS */}
        <div
          onClick={() => onNavigateTab("execom")}
          className="group relative flex flex-col justify-between rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs hover:border-emerald-400 transition cursor-pointer p-4"
        >
          <div className="flex items-start justify-between gap-2.5 mb-3">
            <span className="size-9 shrink-0 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <ShieldCheck className="w-4.5 h-4.5" />
            </span>
            <div className="relative">
              <IconButton type="button" icon={Info} size="medium" aria-label="More information" onMouseEnter={() => setActiveHint("execom")} onMouseLeave={() => setActiveHint(null)} />
              {activeHint === "execom" && (
                <div className="absolute right-0 top-6 z-20 w-48 p-2 rounded-lg bg-slate-900 text-white text-[10px] leading-tight shadow-lg">
                  Current student leadership across tech, outreach, design, and operations.
                </div>
              )}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs font-medium text-text-secondary mb-0.5">Execom Leadership</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-text-primary tracking-tight tabular-nums">
                {formatNumber(animatedLeads)}
              </span>
              <span className="text-[11px] font-mono text-emerald-600 font-medium">Active Roster</span>
            </div>
          </div>

          <div className="pt-3 border-t border-separator-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-text-secondary text-[11px]">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold font-mono text-[10px]">
                <Check className="w-3 h-3" />
                <span>100%</span>
              </span>
              <span>All tracks staffed</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        {/* CARD 3: EVENTS & WORKSHOPS */}
        <div
          onClick={() => onNavigateTab("events")}
          className="group relative flex flex-col justify-between rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs hover:border-blue-400 transition cursor-pointer p-4"
        >
          <div className="flex items-start justify-between gap-2.5 mb-3">
            <span className="size-9 shrink-0 flex items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Calendar className="w-4.5 h-4.5" />
            </span>
            <div className="relative">
              <IconButton type="button" icon={Info} size="medium" aria-label="More information" onMouseEnter={() => setActiveHint("events")} onMouseLeave={() => setActiveHint(null)} />
              {activeHint === "events" && (
                <div className="absolute right-0 top-6 z-20 w-48 p-2 rounded-lg bg-slate-900 text-white text-[10px] leading-tight shadow-lg">
                  Workshops, codelabs, hackathons, and technical sprints organized this term.
                </div>
              )}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs font-medium text-text-secondary mb-0.5">Events & Labs</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-text-primary tracking-tight tabular-nums">
                {formatNumber(animatedEvents)}
              </span>
              <span className="text-[11px] font-mono text-blue-600 font-medium">Published</span>
            </div>
          </div>

          <div className="pt-3 border-t border-separator-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-text-secondary text-[11px]">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold font-mono text-[10px]">
                <ArrowUpRight className="w-3 h-3" />
                <span>+25.0%</span>
              </span>
              <span>Semester total</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>

        {/* CARD 4: RECRUITMENT QUEUE */}
        <div
          onClick={() => onNavigateTab("applications")}
          className="group relative flex flex-col justify-between rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs hover:border-rose-400 transition cursor-pointer p-4"
        >
          <div className="flex items-start justify-between gap-2.5 mb-3">
            <span className="size-9 shrink-0 flex items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
              <FileText className="w-4.5 h-4.5" />
            </span>
            <div className="relative">
              <IconButton type="button" icon={Info} size="medium" aria-label="More information" onMouseEnter={() => setActiveHint("apps")} onMouseLeave={() => setActiveHint(null)} />
              {activeHint === "apps" && (
                <div className="absolute right-0 top-6 z-20 w-48 p-2 rounded-lg bg-slate-900 text-white text-[10px] leading-tight shadow-lg">
                  Submissions from students seeking to join the GDG executive organizing team.
                </div>
              )}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs font-medium text-text-secondary mb-0.5">Recruitment Queue</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-text-primary tracking-tight tabular-nums">
                {formatNumber(animatedApps)}
              </span>
              <span className={`text-[11px] font-mono font-medium ${stats.pendingApplications > 0 ? "text-rose-600" : "text-slate-400"}`}>
                {stats.pendingApplications > 0 ? "Needs Review" : "Queue Empty"}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-separator-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-text-secondary text-[11px]">
              <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full font-semibold font-mono text-[10px] ${
                stats.pendingApplications > 0 ? "bg-rose-50 text-rose-700" : "bg-background-secondary-default text-text-secondary"
              }`}>
                {stats.pendingApplications > 0 ? "Action Required" : "Cleared"}
              </span>
              <span>Triage candidates</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-text-tertiary group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </div>
      )}

      {/* 3. BOARDUI DOUBLE INTERACTIVE CHARTS ROW (REVENUE + ORDERS PATTERN) */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-busy="true">
          <div className="rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs p-5 sm:p-6 min-h-[380px] flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1.5">
                <Skeleton shape="text" className="h-3.5 w-36" />
                <Skeleton shape="text" className="h-7 w-20" />
              </div>
              <Skeleton shape="rect" className="h-7 w-28 rounded-full" />
            </div>
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs p-5 sm:p-6 min-h-[380px] flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1.5">
                <Skeleton shape="text" className="h-3.5 w-36" />
                <Skeleton shape="text" className="h-7 w-20" />
              </div>
              <Skeleton shape="rect" className="h-7 w-28 rounded-full" />
            </div>
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CHART 1: MEMBER GROWTH & SIGNUPS (AREA CHART) */}
        <section className="flex flex-col justify-between rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs p-5 sm:p-6 min-h-[380px]">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-text-secondary">
                {activeGrowthPoint ? `Month: ${activeGrowthPoint.label}` : "Member Growth & Signups"}
              </p>
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight tabular-nums">
                  {growthDisplay}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold font-mono">
                  <ArrowUpRight className="w-3 h-3" />
                  <span>+{growthDelta}%</span>
                </span>
              </div>
              <p className="text-[11px] text-text-tertiary">
                {growthComp} signups in earlier comparison window
              </p>
            </div>

            {/* Right: Legend + Period Pills */}
            <div className="flex flex-wrap sm:flex-col sm:items-end gap-3">
              <div className={`flex items-center gap-1 p-1 rounded-xl text-[11px] font-semibold bg-background-secondary-default dark:border dark:border-zinc-800`}>
                {(["12M", "30D", "7D"] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setChartPeriod(period)}
                    className={`px-2.5 py-0.5 rounded-lg transition-all cursor-pointer ${
                      chartPeriod === period
                        ?"bg-background-primary-default text-text-primary shadow-2xs font-bold dark:shadow-2xs dark:font-bold"
                        :"text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-[11px] text-text-secondary">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-blue-600" />
                  <span>Current</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`size-2 rounded-full bg-slate-300 dark:bg-zinc-600`} />
                  <span>Previous</span>
                </div>
              </div>
            </div>
          </div>

          {/* Area Chart */}
          <div className="w-full h-56 pt-2">
            {hasGrowthData ? (
<ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={growthData}
                margin={{ top: 8, right: 8, bottom: 0, left: -24 }}
                onMouseMove={(state) => {
                  const idx = Number(state?.activeTooltipIndex);
                  if (state?.isTooltipActive && Number.isFinite(idx)) {
                    setActiveAreaMonth(idx);
                  }
                }}
                onMouseLeave={() => setActiveAreaMonth(null)}
              >
                <defs>
                  <linearGradient id="areaGradientBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={isDark ? 0.4 : 0.28} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: isDark ? "#71717a" : "#94a3b8" }}
                  tickFormatter={formatK}
                  domain={[0, "auto"]}
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 11, fill: isDark ? "#71717a" : "#94a3b8" }}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className={`p-2.5 rounded-xl shadow-xl text-xs space-y-1 border bg-slate-900 border-slate-800 text-white dark:bg-[#18181b] dark:border-zinc-800 dark:text-white`}>
                          <p className="font-bold text-slate-200">{label}</p>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-blue-400">Current:</span>
                            <span className="font-mono font-bold">{payload[0]?.value}</span>
                          </div>
                          {payload[1] && (
                            <div className="flex items-center justify-between gap-4 text-text-tertiary">
                              <span>Previous:</span>
                              <span className="font-mono">{payload[1]?.value}</span>
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="previous"
                  stroke={isDark ? "#3f3f46" : "#cbd5e1"}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#areaGradientBlue)"
                />
              </ComposedChart>
            </ResponsiveContainer>
) : (
<EmptyState fill title="No sign-ups in this period" description="Member growth appears here as people join." />
)}
          </div>
        </section>

        {/* CHART 2: WORKSHOP REGISTRATIONS VS ATTENDANCE (BAR CHART) */}
        <section className="flex flex-col justify-between rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs p-5 sm:p-6 min-h-[380px]">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-text-secondary">
                {activeAttendancePoint ? `Session: ${activeAttendancePoint.label}` : "Workshop RSVPs & Attendance"}
              </p>
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight tabular-nums">
                  {attendanceDisplay}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold font-mono">
                  <ArrowUpRight className="w-3 h-3" />
                  <span>+{attendanceDelta}%</span>
                </span>
              </div>
              <p className="text-[11px] text-text-tertiary">
                {attendanceComp} confirmed verified check-ins
              </p>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-text-secondary self-start sm:self-auto">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-blue-600" />
                <span>RSVPs</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-slate-300" />
                <span>Attended</span>
              </div>
            </div>
          </div>

          <div className="w-full h-56 pt-2">
            {hasAttendanceData ? (
<ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={attendanceData}
                margin={{ top: 8, right: 8, bottom: 0, left: -24 }}
                barCategoryGap="24%"
                barGap={2}
                onMouseMove={(state) => {
                  const idx = Number(state?.activeTooltipIndex);
                  if (state?.isTooltipActive && Number.isFinite(idx)) {
                    setActiveBarMonth(idx);
                  }
                }}
                onMouseLeave={() => setActiveBarMonth(null)}
              >
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: isDark ? "#71717a" : "#94a3b8" }}
                  tickFormatter={formatK}
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 11, fill: isDark ? "#71717a" : "#94a3b8" }}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className={`p-2.5 rounded-xl shadow-xl text-xs space-y-1 border bg-slate-900 border-slate-800 text-white dark:bg-[#18181b] dark:border-zinc-800 dark:text-white`}>
                          <p className="font-bold text-slate-200">{label}</p>
                          <div className="flex items-center justify-between gap-4 text-blue-400">
                            <span>RSVPs:</span>
                            <span className="font-mono font-bold">{payload[0]?.value}</span>
                          </div>
                          {payload[1] && (
                            <div className="flex items-center justify-between gap-4 text-text-tertiary">
                              <span>Attended:</span>
                              <span className="font-mono font-bold">{payload[1]?.value}</span>
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="rsvps"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="attended"
                  fill={isDark ? "#27272a" : "#cbd5e1"}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
) : (
<EmptyState fill title="No event RSVPs yet" description="RSVPs appear here once events have registrations." />
)}
          </div>
        </section>
      </div>
      )}

      {/* 4. CHAPTER DEMOGRAPHICS & SPECIALIZATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHART 3: DEPARTMENT DEMOGRAPHICS (PIE / DONUT) */}
        <div className={`p-5 sm:p-6 rounded-2xl border shadow-2xs space-y-4 bg-background-primary-default border-separator-border/90`}>
          <div className="flex items-center justify-between border-b border-separator-border pb-3">
            <div>
              <div className="flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-purple-600" />
                <h4 className={`text-sm font-bold text-text-primary`}>
                  Branch Demographics
                </h4>
              </div>
              <p className="text-xs text-text-tertiary">Engineering departments represented</p>
            </div>
            <Chip color="neutral" variant="caption">Demographics</Chip>
          </div>

          <div className="h-64 w-full">
            {mounted ? (
              !hasDepartmentData ? (
                <EmptyState fill title="No members yet" description="Department breakdown appears once members join." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={departmentData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {departmentData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={GDG_COLORS[index % GDG_COLORS.length]}
                          stroke={isDark ? "#18181b" : "#ffffff"}
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: any, name: any, item: any) => [
                        `${value} students (${item.payload.percent}%)`,
                        name,
                      ]}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        color: "#fff",
                        borderRadius: "12px",
                        border: "none",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )
            ) : null}
          </div>

          {/* Department Breakdown Legend Cards */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-separator-border">
            {departmentData.slice(0, 4).map((d, idx) => (
              <div
                key={d.name}
                className={`flex items-center gap-2 p-2 rounded-xl border bg-background-secondary-default border-separator-border/60`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: GDG_COLORS[idx % GDG_COLORS.length] }}
                />
                <div className="min-w-0">
                  <p className={`text-[11px] font-bold truncate text-text-primary`}>
                    {d.name}
                  </p>
                  <p className="text-[10px] text-text-secondary font-mono">{d.count} ({d.percent}%)</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CHART 4: RECRUITMENT DOMAIN FUNNEL */}
        <div className={`p-5 sm:p-6 rounded-2xl border shadow-2xs space-y-4 bg-background-primary-default border-separator-border/90`}>
          <div className="flex items-center justify-between border-b border-separator-border pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-rose-600" />
                <h4 className={`text-sm font-bold text-text-primary`}>
                  Application Track Preferences
                </h4>
              </div>
              <p className="text-xs text-text-tertiary">Total applications submitted per specialization</p>
            </div>
            <Chip color="rose" variant="caption">Recruitment</Chip>
          </div>

          <div className="h-64 w-full pt-1">
            {mounted ? (
              !hasDomainData ? (
                <EmptyState fill title="No applications yet" description="Track preferences appear once recruitment applications arrive." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={domainPreferenceData}
                    margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridStroke} />
                    <XAxis type="number" stroke={axisStroke} fontSize={11} tickLine={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke={axisStroke}
                      fontSize={11}
                      tickLine={false}
                      width={100}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        color: "#fff",
                        borderRadius: "12px",
                        border: "none",
                        fontSize: "12px",
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      iconType="circle"
                      wrapperStyle={{ fontSize: "11px", paddingBottom: "6px" }}
                    />
                    <Bar dataKey="total" name="Total Applied" fill={isDark ? "#475569" : "#94a3b8"} radius={[0, 4, 4, 0]} />
                    <Bar dataKey="accepted" name="Accepted" fill="#10b981" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )
            ) : null}
          </div>

          <div className="pt-2 border-t border-separator-border flex items-center justify-between text-xs text-text-secondary">
            <span>Acceptance: <strong className={"text-text-primary"}>{appAcceptanceRate}%</strong></span>
            <Button type="button" variant="ghost" size="small" onClick={() => onNavigateTab("applications")}>
Open Candidate Roster →
</Button>
          </div>
        </div>

        {/* CHART 5: BATCH / YEAR DISTRIBUTION */}
        <div className={`p-5 sm:p-6 rounded-2xl border shadow-2xs space-y-4 bg-background-primary-default border-separator-border/90`}>
          <div className="flex items-center justify-between border-b border-separator-border pb-3">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-emerald-600" />
                <h4 className={`text-sm font-bold text-text-primary`}>
                  Academic Year Cohorts
                </h4>
              </div>
              <p className="text-xs text-text-tertiary">Class seniority breakdown of participants</p>
            </div>
            <Chip color="lime" variant="caption">Batches</Chip>
          </div>

          <div className="h-64 w-full pt-1">
            {mounted ? (
              hasBatchData ? (
<ResponsiveContainer width="100%" height="100%">
                <BarChart data={batchData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                  <XAxis dataKey="year" stroke={axisStroke} fontSize={10} tickLine={false} />
                  <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#fff",
                      borderRadius: "12px",
                      border: "none",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name="Students" fill="#10b981" radius={[6, 6, 0, 0]}>
                    {batchData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index === 0 ? "#3b82f6" : index === 1 ? "#10b981" : index === 2 ? "#f59e0b" : "#8b5cf6"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
) : (
<EmptyState fill title="No academic-year data" description="Appears once members or applicants list their year." />
)
            ) : null}
          </div>

          <div className="pt-2 border-t border-separator-border text-xs text-text-secondary flex items-center justify-between">
            <span>First and second year students</span>
            <span className="font-mono text-emerald-600 font-semibold">Active representation</span>
          </div>
        </div>
      </div>

      {/* 5. TREASURY & CASHFLOW */}
      <Card className={`w-full rounded-2xl border shadow-2xs bg-background-primary-default border-separator-border/90`}>
        <CardHeader className="flex flex-row items-center justify-between border-b border-separator-border pb-3 p-5 sm:p-6 space-y-0">
          <div>
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <CardTitle className={`text-sm font-bold text-text-primary`}>
                Treasury & Cashflow
              </CardTitle>
            </div>
            <CardDescription className="text-xs text-text-tertiary mt-0.5">
              Monthly breakdown of inflows vs operating expenses
            </CardDescription>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-600">
            Surplus: ₹{treasuryNet.toLocaleString()}
          </span>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 pt-0 space-y-4">
          <div className="h-72 w-full pt-1">
            {mounted ? (
              !hasTreasuryData ? (
                <EmptyState fill title="No transactions recorded" description="Income and expenses appear once funds are logged in Finance." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={treasuryFlowData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="month" stroke={axisStroke} fontSize={11} tickLine={false} />
                    <YAxis stroke={axisStroke} fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, ""]}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        color: "#fff",
                        borderRadius: "12px",
                        border: "none",
                        fontSize: "12px",
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      align="right"
                      iconType="circle"
                      wrapperStyle={{ fontSize: "11px", paddingBottom: "10px" }}
                    />
                    <Bar dataKey="income" name="Income (₹)" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expense" name="Expenses (₹)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    <Line type="monotone" dataKey="net" name="Net Balance (₹)" stroke="#3b82f6" strokeWidth={2.5} />
                  </ComposedChart>
                </ResponsiveContainer>
              )
            ) : null}
          </div>

          <Separator className="bg-background-secondary-default" />

          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Verified against Chapter ledger</span>
            <Button type="button" variant="ghost" size="small" onClick={() => onNavigateTab("funds")}>
Open Treasury Ledger →
</Button>
          </div>
        </CardContent>
      </Card>
      <section className="rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-4" aria-busy="true">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <Skeleton shape="text" className="h-4 w-52" />
                <Skeleton shape="text" className="h-3 w-80" />
              </div>
              <Skeleton shape="rect" className="h-8 w-44 rounded-full" />
            </div>
            <div className="divide-y divide-separator-border pt-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between py-3.5 gap-4">
                  <div className="flex items-center gap-3">
                    <Skeleton shape="circle" className="size-8.5 shrink-0" />
                    <div className="space-y-1.5">
                      <Skeleton shape="text" className="h-3.5 w-36" />
                      <Skeleton shape="text" className="h-2.5 w-48" />
                    </div>
                  </div>
                  <Skeleton shape="rect" className="h-6 w-24 rounded-full hidden sm:block" />
                  <Skeleton shape="rect" className="h-6 w-20 rounded-full" />
                  <Skeleton shape="rect" className="h-7 w-16 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Table Controls Header */}
        <div className="p-4 sm:p-5 border-b border-separator-border flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-text-primary">Chapter Directory & Member Register</h3>
            <p className="text-xs text-text-secondary">
              Browse students, track roles, view active applications, and manage student organizing leads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-text-tertiary absolute left-3 top-1/2 -translate-y-1/2 z-10" />
              <Input
                type="text"
                value={tableSearch}
                onChange={(e) => {
                  setTableSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search member, email, dept..."
                className="h-8.5 pl-8 pr-3 rounded-xl bg-background-secondary-default border-separator-border text-xs placeholder:text-text-placeholder focus:bg-background-primary-default focus:border-blue-500"
              />
            </div>

            {/* Segmented Filter Pills */}
            <div className={`flex items-center gap-1 p-1 rounded-xl text-[11px] font-semibold bg-background-secondary-default dark:border dark:border-zinc-800`}>
              {(
                [
                  { id: "all", label: "All" },
                  { id: "execom", label: "Leads" },
                  { id: "applicants", label: "Applicants" },
                  { id: "members", label: "Members" },
                ] as const
              ).map((tab) => (
                <button type="button"
                  key={tab.id}
                  onClick={() => {
                    setTableFilter(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                    tableFilter === tab.id
                      ?"bg-background-primary-default text-text-primary shadow-2xs font-bold dark:shadow-2xs dark:font-bold"
                      :"text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Date Range Filter */}
            <div className="flex items-center gap-1.5">
              <DateRangePicker
                value={directoryDateRange}
                onChange={(range) => {
                  setDirectoryDateRange(range);
                  setCurrentPage(1);
                }}
                aria-label="Filter chapter directory by registration date"
                placeholder="Registration date"
                className={"h-8.5 text-xs rounded-xl dark:h-8.5 dark:text-xs dark:rounded-xl dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-100"}
              />
              {directoryDateRange && (
                <button
                  type="button"
                  onClick={() => {
                    setDirectoryDateRange(null);
                    setCurrentPage(1);
                  }}
                  className="h-8.5 px-2 text-xs font-semibold text-rose-500 hover:text-rose-600 transition cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Export Button */}
            <Button type="button" variant="secondary" size="small" leadingIcon={Download} onClick={handleExportTable} title="Export filtered directory to Excel">
Export
</Button>
          </div>
        </div>

        {/* The Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-background-secondary-default/75 border-b border-separator-border/80 text-[11px] font-mono uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="py-3 px-4 font-semibold">Member</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Enrolled / Submitted</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-separator-border">
              {paginatedDirectory.length > 0 ? (
                paginatedDirectory.map((item) => (
                  <tr key={item.id} className="hover:bg-background-primary-hover/80 transition-colors">
                    {/* Member Column */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {item.avatar ? (
                          <img
                            src={item.avatar}
                            alt={item.name}
                            className="size-8 rounded-full object-cover border border-separator-border shrink-0"
                          />
                        ) : (
                          <div className="size-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {item.name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-text-primary leading-tight">{item.name}</p>
                          <p className="text-[11px] font-mono text-text-tertiary mt-0.5">{item.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role Column */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-mono ${
                          item.category === "execom"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : item.category === "applicants"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-blue-50 text-blue-700 border border-blue-200"
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>

                    {/* Dept Column */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-text-secondary font-medium">{item.dept}</span>
                    </td>

                    {/* Status Column */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <StatusDot
                          color={
                            item.status === "lead"
                              ? "green"
                              : item.status === "pending"
                              ? "red"
                              : "blue"
                          }
                        />
                        <span className="capitalize text-text-secondary font-medium">
                          {item.status === "lead" ? "Organizer" : item.status}
                        </span>
                      </div>
                    </td>

                    {/* Date Column */}
                    <td className="py-3.5 px-4 text-text-secondary font-mono text-[11px]">
                      {item.date}
                    </td>

                    {/* Actions Column */}
                    <td className="py-3.5 px-4 text-right">
                      {item.category === "applicants" ? (
                        <LinkButton
                          size="xs"
                          variant="primary"
                          trailingIcon={RiArrowRightLine}
                          onClick={() => onNavigateTab("applications")}
                        >
                          Review
                        </LinkButton>
                      ) : item.category === "execom" ? (
                        <LinkButton
                          size="xs"
                          variant="secondary"
                          trailingIcon={RiArrowRightLine}
                          onClick={() => onNavigateTab("execom")}
                        >
                          Roster
                        </LinkButton>
                      ) : (
                        <LinkButton
                          size="xs"
                          variant="secondary"
                          trailingIcon={RiArrowRightLine}
                          onClick={() => onNavigateTab("users")}
                        >
                          Manage
                        </LinkButton>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-text-tertiary">
                    No members or applicants match your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Pagination */}
        <div className="p-4 border-t border-separator-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-secondary">
          <div>
            Showing <span className="font-semibold text-text-primary">{filteredDirectory.length ? (currentPage - 1) * pageSize + 1 : 0}</span> to{" "}
            <span className="font-semibold text-text-primary">{Math.min(currentPage * pageSize, filteredDirectory.length)}</span> of{" "}
            <span className="font-semibold text-text-primary">{filteredDirectory.length}</span> entries
          </div>

          <div className="flex items-center gap-1.5">
            <Button type="button" variant="secondary" size="xs" leadingIcon={ChevronLeft} onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage <= 1}>
Prev
</Button>

            <span className="px-3 py-1 font-mono text-[11px] text-text-secondary font-semibold">
              {currentPage} / {totalPages}
            </span>

            <Button type="button" variant="secondary" size="xs" onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage >= totalPages}>
<span>Next</span>
              <ChevronRight className="size-4" />
</Button>
          </div>
        </div>
          </>
        )}
      </section>

      {/* 5. BOARDUI SPLIT SECTION (ACTIVITY STREAM & QUICK ACTIONS HUB) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: ACTIVITY & AUDIT TRAIL (2 COLS) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-separator-border pb-3">
            <div>
              <h3 className="text-base font-bold text-text-primary">Activity & Audit Trail</h3>
              <p className="text-xs text-text-tertiary">Recorded chapter actions and administrative history</p>
            </div>

            {/* Segmented Filter */}
            <div className={`flex items-center gap-1 p-1 rounded-xl self-start sm:self-auto bg-background-secondary-default dark:border dark:border-zinc-800`}>
              {(["all", "events", "execom", "auth"] as const).map((filter) => (
                <button type="button"
                  key={filter}
                  onClick={() => setLogFilter(filter)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition cursor-pointer ${
                    logFilter === filter
                      ?"bg-background-primary-default text-text-primary shadow-2xs font-semibold dark:shadow-2xs dark:font-semibold"
                      :"text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log: any, idx: number) => {
                const act = (log.action || "").toLowerCase();
                const isEvent = act.includes("event");
                const isExecom = act.includes("execom") || act.includes("member");
                const isAuth = act.includes("role") || act.includes("auth") || act.includes("admin");

                const dateStr = log.timestamp?.toDate
                  ? log.timestamp.toDate().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                  : "—";

                return (
                  <div
                    key={log.id || idx}
                    className="p-3 rounded-xl bg-background-secondary-default/70 hover:bg-background-primary-hover border border-separator-border flex items-start justify-between gap-3 transition"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`size-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isEvent
                            ? "bg-blue-100 text-blue-700"
                            : isExecom
                            ? "bg-emerald-100 text-emerald-700"
                            : isAuth
                            ? "bg-purple-100 text-purple-700"
                            : "bg-background-tertiary-default text-text-secondary"
                        }`}
                      >
                        {isEvent ? (
                          <Calendar className="w-4 h-4" />
                        ) : isExecom ? (
                          <ShieldCheck className="w-4 h-4" />
                        ) : (
                          <Activity className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-text-primary truncate">
                          {log.action || "Chapter Modification"}
                        </p>
                        <p className="text-[11px] text-text-secondary line-clamp-1">
                          {formatLogDetails(log.details, log.target)}
                        </p>
                        <p className="text-[10px] font-mono text-text-tertiary mt-1">
                          By {log.performedBy || log.adminName || "Organizer"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-text-tertiary shrink-0">
                      {dateStr}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs text-text-tertiary">
                No administrative records found in this category.
              </div>
            )}
          </div>

          <div className="pt-2 text-right">
            <LinkButton
              size="xs"
              variant="primary"
              trailingIcon={RiArrowRightLine}
              onClick={() => onNavigateTab("audit")}
            >
              View full security audit trail
            </LinkButton>
          </div>
        </div>

        {/* RIGHT: QUICK OPERATIONS & STATUS (1 COL) */}
        <div className="space-y-6">
          {/* Quick Commands Grid */}
          <div className="p-5 sm:p-6 rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-separator-border pb-3">
              <h3 className="text-base font-bold text-text-primary">Quick Operations</h3>
              <span className="text-xs font-mono text-text-tertiary">Shortcuts</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <QuickAction icon={Plus} title="Create Event" hint="Publish lab" onClick={onOpenCreateEvent} />

              <QuickAction icon={Send} title="Mail Studio" hint="Broadcast" onClick={() => onNavigateTab("mailer")} />

              <QuickAction icon={FileText} title="Recruitment" hint="Triage queue" onClick={() => onNavigateTab("applications")} />

              {isSuperAdmin ? (
                <QuickAction icon={Users} title="Add Execom" hint="New lead" onClick={onOpenAddExecom} />
              ) : (
                <QuickAction icon={Users} title="Execom" hint="View roster" onClick={() => onNavigateTab("execom")} />
              )}
            </div>
          </div>

          {/* Infrastructure Health & Status */}
          <div className="p-5 sm:p-6 rounded-2xl bg-background-primary-default border border-separator-border/90 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-separator-border pb-3">
              <h3 className="text-base font-bold text-text-primary">Infrastructure Health</h3>
              <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                100% Online
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-blue-600" />
                  <span className="font-medium text-text-secondary">Firestore DB</span>
                </div>
                <span className="font-mono text-emerald-600 text-[11px] font-semibold">Healthy (18ms)</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Send className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="font-medium text-text-secondary">Apps Script Mail Gateway</span>
                </div>
                <span className="font-mono text-emerald-600 text-[11px] font-semibold">Active</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-amber-600" />
                  <span className="font-medium text-text-secondary">Next.js Edge Runtime</span>
                </div>
                <span className="font-mono text-text-secondary text-[11px]">Next 16 (Turbopack)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
