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
          className="w-[88%] sm:max-w-sm bg-white border-l border-slate-200 p-0 flex flex-col h-full select-none overflow-hidden"
        >
          {/* Top 4-color Google Accent Strip */}
          <div className="h-1 w-full grid grid-cols-4 shrink-0">
            <div className="bg-[#2563EB]" />
            <div className="bg-[#EF4444]" />
            <div className="bg-[#F59E0B]" />
            <div className="bg-[#10B981]" />
          </div>

          <SheetHeader className="px-6 py-4 border-b border-slate-100 text-left shrink-0">
            <div className="flex items-center gap-2.5">
              <GDGLogoMark width={40} height={24} />
              <div>
                <SheetTitle className="text-[16px] font-bold text-[#0f172a] leading-none">
                  GDG AJCE
                </SheetTitle>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  On Campus Navigation
                </p>
              </div>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
            {DRAWER_SECTIONS.map((section, sectionIdx) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.05 + sectionIdx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-1.5"
              >
                <p className="px-3 text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                  {section.title}
                </p>
                <div className="space-y-1">
                  {section.items.map((item, itemIdx) => {
                    const Icon = item.icon;
                    const active = isRouteActive(item.href, (item as any).exact);
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.24,
                          delay: 0.08 + sectionIdx * 0.06 + itemIdx * 0.035,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ x: 3 }}
                        whileTap={{ scale: 0.985 }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          className={`group px-3 py-2.5 rounded-2xl text-[14px] transition-colors flex items-center justify-between border ${
                            active
                              ? "bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20 font-semibold shadow-2xs"
                              : "bg-transparent text-slate-700 hover:bg-slate-50 border-transparent hover:border-slate-200/70 font-medium"
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                active
                                  ? "bg-[#2563EB] text-white shadow-xs"
                                  : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-[#0f172a] group-hover:shadow-2xs"
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </span>
                            <span className="truncate">{item.label}</span>
                          </span>
                          <span className="flex items-center gap-2 shrink-0">
                            {(item as any).badge && (
                              <Badge className="bg-[#10B981] hover:bg-[#10B981] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0 border-0">
                                {(item as any).badge}
                              </Badge>
                            )}
                            <ChevronRight
                              className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 ${
                                active ? "text-[#2563EB]" : "text-slate-300 group-hover:text-slate-500"
                              }`}
                            />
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
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-1.5"
              >
                <p className="px-3 text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                  Account
                </p>
                <div className="space-y-1">
                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.985 }}>
                    <Link
                      href="/profile"
                      onClick={() => setDrawerOpen(false)}
                      className={`group px-3 py-2.5 rounded-2xl text-[14px] transition-colors flex items-center justify-between border ${
                        isRouteActive("/profile", true)
                          ? "bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20 font-semibold shadow-2xs"
                          : "text-slate-700 hover:bg-slate-50 border-transparent hover:border-slate-200/70 font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                          <User className="w-4 h-4" />
                        </span>
                        <span>Profile &amp; Tracks</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.985 }}>
                    <Link
                      href="/profile/certificates"
                      onClick={() => setDrawerOpen(false)}
                      className={`group px-3 py-2.5 rounded-2xl text-[14px] transition-colors flex items-center justify-between border ${
                        isRouteActive("/profile/certificates")
                          ? "bg-[#10B981]/10 text-[#059669] border-[#10B981]/20 font-semibold shadow-2xs"
                          : "text-slate-700 hover:bg-slate-50 border-transparent hover:border-slate-200/70 font-medium"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-xl bg-[#10B981]/10 text-[#10B981] flex items-center justify-center shrink-0">
                          <Award className="w-4 h-4" />
                        </span>
                        <span>My Certificates</span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </motion.div>

                  {isCoreOrAdmin && (
                    <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.985 }}>
                      <Link
                        href="/admin"
                        onClick={() => setDrawerOpen(false)}
                        className="group px-3 py-2.5 rounded-2xl text-[14px] font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100/80 border border-blue-100 transition-colors flex items-center justify-between"
                      >
                        <span className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                            <Shield className="w-4 h-4" />
                          </span>
                          <span>Admin Console</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#2563EB]/70 transition-transform duration-200 group-hover:translate-x-0.5" />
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
            transition={{ duration: 0.25, delay: 0.2 }}
            className="p-5 border-t border-slate-100 bg-[#f8fafc]/70 shrink-0"
          >
            {!user ? (
              <Button
                type="button"
                onClick={() => {
                  handleLogin();
                  setDrawerOpen(false);
                }}
                className="w-full h-11 rounded-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white font-semibold text-sm shadow-xs cursor-pointer"
              >
                Get Started
              </Button>
            ) : (
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center gap-3">
                  <CreativeProfileAvatar
                    src={user.photoURL}
                    name={user.displayName || user.email}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#0f172a] truncate">
                      {user.displayName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={handleLogout}
                  className="w-full h-10 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white font-semibold text-xs shadow-xs cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1.5" />
                  <span>Sign Out</span>
                </Button>
              </div>
            )}
          </motion.div>
        </SheetContent>
      </Sheet>
    </>
  );
}
