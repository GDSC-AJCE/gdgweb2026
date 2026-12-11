"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import type { Key } from "react-aria-components";
import {
  RiAwardLine,
  RiCalendarLine,
  RiCommandLine,
  RiDashboardLine,
  RiFileTextLine,
  RiGroupLine,
  RiHistoryLine,
  RiLayoutGridLine,
  RiListUnordered,
  RiLockLine,
  RiLogoutBoxRLine,
  RiMenuFoldLine,
  RiMenuUnfoldLine,
  RiMoonLine,
  RiSearchLine,
  RiSendPlaneLine,
  RiSettings3Line,
  RiShieldUserLine,
  RiSunLine,
  RiWalletLine,
} from "@remixicon/react";
import { UserAvatar } from "@/components/admin/UserAvatar";
import { IconButton } from "@/components/base/buttons/icon-button";
import { InputBase } from "@/components/base/input/input";
import { TreeView, TreeViewItem } from "@/components/base/tree-view/tree-view";
import GDGLogoMark from "@/components/ui/GDGLogoMark";
import { useAuth } from "@/context/AuthContext";
import { cx } from "@/utils/cx";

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
  | "users"
  | "applications"
  | "funds"
  | "audit"
  | "website";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  pendingApplicationsCount?: number;
  isSuperAdmin?: boolean;
  /** Kept for API compatibility: BoardUI tokens follow the `.dark` class on the page root. */
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
}

interface NavChild {
  id: AdminTab;
  label: string;
  icon: IconComponent;
  badge?: number;
  adminOnly?: boolean;
  keywords?: string[];
}

interface NavItem {
  id: AdminTab;
  label: string;
  icon: IconComponent;
  badge?: number;
  adminOnly?: boolean;
  keywords?: string[];
  children?: NavChild[];
}

const BRANCH_KEYS = ["branch-overview", "branch-events", "branch-execom"] as const;

/** Count / lock pill shown at the end of a nav row. */
function RowBadge({ badge, locked }: { badge?: number; locked?: boolean }) {
  if (badge) {
    return (
      <span className="rounded-full bg-text-destructive px-1.5 text-caption-2-semibold text-text-white tabular-nums">
        {badge}
      </span>
    );
  }
  if (locked) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-md bg-background-tertiary-default px-1.5 py-0.5 text-caption-2-medium text-text-secondary">
        <RiLockLine className="size-3" aria-hidden /> Admin
      </span>
    );
  }
  return null;
}

export default function AdminSidebar({
  activeTab,
  onSelectTab,
  pendingApplicationsCount = 0,
  isSuperAdmin = true,
  theme = "light",
  onToggleTheme,
}: AdminSidebarProps) {
  const { user, logOut } = useAuth();
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState<Set<Key>>(new Set(BRANCH_KEYS));
  const isDark = theme === "dark";

  const NAV: NavItem[] = useMemo(
    () => [
      {
        id: "overview",
        label: "Home",
        icon: RiDashboardLine,
        keywords: ["dashboard", "stats", "overview", "finance", "funds", "money", "treasury", "budget", "analytics", "metrics"],
        children: [
          { id: "overview", label: "Overview", icon: RiDashboardLine, keywords: ["dashboard", "stats", "analytics", "metrics"] },
          { id: "funds", label: "Finance", icon: RiWalletLine, adminOnly: true, keywords: ["funds", "money", "treasury", "budget"] },
        ],
      },
      {
        id: "events",
        label: "Manage Events",
        icon: RiCalendarLine,
        keywords: ["events", "calendar", "workshops", "roster", "hackathon", "attendees", "certificates", "credentials", "qr code", "badges"],
        children: [
          { id: "events", label: "Manage Events", icon: RiLayoutGridLine, keywords: ["cards", "posters", "rosters", "details"] },
          { id: "events-list", label: "Events Data Table", icon: RiListUnordered, keywords: ["table", "list", "sorting", "pagination"] },
          { id: "calendar", label: "Calendar", icon: RiCalendarLine, keywords: ["schedule", "dates"] },
          { id: "certificates", label: "Issue Certificates", icon: RiAwardLine, keywords: ["credentials", "qr code", "verify", "badges"] },
        ],
      },
      { id: "mailer", label: "Mail Studio", icon: RiSendPlaneLine, keywords: ["mail", "email", "broadcast", "newsletter", "dispatch"] },
      {
        id: "execom",
        label: "Execom",
        icon: RiShieldUserLine,
        badge: pendingApplicationsCount || undefined,
        keywords: ["leads", "officers", "core", "team", "applications", "recruitment", "candidates", "interviews"],
        children: [
          { id: "execom", label: "Execom Leads", icon: RiShieldUserLine, keywords: ["leads", "officers", "core", "team"] },
          {
            id: "applications",
            label: "Applications",
            icon: RiFileTextLine,
            badge: pendingApplicationsCount || undefined,
            keywords: ["recruitment", "interview", "candidates"],
          },
        ],
      },
      { id: "users", label: "Directory", icon: RiGroupLine, adminOnly: true, keywords: ["members", "students", "users"] },
      { id: "audit", label: "Audit Trail", icon: RiHistoryLine, adminOnly: true, keywords: ["logs", "history", "security"] },
    ],
    [pendingApplicationsCount],
  );

  // Keep the active tab's branch open.
  useEffect(() => {
    const branchFor: Partial<Record<AdminTab, string>> = {
      overview: "branch-overview",
      funds: "branch-overview",
      analytics: "branch-overview",
      events: "branch-events",
      "events-list": "branch-events",
      calendar: "branch-events",
      certificates: "branch-events",
      execom: "branch-execom",
      applications: "branch-execom",
    };
    const key = branchFor[activeTab];
    if (key) setExpanded((prev) => new Set([...prev, key]));
  }, [activeTab]);

  useEffect(() => {
    if (query.trim()) setExpanded(new Set(BRANCH_KEYS));
  }, [query]);

  const items = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return NAV;
    const hit = (label: string, keywords?: string[]) =>
      label.toLowerCase().includes(q) || Boolean(keywords?.some((k) => k.toLowerCase().includes(q)));
    return NAV.filter((i) => hit(i.label, i.keywords) || i.children?.some((c) => hit(c.label, c.keywords)));
  }, [NAV, query]);

  const name = user?.displayName || user?.email?.split("@")[0] || "Chapter Organizer";

  const onTreeSelect = (keys: unknown) => {
    if (keys === "all") return;
    const key = Array.from(keys as Set<Key>)[0] as string | undefined;
    if (!key) return;
    if (key === "branch-overview") onSelectTab("overview");
    else if (key === "branch-events") onSelectTab("events");
    else if (key === "branch-execom") onSelectTab("execom");
    else onSelectTab(key as AdminTab);
  };

  // Selected row: solid ink pill (inverts in dark mode) instead of BoardUI's faint wash.
  const rowClass = (extra?: string) => (state: { isSelected: boolean }) =>
    cx(
      "rounded-xl text-body-medium transition-colors",
      state.isSelected &&
        "!bg-text-primary !text-background-primary-default shadow-xs [&_svg]:!text-background-primary-default [&_bdi]:!text-background-primary-default",
      extra,
    );

  return (
    <aside
      aria-label="Admin navigation"
      className={cx(
        "flex w-full shrink-0 select-none flex-col gap-3 rounded-3xl border border-separator-border bg-background-primary-default shadow-sidebar",
        "lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] lg:self-start",
        collapsed ? "p-2.5 lg:w-[68px]" : "p-3 lg:w-64",
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        {/* Brand */}
        <div className={cx("flex shrink-0 items-center gap-2.5 px-1 pb-1", collapsed && "justify-center")}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-status-lime-background to-status-blue-background shadow-xs">
            <GDGLogoMark size="sm" />
          </span>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <p className="truncate text-headline-semibold text-text-primary">GDG AJCE</p>
              <p className="truncate text-caption-1-regular text-text-secondary">Admin console</p>
            </div>
          )}
        </div>

        {/* Search + collapse */}
        <div className={cx("flex shrink-0 items-center gap-2", collapsed && "justify-center")}>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <InputBase
                aria-label="Search admin sections"
                placeholder="Quick search"
                size="small"
                leadingIcon={RiSearchLine}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                trailingAddon={
                  query ? (
                    <button type="button" onClick={() => setQuery("")} className="rounded px-1 text-caption-2-semibold text-text-secondary hover:text-text-primary">
                      Esc
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 rounded bg-kbd-background px-1 text-caption-2-medium text-kbd-foreground">
                      <RiCommandLine className="size-3" aria-hidden />L
                    </span>
                  )
                }
              />
            </div>
          )}
          <div className="hidden lg:block">
            <IconButton
              size="small"
              icon={collapsed ? RiMenuUnfoldLine : RiMenuFoldLine}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((c) => !c)}
            />
          </div>
        </div>

        {/* Navigation */}
        {items.length === 0 ? (
          <div className="space-y-2 py-6 text-center">
            <p className="text-body-regular text-text-secondary">No matching sections</p>
            <button type="button" onClick={() => setQuery("")} className="text-caption-1-semibold text-text-primary underline-offset-2 hover:underline">
              Clear search
            </button>
          </div>
        ) : collapsed ? (
          <nav aria-label="Sections" className="flex min-h-0 flex-1 flex-col items-center gap-1.5 overflow-y-auto pt-1">
            {items.map((item) => {
              const active = activeTab === item.id || Boolean(item.children?.some((c) => c.id === activeTab));
              const locked = item.adminOnly && !isSuperAdmin;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={locked}
                  title={locked ? `${item.label} (Admin only)` : item.label}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onSelectTab(item.id)}
                  className={cx(
                    "relative flex size-10 items-center justify-center rounded-xl transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                    "disabled:cursor-not-allowed disabled:opacity-40",
                    active ? "bg-text-primary text-background-primary-default shadow-xs" : "text-foreground-icon-secondary hover:bg-background-secondary-default hover:text-text-primary",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {item.badge ? <span aria-hidden className="absolute right-1.5 top-1.5 size-2 rounded-full bg-text-destructive" /> : null}
                </button>
              );
            })}
          </nav>
        ) : (
          <nav aria-label="Sections" className="min-h-0 flex-1 overflow-y-auto pr-0.5 [scrollbar-width:thin]">
            <p className="mb-1.5 px-2 text-caption-2-semibold uppercase tracking-wider text-text-tertiary">Menu</p>
            <TreeView
              aria-label="Admin navigation"
              size="sm"
              showGuides
              selectionMode="single"
              selectedKeys={new Set<Key>([activeTab === "analytics" ? "overview" : activeTab])}
              onSelectionChange={onTreeSelect}
              expandedKeys={expanded}
              onExpandedChange={(keys) => setExpanded(keys as Set<Key>)}
              className="w-full gap-0.5 border-0 bg-transparent p-0 shadow-none"
            >
              {items.map((item) => {
                const locked = item.adminOnly && !isSuperAdmin;
                if (!item.children?.length) {
                  return (
                    <TreeViewItem
                      key={item.id}
                      id={item.id}
                      label={item.label}
                      icon={item.icon}
                      isDisabled={locked}
                      trailingContent={<RowBadge badge={item.badge} locked={locked} />}
                      className={rowClass()}
                    />
                  );
                }
                return (
                  <TreeViewItem
                    key={item.id}
                    id={`branch-${item.id}`}
                    label={item.label}
                    icon={item.icon}
                    trailingContent={<RowBadge badge={item.badge} />}
                    className={rowClass()}
                  >
                    {item.children.map((child) => {
                      const childLocked = child.adminOnly && !isSuperAdmin;
                      return (
                        <TreeViewItem
                          key={child.id}
                          id={child.id}
                          label={child.label}
                          icon={child.icon}
                          isDisabled={childLocked}
                          trailingContent={<RowBadge badge={child.badge} locked={childLocked} />}
                          className={rowClass()}
                        />
                      );
                    })}
                  </TreeViewItem>
                );
              })}
            </TreeView>
          </nav>
        )}
      </div>

      {/* Footer: appearance, settings, account */}
      <div className="shrink-0 space-y-2 border-t border-separator-border pt-3">
        <div className={cx("flex items-center gap-2", collapsed ? "flex-col" : "justify-between")}>
          <button
            type="button"
            onClick={() => onSelectTab("website")}
            aria-current={activeTab === "website" ? "page" : undefined}
            title="Settings"
            className={cx(
              "flex items-center rounded-xl text-body-medium transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              collapsed ? "size-10 justify-center" : "min-w-0 flex-1 gap-2.5 px-3 py-2 text-left",
              activeTab === "website" ? "bg-background-secondary-default text-text-primary" : "text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
            )}
          >
            <RiSettings3Line className="size-5 shrink-0" aria-hidden />
            {!collapsed && "Settings"}
          </button>

          {collapsed ? (
            <IconButton size="small" icon={isDark ? RiMoonLine : RiSunLine} aria-label={`Switch to ${isDark ? "light" : "dark"} mode`} onClick={onToggleTheme} />
          ) : (
            <div role="group" aria-label="Appearance" className="inline-flex shrink-0 gap-0.5 rounded-full bg-theme-toggle-sidebar-background p-0.5">
              {(["light", "dark"] as const).map((mode) => {
                const selected = (mode === "dark") === isDark;
                const Icon = mode === "dark" ? RiMoonLine : RiSunLine;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${mode} mode`}
                    onClick={() => !selected && onToggleTheme?.()}
                    className={cx(
                      "flex size-7 items-center justify-center rounded-full transition outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      selected ? "bg-theme-toggle-sidebar-selected-background text-text-primary shadow-xs" : "text-foreground-icon-tertiary hover:text-text-primary",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className={cx("flex items-center gap-2.5 rounded-2xl bg-background-secondary-default p-2", collapsed && "justify-center")}>
          <UserAvatar size="md" src={user?.photoURL} name={name} />
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-semibold text-text-primary">{name}</p>
                <p className="truncate text-caption-1-regular text-text-secondary">{user?.email || "Chapter admin"}</p>
              </div>
              <IconButton size="small" icon={RiLogoutBoxRLine} aria-label="Sign out" onClick={() => void logOut()} />
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
