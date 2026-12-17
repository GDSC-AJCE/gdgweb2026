"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, LogOut, User } from "lucide-react";
import Portrait from "@/components/site/Portrait";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import type { AdminTab } from "@/components/admin/AdminSidebar";
import { NotificationCenter, type NotificationCenterItem } from "@/components/application/notification-center/notification-center";

interface AdminHeaderProps {
  title: string;
  subtitle: string;
  activeTab?: string;
  onNavigateTab?: (tab: any) => void;
  notifications?: NotificationCenterItem[];
  onOpenSearch?: () => void;
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
}

export default function AdminHeader({
  title,
  subtitle,
  onNavigateTab,
  notifications = [],
}: AdminHeaderProps) {
  const { user, userData, isAdmin, logOut } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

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
        : "Organizer";
  const userName = user?.displayName || user?.email?.split("@")[0] || "Chapter Lead";
  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleNotificationAction = (_id: string, actionId: string) => {
    const target: Record<string, AdminTab> = {
      "review-app": "applications",
      "view-events": "events",
      "view-certs": "certificates",
    };
    if (target[actionId]) {
      onNavigateTab?.(target[actionId]);
      setShowNotifications(false);
    }
  };

  return (
    <section className="relative z-20 mx-auto -mt-14 max-w-[1440px] px-4 sm:px-6">
      <div className="site-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-white bg-tag-yellow shadow-sm ring-4 ring-site-wash sm:h-16 sm:w-16">
            <Portrait name={userName} src={user?.photoURL ?? undefined} alt="" initialsClassName="text-[22px]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="site-title truncate text-[22px] leading-tight sm:text-[26px]">{title}</h1>
              <Badge variant={isAdmin ? "tag-blue" : "tag-yellow"}>{roleLabel}</Badge>
            </div>
            <p className="mt-0.5 truncate text-[14px] text-site-muted">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((s) => !s)}
              aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
              aria-expanded={showNotifications}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-site-line bg-site-wash text-site-ink transition-colors hover:bg-site-fill focus-visible:outline-2 focus-visible:outline-g-blue"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-g-red px-1 text-[10px] font-bold text-white ring-2 ring-white"
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-12 z-50 w-[360px] max-w-[90vw] shadow-xl sm:w-[420px]">
                <NotificationCenter
                  title="Notifications"
                  notifications={notifications}
                  onAction={handleNotificationAction}
                  emptyMessage="You're all caught up — new applications and activity will show up here."
                  className="w-full rounded-site-card border border-site-line"
                />
              </div>
            )}
          </div>

          <Button variant="frame" size="square" asChild>
            <Link href="/profile">
              <User className="h-4 w-4" /> Profile
            </Link>
          </Button>

          <Button variant="blue" size="square" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" /> Exit to site
            </Link>
          </Button>

          {user && (
            <button
              type="button"
              onClick={() => void logOut()}
              aria-label="Sign out"
              title="Sign out"
              className="grid h-10 w-10 place-items-center rounded-full border border-site-line bg-white text-site-muted transition-colors hover:border-tag-red hover:bg-tag-red/50 hover:text-g-red focus-visible:outline-2 focus-visible:outline-g-blue"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
