"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Shield,
  Award,
  User,
  LogOut,
  ChevronRight,
  Sparkles,
  Home,
  Trophy,
  Images,
  Info,
  Calendar,
  Radio,
  History,
  Mail,
} from "lucide-react";
import GDGLogoMark from "@/components/ui/GDGLogoMark";
import GoogleLabsLoadingIcon from "@/components/ui/GoogleLabsLoadingIcon";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function Navbar() {
  const pathname = usePathname();
  const { user, userData, googleSignIn, logOut, loading } = useAuth();
  const { isPageEnabled } = useSiteVisibility();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [driveOpen, setDriveOpen] = useState(false);

  useEffect(() => {
    const checkDrive = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "execomRecruitment"));
        if (snap.exists() && snap.data()?.isOpen) {
          setDriveOpen(true);
        }
      } catch (e) {
        console.error("Error checking recruitment:", e);
      }
    };
    checkDrive();
  }, []);

  const handleLogin = async () => {
    try {
      await googleSignIn();
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = async () => {
    try {
      await logOut();
      setMenuOpen(false);
      setDrawerOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  const isCoreOrAdmin =
    userData?.role === "core" ||
    userData?.role === "core-manage" ||
    userData?.role === "ex-core" ||
    userData?.isAdmin ||
    userData?.is_admin;

  const NAV_LINKS = [
    ...(isPageEnabled("home") ? [{ href: "/", label: "Home" }] : []),
    ...(driveOpen && isPageEnabled("execom") ? [{ href: "/execom", label: "Execom Apply", badge: "Hiring" }] : []),
    ...(isPageEnabled("programs") ? [{ href: "/programs", label: "Events" }] : []),
    ...(isPageEnabled("leaderboard") ? [{ href: "/leaderboard", label: "Leaderboard" }] : []),
    ...(isPageEnabled("about") ? [{ href: "/about", label: "About" }] : []),
    ...(isPageEnabled("gallery") ? [{ href: "/gallery", label: "Gallery" }] : []),
  ];

  const isRouteActive = (href: string, exact = false) => {
    if (!pathname) return false;
    if (href === "/" || exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  const EXPLORE_LINKS = [
    ...(isPageEnabled("home") ? [{ href: "/", label: "Home", icon: Home, exact: true }] : []),
    ...(isPageEnabled("leaderboard") ? [{ href: "/leaderboard", label: "Leaderboard", icon: Trophy }] : []),
    ...(isPageEnabled("gallery") ? [{ href: "/gallery", label: "Gallery", icon: Images }] : []),
    ...(isPageEnabled("about") ? [{ href: "/about", label: "About Chapter", icon: Info }] : []),
  ];

  const PROGRAM_LINKS = [
    ...(isPageEnabled("programs") ? [{ href: "/programs", label: "All Events", icon: Calendar, exact: true }] : []),
    ...(isPageEnabled("programsOngoing") ? [{ href: "/programs/ongoing", label: "Live & Ongoing", icon: Radio }] : []),
    ...(isPageEnabled("programsPast") ? [{ href: "/programs/past", label: "Conducted Events", icon: History }] : []),
  ];

  const CONNECT_LINKS = [
    ...(isPageEnabled("contact") ? [{ href: "/contact", label: "Contact Desk", icon: Mail }] : []),
    ...(driveOpen && isPageEnabled("execom")
      ? [{ href: "/execom", label: "Execom Apply", icon: Sparkles, badge: "Hiring" }]
      : []),
  ];

  const DRAWER_SECTIONS = [
    { title: "Explore", items: EXPLORE_LINKS },
    { title: "Programs", items: PROGRAM_LINKS },
    { title: "Connect", items: CONNECT_LINKS },
  ].filter((section) => section.items.length > 0);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* FLOATING PILL NAVIGATION BAR */}
      <header className="sticky top-6 sm:top-8 z-50 w-full px-4 sm:px-6 select-none pointer-events-none transition-all">
        <div className="max-w-[980px] mx-auto">
          <div className="pointer-events-auto bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-[50px] px-3.5 sm:px-5 py-2.5 flex items-center justify-between transition-all shadow-md shadow-slate-900/5">
            
            {/* BRAND LOGO CONTAINER */}
            <Link href="/" className="flex items-center gap-2.5 group py-0.5">
              <div className="flex items-center justify-center group-hover:scale-105 transition-transform">
                <GDGLogoMark width={48} height={28} />
              </div>
              <div className="flex flex-col">
                <span className="text-[16px] font-bold tracking-tight text-[#0f172a] leading-none">
                  GDG AJCE
                </span>
                <span className="text-[11px] font-medium text-slate-500 leading-tight">
                  On Campus
                </span>
              </div>
            </Link>

            {/* DESKTOP NAV LINKS */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname === link.href || pathname.startsWith(link.href + "/");
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[50px] text-[15px] font-medium transition-colors ${
                      active
                        ? "bg-slate-100 text-[#0f172a] font-bold"
                        : "text-slate-600 hover:text-[#0f172a] hover:bg-slate-100/70"
                    }`}
                  >
                    <span>{link.label}</span>
                    {(link as any).badge && (
                      <span className="px-2 py-0.5 rounded-full bg-[#10B981] text-white text-[10px] font-bold uppercase tracking-wider animate-pulse shadow-xs">
                        {(link as any).badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* RIGHT GROUP: Menu Toggle Button (#10B981) + Primary CTA */}
            <div className="flex items-center gap-2 sm:gap-3">
              
              {/* MENU TOGGLE BUTTON (Vibrant Emerald Button with icon) */}
              <button
                onClick={() => setDrawerOpen(true)}
                className="w-10 h-10 rounded-[50px] bg-[#10B981] hover:bg-[#059669] flex items-center justify-center text-white transition-all shadow-sm hover:shadow-md hover:scale-105 active:scale-95 cursor-pointer"
                title="Open menu"
              >
                <Menu className="w-5 h-5 stroke-[2.4]" />
              </button>

              {/* PRIMARY CTA BUTTON */}
              {loading ? (
                <div className="w-10 h-10 rounded-[50px] bg-white border border-slate-200 flex items-center justify-center shadow-xs">
                  <GoogleLabsLoadingIcon size={20} variant="rosette" />
                </div>
              ) : !user ? (
                <button
                  onClick={handleLogin}
                  className="group inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-5 py-2.5 rounded-[50px] bg-white hover:bg-slate-50 text-[#0f172a] text-[14px] sm:text-[15px] font-semibold border border-slate-200 hover:border-blue-500/50 shadow-sm hover:shadow transition-all duration-300 hover:-translate-y-[1px] active:scale-95 cursor-pointer"
                >
                  <span className="hidden sm:inline">Get Started</span>
                </button>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 p-1 pr-3 rounded-[50px] bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer"
                  >
                    <CreativeProfileAvatar
                      src={user.photoURL}
                      name={user.displayName || user.email}
                      size="custom"
                      className="w-7 h-7"
                    />
                    <span className="text-[13px] font-semibold text-[#0f172a] max-w-[90px] truncate">
                      {user.displayName?.split(" ")[0]}
                    </span>
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        className="absolute right-0 mt-3 w-56 rounded-[24px] border border-slate-200 bg-white p-2 z-50 text-left shadow-xl"
                      >
                        <div className="px-3 py-2 border-b border-slate-100 mb-1 flex items-center gap-2.5">
                          <CreativeProfileAvatar
                            src={user.photoURL}
                            name={user.displayName || user.email}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#0f172a] truncate">{user.displayName}</p>
                            <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                          </div>
                        </div>

                        <Link
                          href="/profile"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-[50px] text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                        >
                          <User className="w-3.5 h-3.5 text-[#2563EB]" />
                          Profile & Tracks
                        </Link>

                        <Link
                          href="/profile/certificates"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-[50px] text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                        >
                          <Award className="w-3.5 h-3.5 text-[#10B981]" />
                          My Certificates
                        </Link>

                        {isCoreOrAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-[50px] text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 my-1 transition"
                          >
                            <Shield className="w-3.5 h-3.5 text-[#2563EB]" />
                            Admin Console
                          </Link>
                        )}

                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 text-left px-3 py-2 rounded-[50px] text-xs font-semibold text-[#EF4444] hover:bg-red-50 transition cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* ORGANIZED OVERFLOW / MOBILE NAVIGATION SHEET */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="right"
          className="w-[88%] sm:max-w-sm bg-[#f8fafc] border-l border-slate-200 p-0 flex flex-col h-full select-none overflow-hidden"
        >
          <SheetHeader className="px-7 py-6 border-b border-slate-200/80 bg-white text-left shrink-0">
            <div className="flex items-center gap-2.5">
              <GDGLogoMark width={38} height={22} />
              <div>
                <SheetTitle className="text-[15px] font-bold text-[#0f172a] leading-none">
                  GDG AJCE
                </SheetTitle>
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  Index
                </p>
              </div>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-7 py-6 space-y-7">
            {DRAWER_SECTIONS.map((section, sectionIdx) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.04 + sectionIdx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-2.5"
              >
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold">
                  0{sectionIdx + 1} / {section.title}
                </p>
                <div className="divide-y divide-slate-200/70 border-t border-slate-200/70">
                  {section.items.map((item, itemIdx) => {
                    const active = isRouteActive(item.href, (item as any).exact);
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: 0.06 + sectionIdx * 0.05 + itemIdx * 0.03,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          className={`group py-3 flex items-center justify-between text-[19px] tracking-[-0.02em] transition-colors ${
                            active
                              ? "text-[#2563EB] font-bold"
                              : "text-[#0f172a] hover:text-[#2563EB] font-medium"
                          }`}
                        >
                          <span className="truncate">{item.label}</span>
                          <span className="flex items-center gap-2 shrink-0">
                            {(item as any).badge && (
                              <Badge className="bg-[#10B981] hover:bg-[#10B981] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0 border-0">
                                {(item as any).badge}
                              </Badge>
                            )}
                            {active && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                            )}
                          </span>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            ))}

            {/* Account Section when signed in */}
            {user && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-2.5"
              >
                <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 font-semibold">
                  0{DRAWER_SECTIONS.length + 1} / Account
                </p>
                <div className="divide-y divide-slate-200/70 border-t border-slate-200/70">
                  <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.99 }}>
                    <Link
                      href="/profile"
                      onClick={() => setDrawerOpen(false)}
                      className={`py-3 flex items-center justify-between text-[17px] tracking-[-0.015em] transition-colors ${
                        isRouteActive("/profile", true)
                          ? "text-[#2563EB] font-bold"
                          : "text-[#0f172a] hover:text-[#2563EB] font-medium"
                      }`}
                    >
                      <span>Profile &amp; Tracks</span>
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.99 }}>
                    <Link
                      href="/profile/certificates"
                      onClick={() => setDrawerOpen(false)}
                      className={`py-3 flex items-center justify-between text-[17px] tracking-[-0.015em] transition-colors ${
                        isRouteActive("/profile/certificates")
                          ? "text-[#10B981] font-bold"
                          : "text-[#0f172a] hover:text-[#10B981] font-medium"
                      }`}
                    >
                      <span>My Certificates</span>
                    </Link>
                  </motion.div>

                  {isCoreOrAdmin && (
                    <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.99 }}>
                      <Link
                        href="/admin"
                        onClick={() => setDrawerOpen(false)}
                        className="py-3 flex items-center justify-between text-[17px] tracking-[-0.015em] font-semibold text-[#2563EB]"
                      >
                        <span>Admin Console</span>
                        <Shield className="w-4 h-4" />
                      </Link>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </div>

          {/* Drawer Footer */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.18 }}
            className="p-6 border-t border-slate-200/80 bg-white shrink-0"
          >
            {!user ? (
              <Button
                type="button"
                onClick={() => {
                  handleLogin();
                  setDrawerOpen(false);
                }}
                className="w-full h-11 rounded-full bg-[#0f172a] hover:bg-[#2563EB] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Get Started
              </Button>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CreativeProfileAvatar
                    src={user.photoURL}
                    name={user.displayName || user.email}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0f172a] truncate">
                      {user.displayName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="rounded-full border-slate-200 text-[#EF4444] hover:bg-red-50 hover:border-red-200 text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Sign Out
                </Button>
              </div>
            )}
          </motion.div>
        </SheetContent>
      </Sheet>
    </>
  );
}
