"use client";

import { useEffect, useRef, useState } from "react";
import { RiArrowLeftLine, RiLogoutBoxRLine, RiNotification3Line, RiShieldCheckLine } from "@remixicon/react";
import { UserAvatar } from "@/components/admin/UserAvatar";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { Chip } from "@/components/base/badges/chip";
import { IconButton } from "@/components/base/buttons/icon-button";
import { ButtonLink } from "@/components/base/buttons/button";
import { useAuth } from "@/context/AuthContext";
import type { AdminTab } from "@/components/admin/AdminSidebar";
import { NotificationCenter, type NotificationCenterItem } from "@/components/application/notification-center/notification-center";

interface AdminHeaderProps {
  title: string;
  subtitle: string;
  activeTab?: string;
  onNavigateTab?: (tab: any) => void;
  /** Real notifications derived by the page (pending applications, audit log). */
  notifications?: NotificationCenterItem[];
  onOpenSearch?: () => void;
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
}

const TAB_CATEGORY_MAP: Record<string, { category: { label: string; tab?: AdminTab }; current: string }> = {
  overview: {
    category: { label: "Home", tab: "overview" },
    current: "Overview",
  },
  funds: {
    category: { label: "Home", tab: "overview" },
    current: "Finance & Treasury",
  },
  analytics: {
    category: { label: "Home", tab: "overview" },
    current: "Overview",
  },
  events: {
    category: { label: "Events", tab: "events" },
    current: "Manage Events",
  },
  "events-list": {
    category: { label: "Events", tab: "events" },
    current: "Events Data Table",
  },
  calendar: {
    category: { label: "Events", tab: "events" },
    current: "Calendar & Schedule",
  },
  certificates: {
    category: { label: "Events", tab: "events" },
    current: "Certificates & Credentials",
  },
  execom: {
    category: { label: "Leadership", tab: "execom" },
    current: "Execom Leads",
  },
  applications: {
    category: { label: "Leadership", tab: "execom" },
    current: "Recruitment Pipeline",
  },
  users: {
    category: { label: "Directory", tab: "users" },
    current: "Members & Permissions",
  },
  newsletter: {
    category: { label: "Communications", tab: "mailer" },
    current: "Tech Newsletter",
  },
  mailer: {
    category: { label: "Communications", tab: "mailer" },
    current: "Mail Studio",
  },
  website: {
    category: { label: "System", tab: "website" },
    current: "Website Configuration",
  },
  audit: {
    category: { label: "System", tab: "audit" },
    current: "Security Audit Trail",
  },
};

export default function AdminHeader({
  title,
  subtitle,
  activeTab,
  onNavigateTab,
  notifications = [],
}: AdminHeaderProps) {
  const { user, userData, isAdmin, logOut } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close the notifications popover on outside click / Escape.
  useEffect(() => {
    if (!showNotifications) return;
    const onDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowNotifications(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showNotifications]);

  const roleLabel = isAdmin
    ? "Super Admin"
    : userData?.role === "core-manage"
      ? "Core Manager"
      : userData?.role === "core"
        ? "Core Lead"
        : null;
  const userName = user?.displayName || user?.email?.split("@")[0] || "Chapter Lead";

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleNotificationAction = (_id: string, actionId: string) => {
    const target: Record<string, AdminTab> = { "review-app": "applications", "view-events": "events", "view-certs": "certificates" };
    if (target[actionId]) {
      onNavigateTab?.(target[actionId]);
      setShowNotifications(false);
    }
  };

  const crumbs = (activeTab && TAB_CATEGORY_MAP[activeTab]) || {
    category: { label: "Workspace", tab: "overview" as AdminTab },
    current: title || activeTab || "Dashboard",
  };

  return (
    <header className="keep-bg -mx-5 -mt-5 flex select-none flex-col justify-between gap-4 border-b border-site-line px-5 pb-5 pt-5 dark:border-white/10 sm:-mx-7 sm:-mt-7 sm:px-7 sm:pt-6 md:flex-row md:items-end">
      <div className="min-w-0">
        <Breadcrumb aria-label="Admin breadcrumb" className="mb-2">
          <BreadcrumbItem icon={RiShieldCheckLine} onClick={() => onNavigateTab?.("overview")}>
            GDG Admin
          </BreadcrumbItem>
          {crumbs.category && (
            <BreadcrumbItem onClick={crumbs.category.tab ? () => onNavigateTab?.(crumbs.category.tab) : undefined}>
              {crumbs.category.label}
            </BreadcrumbItem>
          )}
          <BreadcrumbItem current>{crumbs.current}</BreadcrumbItem>
        </Breadcrumb>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="site-title text-[27px] leading-[1.05] sm:text-[34px]">{title}</h1>
          {roleLabel && (
            <Chip color={isAdmin ? "blue" : "lime"} variant="caption">
              {roleLabel}
            </Chip>
          )}
        </div>
        <p className="mt-1.5 max-w-2xl text-body-regular text-text-secondary">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
        <div className="relative" ref={notifRef}>
          <IconButton
            icon={RiNotification3Line}
            aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((s) => !s)}
          />
          {unreadCount > 0 && (
            <span
              aria-hidden
              className="pointer-events-none absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-g-red text-caption-2-semibold text-white ring-2 ring-background-primary-default"
            >
              {unreadCount}
            </span>
          )}
          {showNotifications && (
            <div className="absolute right-0 top-11 z-50 w-[380px] max-w-[92vw] shadow-xl sm:w-[430px]">
              <NotificationCenter
                title="Notifications"
                notifications={notifications}
                onAction={handleNotificationAction}
                emptyMessage="You're all caught up — new applications and activity will show up here."
                className="w-full rounded-lg"
              />
            </div>
          )}
        </div>

        <ButtonLink href="/" variant="secondary" size="medium" leadingIcon={RiArrowLeftLine}>
          Exit to site
        </ButtonLink>

        {user && (
          <div className="flex h-9 items-center gap-2 rounded-lg border border-site-line bg-background-primary-default pl-1 pr-1 dark:border-white/10">
            <UserAvatar size="sm" src={user.photoURL} name={userName} />
            <span className="hidden max-w-[120px] truncate text-body-medium text-text-primary sm:inline">{userName}</span>
            <IconButton size="small" icon={RiLogoutBoxRLine} aria-label="Sign out" onClick={() => void logOut()} className="border-0 shadow-none" />
          </div>
        )}
      </div>
    </header>
  );
}
