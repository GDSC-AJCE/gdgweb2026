"use client";

import type { ElementType } from "react";
import {
  CalendarDays,
  ChevronRight,
  Globe,
  History,
  Images,
  LayoutDashboard,
  Lock,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

export type AdminTab =
  | "overview"
  | "analytics"
  | "execom"
  | "events"
  | "events-list"
  | "calendar"
  | "certificates"
  | "newsletter"
  | "mailer"
  | "gallery"
  | "users"
  | "applications"
  | "funds"
  | "audit"
  | "website";

interface NavSection {
  id: AdminTab;
  matches: AdminTab[];
  label: string;
  description: string;
  icon: ElementType;
  tint: string;
  accentDot: string;
  adminOnly?: boolean;
  badge?: number;
}

export interface SubTabOption {
  id: AdminTab;
  label: string;
  adminOnly?: boolean;
  badge?: number;
}

export function getSubTabsForActiveTab(
  activeTab: AdminTab,
  { isSuperAdmin, pendingApplicationsCount }: { isSuperAdmin: boolean; pendingApplicationsCount: number }
): SubTabOption[] {
  if (activeTab === "overview" || activeTab === "analytics" || activeTab === "funds") {
    return [
      { id: "overview", label: "Overview" },
      ...(isSuperAdmin ? [{ id: "funds" as AdminTab, label: "Finance & Treasury", adminOnly: true }] : []),
    ];
  }
  if (activeTab === "events" || activeTab === "events-list" || activeTab === "calendar" || activeTab === "certificates") {
    return [
      { id: "events", label: "Manage Events" },
      { id: "events-list", label: "Data Table" },
      { id: "calendar", label: "Calendar" },
      { id: "certificates", label: "Certificates" },
    ];
  }
  if (activeTab === "execom" || activeTab === "applications") {
    return [
      { id: "execom", label: "Execom Leads" },
      { id: "applications", label: "Applications", badge: pendingApplicationsCount || undefined },
    ];
  }
  return [];
}

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  pendingApplicationsCount?: number;
  isSuperAdmin?: boolean;
  stats?: {
    eventsCount: number;
    membersCount: number;
    execomCount: number;
  };
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
}

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  pendingApplicationsCount = 0,
  isSuperAdmin = true,
  stats,
}: AdminSidebarProps) {
  const sections: NavSection[] = [
    {
      id: "overview",
      matches: ["overview", "analytics", "funds"],
      label: "Overview",
      description: "Stats, pulse & treasury",
      icon: LayoutDashboard,
      tint: "bg-tag-blue",
      accentDot: "bg-g-blue",
    },
    {
      id: "events",
      matches: ["events", "events-list", "calendar", "certificates"],
      label: "Events",
      description: "Workshops, calendar & certs",
      icon: CalendarDays,
      tint: "bg-tag-green",
      accentDot: "bg-g-green",
    },
    {
      id: "mailer",
      matches: ["mailer", "newsletter"],
      label: "Mail Studio",
      description: "Templates & broadcasts",
      icon: Send,
      tint: "bg-tag-yellow",
      accentDot: "bg-g-yellow",
    },
    {
      id: "execom",
      matches: ["execom", "applications"],
      label: "Execom",
      description: "Leads & applications",
      icon: ShieldCheck,
      tint: "bg-tag-red",
      accentDot: "bg-g-red",
      badge: pendingApplicationsCount || undefined,
    },
    {
      id: "users",
      matches: ["users"],
      label: "Directory",
      description: "Members & roles",
      icon: Users,
      tint: "bg-tag-lilac",
      accentDot: "bg-g-blue",
      adminOnly: true,
    },
    {
      id: "website",
      matches: ["website"],
      label: "Website",
      description: "Pages & visibility",
      icon: Globe,
      tint: "bg-tag-blue",
      accentDot: "bg-g-blue",
    },
    {
      id: "gallery",
      matches: ["gallery"],
      label: "Gallery",
      description: "Albums & event photos",
      icon: Images,
      tint: "bg-tag-green",
      accentDot: "bg-g-green",
    },
    {
      id: "audit",
      matches: ["audit"],
      label: "Audit Trail",
      description: "Security & logs",
      icon: History,
      tint: "bg-tag-red",
      accentDot: "bg-g-red",
      adminOnly: true,
    },
  ];

  const isSectionActive = (sec: NavSection) => sec.matches.includes(activeTab);

  return (
    <>
      {/* Mobile / Tablet horizontal pill nav */}
      <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
        {sections.map((sec) => {
          const locked = Boolean(sec.adminOnly && !isSuperAdmin);
          const active = isSectionActive(sec);
          const Icon = sec.icon;
          return (
            <button
              key={sec.id}
              type="button"
              disabled={locked}
              onClick={() => !locked && onSelectTab(sec.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-all",
                active
                  ? "border-g-blue/30 bg-site-wash text-site-ink shadow-xs"
                  : "border-site-line bg-white text-site-body hover:bg-site-wash",
                locked && "cursor-not-allowed opacity-50"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {sec.label}
              {sec.badge ? (
                <span className="rounded-full bg-g-red px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {sec.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Desktop Campus Sky sidebar matching /profile */}
      <aside className="hidden w-full self-start space-y-4 lg:sticky lg:top-6 lg:block lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:pr-1">
        {stats && (
          <div className="site-card p-5">
            <p className="text-[14px] font-semibold text-site-ink">Chapter pulse</p>
            <div className="mt-3 flex gap-1.5" aria-hidden>
              <span className="h-2.5 flex-1 rounded-full bg-g-blue" />
              <span className="h-2.5 flex-1 rounded-full bg-g-red" />
              <span className="h-2.5 flex-1 rounded-full bg-g-yellow" />
              <span className="h-2.5 flex-1 rounded-full bg-g-green" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-site-control bg-site-wash px-2 py-2">
                <p className="text-[16px] font-bold text-site-ink tabular-nums">{stats.eventsCount}</p>
                <p className="text-[11px] font-medium text-site-muted">Events</p>
              </div>
              <div className="rounded-site-control bg-site-wash px-2 py-2">
                <p className="text-[16px] font-bold text-site-ink tabular-nums">{stats.membersCount}</p>
                <p className="text-[11px] font-medium text-site-muted">Members</p>
              </div>
              <div className="rounded-site-control bg-site-wash px-2 py-2">
                <p className="text-[16px] font-bold text-site-ink tabular-nums">{stats.execomCount}</p>
                <p className="text-[11px] font-medium text-site-muted">Execom</p>
              </div>
            </div>
          </div>
        )}

        <nav aria-label="Admin navigation" className="space-y-2.5">
          {sections.map((sec) => {
            const locked = Boolean(sec.adminOnly && !isSuperAdmin);
            const active = isSectionActive(sec);
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                disabled={locked}
                onClick={() => !locked && onSelectTab(sec.id)}
                className={cn(
                  "site-card group flex w-full items-center gap-3.5 p-3.5 text-left transition-all duration-200",
                  active
                    ? "border-g-blue/35 bg-site-wash/90 ring-2 ring-g-blue/20"
                    : "hover:bg-site-wash/50",
                  locked && "cursor-not-allowed opacity-55"
                )}
              >
                <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-site-control", sec.tint)}>
                  <Icon className="h-5 w-5 text-site-ink" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={cn("truncate text-[15px] text-site-ink", active ? "font-bold" : "font-semibold")}>
                      {sec.label}
                    </span>
                    {sec.badge ? <Badge variant="tag-red">{sec.badge}</Badge> : null}
                  </span>
                  <span className="block truncate text-[12px] text-site-muted">{sec.description}</span>
                </span>
                {locked ? (
                  <Lock className="h-4 w-4 shrink-0 text-site-muted" aria-hidden />
                ) : (
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 shrink-0 transition-all duration-200",
                      active
                        ? "translate-x-0 text-g-blue opacity-100"
                        : "text-site-muted opacity-0 group-hover:translate-x-0.5 group-hover:opacity-70"
                    )}
                    aria-hidden
                  />
                )}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
