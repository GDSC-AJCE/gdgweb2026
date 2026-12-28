"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  Timestamp,
  getCountFromServer,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { StatusDot } from "@/components/base/badges/status-dot";
import { LinkButton } from "@/components/base/buttons/link-button";
import AdminSidebar, { AdminTab, getSubTabsForActiveTab } from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import PageStage from "@/components/site/PageStage";
import CloudBank from "@/components/site/play/CloudBank";
import SkyClouds from "@/components/site/play/SkyClouds";
import { cn } from "@/lib/utils";
import { buildAdminNotifications } from "@/components/admin/adminNotifications";
import OverviewTab from "@/components/admin/tabs/OverviewTab";
import ExecomManagementTab from "@/components/admin/tabs/ExecomManagementTab";
import EventsManagementTab from "@/components/admin/tabs/EventsManagementTab";
import UsersManagementTab from "@/components/admin/tabs/UsersManagementTab";
import ApplicationsTab from "@/components/admin/tabs/ApplicationsTab";
import FundsTab from "@/components/admin/tabs/FundsTab";
import AuditLogsTab from "@/components/admin/tabs/AuditLogsTab";
import MailStudioTab from "@/components/admin/tabs/MailStudioTab";
import CertificatesTab from "@/components/admin/tabs/CertificatesTab";
import WebsiteManagementTab from "@/components/admin/tabs/WebsiteManagementTab";
import GalleryTab from "@/components/admin/tabs/GalleryTab";
import AddExecomMemberModal from "@/components/admin/modals/AddExecomMemberModal";
import CreateEventModal from "@/components/core/CreateEventModal";
import { AdminLoadingScreen, AdminRestrictedScreen, AdminSignInScreen } from "@/components/admin/AdminAuthScreens";
import RestrictedAccessCard from "@/components/admin/RestrictedAccessCard";
import ExecomDriveSettingsModal from "@/components/admin/modals/ExecomDriveSettingsModal";
import type { ExecomMember } from "@/lib/data/TeamData";
import { resolveName, formatNameFromEmail } from "@/lib/utils";

const TAB_METADATA: Record<AdminTab, { title: string; subtitle: string }> = {
  overview: {
    title: "Chapter Overview",
    subtitle: "High-level metrics, velocity indicators, and quick administrative actions.",
  },
  analytics: {
    title: "Chapter Analytics & Telemetry",
    subtitle: "Visual breakdowns of member velocity, workshop RSVPs, treasury cashflow, and department demographics.",
  },
  events: {
    title: "Manage Events & Rosters",
    subtitle: "Search, filter, inspect attendee registrations, export XLSX rosters, and manage event details.",
  },
  "events-list": {
    title: "Events Data Table",
    subtitle: "BoardUI TanStack table with multi-select, sorting, capacity bars, category filters, and XLSX roster export.",
  },
  calendar: {
    title: "Events Calendar & Schedule",
    subtitle: "Month-grid view of all chapter workshops, codelabs, hackathons, and lab meetings.",
  },
  certificates: {
    title: "Event Certificates & Credentials",
    subtitle: "Upload custom frames, auto-generate student certificates with unique QR codes, and dispatch via email.",
  },
  execom: {
    title: "Execom Leadership",
    subtitle: "Manage the official student organizing leads displayed on the public showcase.",
  },
  newsletter: {
    title: "Weekly Tech Newsletter",
    subtitle: "Draft, auto-generate, preview, and broadcast weekly developer updates to all active subscribers.",
  },
  mailer: {
    title: "Mail Studio & Dispatcher",
    subtitle: "Design templates with visual drag-and-drop editor, import Figma layouts, and broadcast personalized emails via Apps Script Gateway or Gmail SMTP.",
  },
  website: {
    title: "Website Configuration",
    subtitle: "Switch public pages and their sections on or off.",
  },
  gallery: {
    title: "Gallery & Albums",
    subtitle: "Create in-place albums, upload chapter photos to Cloud Storage, and manage featured covers.",
  },
  users: {
    title: "Members & Permissions",
    subtitle: "Search student accounts, view points/badges, and assign administrative roles.",
  },
  applications: {
    title: "Recruitment Pipeline",
    subtitle: "Review applications submitted by students eager to join the chapter Execom.",
  },
  funds: {
    title: "Chapter Treasury",
    subtitle: "Track incoming sponsorships, ticket allocations, and verified operational expenses.",
  },
  audit: {
    title: "Security Audit Trail",
    subtitle: "Immutable logs tracking all administrative role changes and publishing operations.",
  },
};

export default function AdminPage() {
  const { user, userData, isAdmin, loading: authLoading, googleSignIn } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as AdminTab;
      if (tabParam === "analytics") {
        return "overview";
      }
      if (tabParam && ["overview", "execom", "events", "events-list", "calendar", "certificates", "newsletter", "mailer", "website", "gallery", "users", "applications", "funds", "audit"].includes(tabParam)) {
        return tabParam;
      }
    }
    return "overview";
  });

  // Chapter Data States
  const [execomMembers, setExecomMembers] = useState<ExecomMember[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [funds, setFunds] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [loadingOverview, setLoadingOverview] = useState(true);

  // Dev preview bypass for local design verification
  const [isDevPreview, setIsDevPreview] = useState(false);

  // Theme is global (applied to <html> by ThemeProvider so portals inherit it).
  const { theme: adminTheme, toggleTheme: toggleAdminTheme } = useTheme();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      // Local design-verification bypass: never available in production builds.
      if (process.env.NODE_ENV !== "production" && params.get("dev") === "true") {
        setIsDevPreview(true);
      }
      const tabParam = params.get("tab") as AdminTab;
      if (tabParam === "analytics") {
        setActiveTab("overview");
      } else if (tabParam && ["overview", "execom", "events", "events-list", "calendar", "certificates", "newsletter", "mailer", "website", "gallery", "users", "applications", "funds", "audit"].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  // Modals
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [isAddExecomOpen, setIsAddExecomOpen] = useState(false);
  const [editingExecomMember, setEditingExecomMember] = useState<ExecomMember | null>(null);
  const [isPromotingToExecom, setIsPromotingToExecom] = useState(false);
  const [isDriveSettingsOpen, setIsDriveSettingsOpen] = useState(false);

  // Stats
  const [totalUsersCount, setTotalUsersCount] = useState(0);

  const hasAccess =
    Boolean(isAdmin) ||
    Boolean(userData?.is_admin) ||
    ["core", "core-manage", "admin"].includes(userData?.role);

  // Fetch Execom from Firestore (coreProfiles) — real records only, no static roster or invented defaults.
  const fetchExecom = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, "coreProfiles"));
      const byKey = new Map<string, ExecomMember>();

      snap.docs.forEach((d) => {
        const data = d.data();
        const email: string | undefined = data.email || undefined;
        const member: ExecomMember = {
          id: d.id,
          name: resolveName(data.name, data.displayName, data.fullName, email, "Unnamed member"),
          role: data.role || "",
          track: data.track || data.team || "",
          team: data.team || undefined,
          dept: data.dept || "",
          image: data.photoURL || data.avatarUrl || data.image || null,
          username: data.username || d.id,
          linkedin: data.linkedin || undefined,
          github: data.github || undefined,
          email,
          year: data.year || "",
          sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : undefined,
        };

        const key = (member.email || member.username || member.name).toLowerCase().replace(/[^a-z0-9]/g, "");
        const existing = byKey.get(key);
        byKey.set(
          key,
          existing
            ? { ...existing, ...member, id: member.id || existing.id, sortOrder: typeof member.sortOrder === "number" ? member.sortOrder : existing.sortOrder }
            : member,
        );
      });

      // Super-admin accounts are never listed as Execom.
      const isSuperAdminEmail = (email?: string) => {
        const e = (email || "").toLowerCase().trim();
        return e === "dsc@amaljyothi.ac.in" || e === "karthiksambhu123@gmail.com";
      };

      const execomOnly = Array.from(byKey.values()).filter((m) => !isSuperAdminEmail(m.email));
      execomOnly.sort((x, y) => {
        const orderX = typeof x.sortOrder === "number" ? x.sortOrder : 9999;
        const orderY = typeof y.sortOrder === "number" ? y.sortOrder : 9999;
        return orderX !== orderY ? orderX - orderY : x.name.localeCompare(y.name);
      });
      setExecomMembers(execomOnly);
    } catch (e) {
      console.error("Error fetching execom members:", e);
      setExecomMembers([]);
    }
  }, []);

  // Fetch Events (including participant subcollection counts for accurate rosters)
  const fetchEvents = useCallback(async () => {
    try {
      let rawList: any[] = [];
      try {
        const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        rawList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      } catch {
        const snap = await getDocs(collection(db, "events"));
        rawList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        rawList.sort((a: any, b: any) => {
          const tA = a.createdAt?.seconds || (a.createdAt ? new Date(a.createdAt).getTime() : 0);
          const tB = b.createdAt?.seconds || (b.createdAt ? new Date(b.createdAt).getTime() : 0);
          return tB - tA;
        });
      }

      const enriched = await Promise.all(
        rawList.map(async (ev) => {
          try {
            const countSnap = await getCountFromServer(collection(db, "events", ev.id, "participants"));
            return { ...ev, participantsCount: countSnap.data().count };
          } catch {
            return ev;
          }
        })
      );
      setEvents(enriched);
    } catch (e) {
      console.error("Error fetching events:", e);
    }
  }, []);

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, "users"));
      setUsersList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setTotalUsersCount(snap.size);
    } catch (e) {
      console.error("Error fetching users:", e);
    }
  }, []);

  // Fetch Applications with hydration from user profiles & answers
  const fetchApplications = useCallback(async () => {
    setLoadingApplications(true);
    try {
      let snap;
      try {
        const q = query(collection(db, "execomApplications"), orderBy("submittedAt", "desc"));
        snap = await getDocs(q);
      } catch {
        snap = await getDocs(collection(db, "execomApplications"));
      }

      const rawApps = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // Fetch users map to hydrate missing candidate details
      let usersMap = new Map<string, any>();
      let emailToUserMap = new Map<string, any>();
      try {
        const usersSnap = await getDocs(collection(db, "users"));
        usersSnap.docs.forEach((u) => {
          const data = u.data();
          usersMap.set(u.id, data);
          if (data.email) emailToUserMap.set(data.email.toLowerCase().trim(), data);
        });
      } catch (userErr) {
        console.warn("Could not fetch users map for application hydration:", userErr);
      }

      const enrichedApps = rawApps.map((app: any) => {
        const email = (app.email || app.userEmail || app.answers?.email || "").trim();

        const userProfile =
          (app.userId ? usersMap.get(app.userId) : null) ||
          (email ? emailToUserMap.get(email.toLowerCase()) : null);

        const answers = app.answers || {};

        // Check if answers contain custom questions for name
        let answerName = answers.name || answers.fullName || answers["Full Name"] || answers["Name"] || answers["Candidate Name"];
        if (!answerName) {
          for (const key of Object.keys(answers)) {
            if (key.toLowerCase().includes("name") && typeof answers[key] === "string" && answers[key].trim()) {
              answerName = answers[key].trim();
              break;
            }
          }
        }

        // Avoid generic chapter names like "Google Developers Group Kerala" or "GDSC AJCE"
        const isGenericChapterName = (val?: string) =>
          Boolean(
            val &&
              (val.toLowerCase().includes("developers group") ||
                val.toLowerCase().includes("gdsc") ||
                val.toLowerCase() === "member" ||
                val.toLowerCase() === "applicant")
          );

        const cleanRaw = (val?: string) => (val && !isGenericChapterName(val) ? val.trim() : "");

        const name = resolveName(
          cleanRaw(app.name) || cleanRaw(app.fullName) || cleanRaw(app.displayName) || cleanRaw(app.candidateName) || cleanRaw(app.applicantName),
          cleanRaw(answerName),
          cleanRaw(userProfile?.name) || cleanRaw(userProfile?.fullName) || cleanRaw(userProfile?.displayName),
          email,
          formatNameFromEmail(email) || "Applicant"
        );

        const phone =
          app.phone ||
          app.phoneNumber ||
          answers.phone ||
          answers.phoneNumber ||
          userProfile?.phoneNumber ||
          userProfile?.phone ||
          "";

        const department =
          app.department ||
          app.dept ||
          answers.department ||
          answers.dept ||
          userProfile?.department ||
          userProfile?.dept ||
          "";

        const semester =
          app.semester ||
          app.sem ||
          answers.semester ||
          answers.sem ||
          userProfile?.semester ||
          "";

        const interests =
          (Array.isArray(app.interests) && app.interests.length > 0)
            ? app.interests
            : answers.track
            ? (Array.isArray(answers.track) ? answers.track : [answers.track])
            : answers.interests
            ? (Array.isArray(answers.interests) ? answers.interests : [answers.interests])
            : answers.domain
            ? [answers.domain]
            : [];

        const whyJoin =
          app.whyJoin ||
          answers.whyJoin ||
          answers.motivation ||
          answers.statement ||
          "";

        const photoURL =
          app.photoURL ||
          app.avatarUrl ||
          app.image ||
          userProfile?.photoURL ||
          userProfile?.avatarUrl ||
          null;

        return {
          ...app,
          name,
          email,
          phone,
          department,
          semester,
          interests,
          whyJoin,
          photoURL,
        };
      });

      enrichedApps.sort((a: any, b: any) => {
        const tA = a.submittedAt?.toMillis ? a.submittedAt.toMillis() : (a.submittedAt ? new Date(a.submittedAt).getTime() : 0);
        const tB = b.submittedAt?.toMillis ? b.submittedAt.toMillis() : (b.submittedAt ? new Date(b.submittedAt).getTime() : 0);
        return tB - tA;
      });

      setApplications(enrichedApps);
    } catch (e) {
      console.error("Error fetching applications:", e);
    } finally {
      setLoadingApplications(false);
    }
  }, []);

  // Fetch Funds
  const fetchFunds = useCallback(async () => {
    try {
      const q = query(collection(db, "funds"), orderBy("date", "desc"));
      const snap = await getDocs(q);
      setFunds(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error("Error fetching funds:", e);
    }
  }, []);

  // Fetch Audit Logs
  const fetchAuditLogs = useCallback(async () => {
    try {
      const q = query(collection(db, "auditLogs"), orderBy("timestamp", "desc"));
      const snap = await getDocs(q);
      setAuditLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error("Error fetching audit logs:", e);
    }
  }, []);

  // Refresh All Data
  const refreshAll = useCallback(async () => {
    setLoadingOverview(true);
    try {
      await Promise.allSettled([
        fetchExecom(),
        fetchEvents(),
        fetchUsers(),
        fetchApplications(),
        fetchFunds(),
        fetchAuditLogs(),
      ]);
    } finally {
      setLoadingOverview(false);
    }
  }, [fetchExecom, fetchEvents, fetchUsers, fetchApplications, fetchFunds, fetchAuditLogs]);

  useEffect(() => {
    if ((user && hasAccess) || isDevPreview) {
      refreshAll();
    }
  }, [user, hasAccess, isDevPreview, refreshAll]);

  // AUTH STATES: loading / signed out / not an organizer
  if (authLoading && !isDevPreview) return <AdminLoadingScreen />;
  if (!user && !isDevPreview) return <AdminSignInScreen onSignIn={googleSignIn} />;
  if (!hasAccess && !isDevPreview) return <AdminRestrictedScreen email={user?.email} />;

  // AUTH STATE 4: AUTHORIZED ADMIN CONSOLE
  const isSuperAdmin = Boolean(isAdmin || userData?.is_admin || userData?.role === "admin");
  const pendingCount = applications.filter((a) => (a.status || "pending") === "pending").length;
  const adminName = user?.displayName || user?.email || "Chapter Organizer";
  const headerNotifications = buildAdminNotifications({ applications, auditLogs });
  const subTabs = getSubTabsForActiveTab(activeTab, {
    isSuperAdmin,
    pendingApplicationsCount: pendingCount,
  });

  return (
    <main className="min-h-screen select-none overflow-x-clip bg-white text-site-ink">
      <PageStage className="hero-sky px-5 pb-20 pt-10 sm:pb-24 sm:pt-12">
        <SkyClouds layout="page" />
        <div className="relative mx-auto max-w-[1440px]" />
        <CloudBank />
      </PageStage>

      <AdminHeader
        notifications={headerNotifications}
        title={TAB_METADATA[activeTab].title}
        subtitle={TAB_METADATA[activeTab].subtitle}
        activeTab={activeTab}
        theme={adminTheme}
        onNavigateTab={setActiveTab}
      />

      <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-6">
        <div className="grid items-start gap-5 lg:grid-cols-[290px_1fr]">
          <AdminSidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            pendingApplicationsCount={pendingCount}
            isSuperAdmin={isSuperAdmin}
            stats={{
              eventsCount: events.length,
              membersCount: totalUsersCount || usersList.length,
              execomCount: execomMembers.length,
            }}
            theme={adminTheme}
            onToggleTheme={toggleAdminTheme}
          />

          <div className="w-full min-w-0 space-y-4">
            {subTabs.length > 0 && (
              <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-site-line bg-site-wash p-1.5">
                {subTabs.map((sub) => {
                  const isActiveSub = activeTab === sub.id || (sub.id === "overview" && activeTab === "analytics");
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setActiveTab(sub.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all",
                        isActiveSub
                          ? "bg-white text-site-ink shadow-xs"
                          : "text-site-muted hover:text-site-ink"
                      )}
                    >
                      {sub.label}
                      {sub.badge ? (
                        <span className="rounded-full bg-g-red px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                          {sub.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="site-card w-full min-w-0 p-5 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                {(activeTab === "overview" || activeTab === "analytics") && (
                  <OverviewTab
                    stats={{
                      totalUsers: totalUsersCount || usersList.length,
                      coreUsers: execomMembers.length,
                      totalEvents: events.length,
                      pendingApplications: pendingCount,
                      totalFunds: funds.reduce((acc, f) => acc + ((f.type === "credit" || f.type === "income") ? (Number(f.amount) || 0) : -(Number(f.amount) || 0)), 0),
                    }}
                    users={usersList}
                    events={events}
                    applications={applications}
                    funds={funds}
                    onNavigateTab={setActiveTab}
                    onOpenCreateEvent={() => {
                      setEditingEvent(null);
                      setIsCreateEventOpen(true);
                    }}
                    onOpenAddExecom={() => {
                      setEditingExecomMember(null);
                      setIsPromotingToExecom(false);
                      setIsAddExecomOpen(true);
                    }}
                    onRefreshEvents={fetchEvents}
                    recentLogs={auditLogs}
                    isSuperAdmin={isSuperAdmin}
                    adminName={adminName}
                    theme={adminTheme}
                    loading={loadingOverview}
                  />
                )}

                {activeTab === "execom" && (
                  <ExecomManagementTab
                    members={execomMembers}
                    onRefresh={fetchExecom}
                    adminName={adminName}
                    isSuperAdmin={Boolean(isSuperAdmin || hasAccess)}
                    onOpenDriveSettings={() => setIsDriveSettingsOpen(true)}
                  />
                )}

                {(activeTab === "events" || activeTab === "events-list" || activeTab === "calendar") && (
                  <EventsManagementTab
                    events={events}
                    initialViewMode={
                      activeTab === "calendar"
                        ? "calendar"
                        : activeTab === "events-list"
                        ? "table"
                        : "cards"
                    }
                    onRefresh={fetchEvents}
                    onOpenCreateModal={() => {
                      setEditingEvent(null);
                      setIsCreateEventOpen(true);
                    }}
                    onOpenEditModal={(event) => {
                      setEditingEvent(event);
                      setIsCreateEventOpen(true);
                    }}
                    adminName={adminName}
                    theme={adminTheme}
                    onNavigateTab={setActiveTab}
                  />
                )}

                {activeTab === "certificates" && (
                  <CertificatesTab
                    events={events}
                    adminName={adminName}
                    theme={adminTheme}
                  />
                )}

                {activeTab === "mailer" && (
                  <MailStudioTab />
                )}

                {activeTab === "website" && (
                  isSuperAdmin ? (
                    <WebsiteManagementTab adminName={adminName} />
                  ) : (
                    <RestrictedAccessCard tab="website" onNavigateTab={setActiveTab} />
                  )
                )}

                {activeTab === "gallery" && (
                  <GalleryTab adminName={adminName} />
                )}

                {activeTab === "users" && (
                  isSuperAdmin ? (
                    <UsersManagementTab
                      users={usersList}
                      onRefresh={fetchUsers}
                      adminName={adminName}
                      onOpenAddExecom={(user) => {
                        setEditingExecomMember({
                          name: user.displayName || user.name || "",
                          email: user.email || "",
                          role: "",
                          track: "",
                          dept: user.department || user.dept || "CSE",
                          image: user.photoURL || user.avatarUrl || user.image || "",
                          username: user.email?.split("@")[0] || "",
                        } as ExecomMember);
                        setIsPromotingToExecom(true);
                        setIsAddExecomOpen(true);
                      }}
                    />
                  ) : (
                    <RestrictedAccessCard tab="users" onNavigateTab={setActiveTab} />
                  )
                )}

                {activeTab === "applications" && (
                  <ApplicationsTab
                    applications={applications}
                    onRefresh={fetchApplications}
                    adminName={adminName}
                    onOpenSettings={() => setIsDriveSettingsOpen(true)}
                    loading={loadingApplications}
                  />
                )}

                {activeTab === "funds" && (
                  isSuperAdmin ? (
                    <FundsTab
                      funds={funds}
                      onRefresh={fetchFunds}
                      adminName={adminName}
                    />
                  ) : (
                    <RestrictedAccessCard tab="funds" onNavigateTab={setActiveTab} />
                  )
                )}

                {activeTab === "audit" && (
                  isSuperAdmin ? (
                    <AuditLogsTab logs={auditLogs} />
                  ) : (
                    <RestrictedAccessCard tab="audit" onNavigateTab={setActiveTab} />
                  )
                )}
              </motion.div>
            </AnimatePresence>
            </div>

            {/* CONSOLE FOOTER */}
            <footer className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-site-line px-1 pb-1 pt-5 text-caption-1-regular text-site-muted sm:flex-row">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-caption-1-semibold text-text-primary">GDG on Campus AJCE Console</span>
                <span aria-hidden className="text-text-tertiary">•</span>
                <span>Academic Year 2026</span>
                <span aria-hidden className="text-text-tertiary">•</span>
                <span className="inline-flex items-center gap-1.5 text-state-success-text">
                  <StatusDot color="green" />
                  Connected to Cloud Firestore
                </span>
              </div>
              <nav aria-label="Console links" className="flex items-center gap-4">
                <LinkButton href="/" variant="secondary" size="xs">Live chapter portal</LinkButton>
                <LinkButton href="/about" variant="secondary" size="xs">About</LinkButton>
                <LinkButton href="/contact" variant="secondary" size="xs">Organizer support</LinkButton>
              </nav>
            </footer>
          </div>
        </div>
      </div>

      {/* CREATE / EDIT EVENT MODAL */}
      {isCreateEventOpen && (
        <CreateEventModal
          onClose={() => {
            setIsCreateEventOpen(false);
            setEditingEvent(null);
          }}
          onSuccess={() => {
            setIsCreateEventOpen(false);
            setEditingEvent(null);
            fetchEvents();
          }}
          userEmail={user?.email}
          initialData={editingEvent}
          isEdit={!!editingEvent}
        />
      )}

      {/* ADD EXECOM MEMBER MODAL */}
      <AddExecomMemberModal
        isOpen={isAddExecomOpen}
        onClose={() => {
          setIsAddExecomOpen(false);
          setEditingExecomMember(null);
          setIsPromotingToExecom(false);
        }}
        onSaved={fetchExecom}
        initialData={editingExecomMember}
        adminName={adminName}
        isPromotingUser={isPromotingToExecom}
      />

      {/* EXECOM DRIVE SETTINGS MODAL */}
      <ExecomDriveSettingsModal
        isOpen={isDriveSettingsOpen}
        onClose={() => setIsDriveSettingsOpen(false)}
        adminName={adminName}
      />
    </main>
  );
}
