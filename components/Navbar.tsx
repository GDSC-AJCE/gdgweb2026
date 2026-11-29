"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Award,
  User,
  LogOut,
  Sparkles,
  Home,
  Trophy,
  Images,
  Info,
  Calendar,
  Mail,
} from "lucide-react";
import GDGLogoMark from "@/components/ui/GDGLogoMark";
import GoogleLabsLoadingIcon from "@/components/ui/GoogleLabsLoadingIcon";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { Button } from "@/components/ui/Button";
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
    ...(driveOpen && isPageEnabled("execom") ? [{ href: "/execom", label: "Execom Apply" }] : []),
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

  const drawerListVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.035,
        delayChildren: 0.06,
      },
    },
  };

  const drawerItemVariants = {
    hidden: { opacity: 0, x: 16 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.34,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* FLOATING PILL NAVIGATION BAR */}
      <header className="sticky top-4 sm:top-7 z-50 w-full px-3 sm:px-6 select-none pointer-events-none transition-all">
        <div className="max-w-[980px] mx-auto">
          <div className="pointer-events-auto bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-[50px] px-3.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between transition-all shadow-md shadow-slate-900/5">
            
            {/* BRAND LOGO CONTAINER */}
            <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group py-0.5">
              <div className="flex items-center justify-center group-hover:scale-105 transition-transform">
                <GDGLogoMark width={42} height={24} className="sm:w-[48px] sm:h-[28px]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[15px] sm:text-[16px] font-bold tracking-tight text-[#0f172a] leading-none">
                  GDG AJCE
                </span>
                <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 leading-tight">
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
                  </Link>
                );
              })}
            </nav>

            {/* RIGHT GROUP: Primary CTA + Mobile-Only Minimal Menu Toggle */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              {/* PRIMARY CTA BUTTON */}
              {loading ? (
                <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-2xs">
                  <GoogleLabsLoadingIcon size={18} variant="rosette" />
                </div>
              ) : !user ? (
                <button
                  onClick={handleLogin}
                  className="inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-full bg-[#0f172a] hover:bg-[#2563EB] text-white text-xs sm:text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  <span className="sm:hidden">Sign In</span>
                  <span className="hidden sm:inline">Get Started</span>
                </button>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-2 p-1 sm:pr-3 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer"
                  >
                    <CreativeProfileAvatar
                      src={user.photoURL}
                      name={user.displayName || user.email}
                      size="custom"
                      className="w-7 h-7"
                    />
                    <span className="hidden sm:inline text-[13px] font-semibold text-[#0f172a] max-w-[90px] truncate">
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

              {/* MOBILE-ONLY MINIMAL MENU TOGGLE BUTTON */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setDrawerOpen((prev) => !prev)}
                className="md:hidden w-9 h-9 rounded-full text-[#0f172a] hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
                title="Menu"
              >
                <div className="w-[18px] h-[14px] relative flex flex-col justify-between items-center">
                  <motion.span
                    animate={
                      drawerOpen
                        ? { rotate: 45, y: 6, width: "18px" }
                        : { rotate: 0, y: 0, width: "18px" }
                    }
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className="block h-[2px] rounded-full bg-[#0f172a] origin-center"
                  />
                  <motion.span
                    animate={
                      drawerOpen
                        ? { opacity: 0, scaleX: 0 }
                        : { opacity: 1, scaleX: 1 }
                    }
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="block w-[18px] h-[2px] rounded-full bg-[#0f172a]"
                  />
                  <motion.span
                    animate={
                      drawerOpen
                        ? { rotate: -45, y: -6, width: "18px" }
                        : { rotate: 0, y: 0, width: "18px" }
                    }
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className="block h-[2px] rounded-full bg-[#0f172a] origin-center"
                  />
                </div>
              </motion.button>
            </div>

          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION SHEET */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="right"
          className="w-[86%] sm:max-w-sm bg-white border-l border-slate-200 rounded-l-[28px] p-0 flex flex-col h-full select-none overflow-hidden"
        >
          <SheetHeader className="px-6 py-5 border-b border-slate-100 text-left shrink-0">
            <div className="flex items-center gap-2.5">
              <GDGLogoMark width={38} height={22} />
              <div>
                <SheetTitle className="text-[15px] font-bold text-[#0f172a] leading-none">
                  GDG AJCE
                </SheetTitle>
                <p className="text-[11px] font-medium text-[#64748b] mt-0.5">
                  On Campus
                </p>
              </div>
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
            {/* Primary Links */}
            <motion.nav
              variants={drawerListVariants}
              initial="hidden"
              animate="visible"
              className="space-y-1"
            >
              {isPageEnabled("home") && (
                <motion.div variants={drawerItemVariants} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/"
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-200 ease-out ${
                      isRouteActive("/", true)
                        ? "bg-[#4285F4]/10 text-[#4285F4]"
                        : "text-[#0f172a] hover:bg-slate-100/80"
                    }`}
                  >
                    <Home className="w-4 h-4 shrink-0" />
                    <span>Home</span>
                  </Link>
                </motion.div>
              )}

              {isPageEnabled("programs") && (
                <motion.div variants={drawerItemVariants} className="space-y-1">
                  <motion.div whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/programs"
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-200 ease-out ${
                        isRouteActive("/programs", true)
                          ? "bg-[#4285F4]/10 text-[#4285F4]"
                          : "text-[#0f172a] hover:bg-slate-100/80"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span>Events</span>
                      </span>
                    </Link>
                  </motion.div>
                  {(isPageEnabled("programsOngoing") || isPageEnabled("programsPast")) && (
                    <div className="flex items-center gap-1.5 pl-10 pr-2 pb-1">
                      {isPageEnabled("programsOngoing") && (
                        <Link
                          href="/programs/ongoing"
                          onClick={() => setDrawerOpen(false)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-200 ease-out active:scale-95 ${
                            isRouteActive("/programs/ongoing")
                              ? "bg-[#EA4335]/10 text-[#EA4335] border-[#EA4335]/30"
                              : "bg-[#f8fafc] text-[#64748b] border-slate-200 hover:text-[#0f172a]"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#EA4335]" />
                          <span>Live</span>
                        </Link>
                      )}
                      {isPageEnabled("programsPast") && (
                        <Link
                          href="/programs/past"
                          onClick={() => setDrawerOpen(false)}
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-200 ease-out active:scale-95 ${
                            isRouteActive("/programs/past")
                              ? "bg-[#0f172a] text-white border-[#0f172a]"
                              : "bg-[#f8fafc] text-[#64748b] border-slate-200 hover:text-[#0f172a]"
                          }`}
                        >
                          Past
                        </Link>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {isPageEnabled("leaderboard") && (
                <motion.div variants={drawerItemVariants} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/leaderboard"
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-200 ease-out ${
                      isRouteActive("/leaderboard")
                        ? "bg-[#4285F4]/10 text-[#4285F4]"
                        : "text-[#0f172a] hover:bg-slate-100/80"
                    }`}
                  >
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span>Leaderboard</span>
                  </Link>
                </motion.div>
              )}

              {isPageEnabled("about") && (
                <motion.div variants={drawerItemVariants} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/about"
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-200 ease-out ${
                      isRouteActive("/about")
                        ? "bg-[#4285F4]/10 text-[#4285F4]"
                        : "text-[#0f172a] hover:bg-slate-100/80"
                    }`}
                  >
                    <Info className="w-4 h-4 shrink-0" />
                    <span>About</span>
                  </Link>
                </motion.div>
              )}

              {isPageEnabled("gallery") && (
                <motion.div variants={drawerItemVariants} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/gallery"
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-200 ease-out ${
                      isRouteActive("/gallery")
                        ? "bg-[#4285F4]/10 text-[#4285F4]"
                        : "text-[#0f172a] hover:bg-slate-100/80"
                    }`}
                  >
                    <Images className="w-4 h-4 shrink-0" />
                    <span>Gallery</span>
                  </Link>
                </motion.div>
              )}

              {isPageEnabled("contact") && (
                <motion.div variants={drawerItemVariants} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/contact"
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-200 ease-out ${
                      isRouteActive("/contact")
                        ? "bg-[#4285F4]/10 text-[#4285F4]"
                        : "text-[#0f172a] hover:bg-slate-100/80"
                    }`}
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>Contact</span>
                  </Link>
                </motion.div>
              )}

              {driveOpen && isPageEnabled("execom") && (
                <motion.div variants={drawerItemVariants} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/execom"
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[15px] font-semibold transition-all duration-200 ease-out ${
                      isRouteActive("/execom")
                        ? "bg-[#4285F4]/10 text-[#4285F4]"
                        : "text-[#0f172a] hover:bg-slate-100/80"
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Execom Apply</span>
                  </Link>
                </motion.div>
              )}
            </motion.nav>

            {/* Account Card when signed in */}
            {user && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl bg-[#f8fafc] border border-slate-200/80 p-2 space-y-1"
              >
                <Link
                  href="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-[#0f172a] hover:bg-white transition-all duration-200 ease-out active:scale-[0.98]"
                >
                  <User className="w-4 h-4 text-[#4285F4]" />
                  <span>Profile &amp; Tracks</span>
                </Link>
                <Link
                  href="/profile/certificates"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-[#0f172a] hover:bg-white transition-all duration-200 ease-out active:scale-[0.98]"
                >
                  <Award className="w-4 h-4 text-[#34A853]" />
                  <span>My Certificates</span>
                </Link>
                {isCoreOrAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-[#4285F4] hover:bg-white transition-all duration-200 ease-out active:scale-[0.98]"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin Console</span>
                  </Link>
                )}
              </motion.div>
            )}
          </div>

          {/* Drawer Footer */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="p-5 border-t border-slate-100 bg-white shrink-0"
          >
            {!user ? (
              <Button
                type="button"
                onClick={() => {
                  handleLogin();
                  setDrawerOpen(false);
                }}
                className="w-full h-11 rounded-full bg-[#0f172a] hover:bg-[#4285F4] text-white font-semibold text-sm transition-colors cursor-pointer"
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
                    <p className="text-[11px] text-[#64748b] truncate">{user.email}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="rounded-full border-slate-200 text-[#EA4335] hover:bg-red-50 hover:border-red-200 text-xs font-semibold shrink-0 cursor-pointer"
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
