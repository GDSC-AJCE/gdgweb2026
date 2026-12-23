"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { ArrowUpRight, Award, LogOut, Shield, User, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import GDGLogoMark from "@/components/ui/GDGLogoMark";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import SoundToggle from "@/components/site/SoundToggle";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavLink {
  href: string;
  label: string;
  badge?: string;
}

const NAV_ACCENTS = [
  { dot: "bg-g-blue", activeBg: "bg-tag-blue", hoverBg: "hover:bg-tag-blue/50" },
  { dot: "bg-g-red", activeBg: "bg-tag-red", hoverBg: "hover:bg-tag-red/50" },
  { dot: "bg-g-yellow", activeBg: "bg-tag-yellow", hoverBg: "hover:bg-tag-yellow/60" },
  { dot: "bg-g-green", activeBg: "bg-tag-green", hoverBg: "hover:bg-tag-green/50" },
] as const;

const PRIMARY_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/programs", label: "Events" },
  { href: "/team", label: "Team" },
  { href: "/gallery", label: "Gallery" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const SCROLL_THRESHOLD = 12;
const HIDE_AFTER_Y = 80;
const SCROLL_DELTA = 6;

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname() ?? "/";
  const { user, userData, googleSignIn, logOut, loading } = useAuth();
  const { isLinkEnabled } = useSiteVisibility();
  const [menuOpen, setMenuOpen] = useState(false);
  const [driveOpen, setDriveOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const hasToggled = useRef(false);
  const lastScrollY = useRef(0);
  const rafId = useRef<number | null>(null);
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    getDoc(doc(db, "settings", "execomRecruitment"))
      .then((snap) => setDriveOpen(Boolean(snap.exists() && snap.data()?.isOpen)))
      .catch((e) => console.error("Error checking recruitment:", e));
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      rafId.current = null;
      const y = Math.max(0, window.scrollY);
      setScrolled(y > SCROLL_THRESHOLD);

      const delta = y - lastScrollY.current;
      if (y <= HIDE_AFTER_Y) {
        setVisible(true);
      } else if (delta > SCROLL_DELTA) {
        hasToggled.current = true;
        setVisible(false);
      } else if (delta < -SCROLL_DELTA) {
        setVisible(true);
      }
      lastScrollY.current = y;
    };

    const onScroll = () => {
      if (rafId.current !== null) return;
      rafId.current = window.requestAnimationFrame(updateScroll);
    };

    lastScrollY.current = Math.max(0, window.scrollY);
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId.current !== null) window.cancelAnimationFrame(rafId.current);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setVisible(true);
  }, [pathname]);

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
    } catch (error) {
      console.error(error);
    }
  };

  const isCoreOrAdmin = Boolean(
    userData?.role === "core" ||
      userData?.role === "core-manage" ||
      userData?.role === "ex-core" ||
      userData?.isAdmin ||
      userData?.is_admin
  );

  const menuLinks: NavLink[] = [
    ...PRIMARY_LINKS,
    ...(driveOpen ? [{ href: "/execom", label: "Join the Execom", badge: "Hiring" }] : []),
  ].filter(({ href }) => isLinkEnabled(href));

  if (isAdminRoute) return null;

  const isShown = visible || menuOpen;
  const pillState = !hasToggled.current ? "idle" : isShown ? "in" : "out";

  return (
    <>
      <header
        className={cn(
          "pointer-events-none sticky top-0 z-40 h-[72px] w-full transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          scrolled ? "px-3 pt-5 sm:px-6 sm:pt-6" : "px-0 pt-0"
        )}
      >
        <div
          data-state={pillState}
          className={cn(
            "nav-pill mx-auto flex items-center justify-between border transition-[max-width,height,padding,border-radius,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isShown ? "pointer-events-auto" : "pointer-events-none",
            scrolled
              ? "h-[56px] max-w-[1160px] rounded-full border-white/80 bg-gradient-to-b from-white/75 via-white/60 to-white/50 px-3 pl-4 shadow-[0_12px_36px_-10px_rgb(15_23_42/0.22),0_0_0_1px_rgb(20_20_20/0.07),inset_0_1.5px_0_rgb(255_255_255/0.95)] backdrop-blur-2xl backdrop-saturate-[180%] sm:px-3.5 sm:pl-5"
              : "h-[72px] max-w-[1180px] rounded-none border-transparent bg-transparent px-4 shadow-none sm:px-6"
          )}
        >
          <Link href="/" className="flex items-center gap-2" aria-label="GDG AJCE home">
            <GDGLogoMark width={38} height={22} className="site-hop" />
            <span className="text-[15px] tracking-tight text-site-ink">
              <span className="font-bold">GDG</span>
              <span className="font-semibold">AJCE</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_LINKS.map((link, i) => {
              if (!isLinkEnabled(link.href)) return null;
              const accent = NAV_ACCENTS[i % NAV_ACCENTS.length];
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-semibold text-site-ink/85 transition-colors hover:text-site-ink focus-visible:outline-2 focus-visible:outline-g-blue",
                    accent.hoverBg,
                    active && `${accent.activeBg} font-bold text-site-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.75)]`
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full transition-transform duration-200",
                      accent.dot,
                      active ? "scale-100 opacity-100" : "scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100"
                    )}
                    aria-hidden
                  />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {driveOpen && isLinkEnabled("/execom") && (
              <Link
                href="/execom"
                className="hidden rounded-full bg-tag-green px-3 py-1.5 text-[13px] font-semibold text-site-ink sm:inline-block"
              >
                Execom hiring
              </Link>
            )}

            {loading ? (
              <span className="h-9 w-9 animate-pulse rounded-full bg-site-fill" aria-hidden />
            ) : !user ? (
              <Button variant="blue" size="square" className="hidden h-10 px-5 text-[14px] sm:inline-flex" onClick={handleLogin}>
                Sign in
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 outline-none focus-visible:ring-2 focus-visible:ring-g-blue sm:pr-3 sm:border sm:border-site-line sm:bg-white"
                    aria-label="Account menu"
                  >
                    <CreativeProfileAvatar src={user.photoURL} name={user.displayName || user.email} size="custom" className="h-8 w-8" />
                    <span className="hidden max-w-[90px] truncate text-[13px] font-semibold text-site-ink sm:inline">
                      {user.displayName?.split(" ")[0]}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 rounded-site-media border-site-line p-1.5 shadow-[var(--site-shadow-lift)]">
                  <DropdownMenuLabel className="font-normal">
                    <p className="truncate text-[13px] font-semibold text-site-ink">{user.displayName}</p>
                    <p className="truncate text-[11px] text-site-muted">{user.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="rounded-lg">
                    <Link href="/profile"><User className="h-4 w-4" /> Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg">
                    <Link href="/profile/certificates"><Award className="h-4 w-4" /> My certificates</Link>
                  </DropdownMenuItem>
                  {isCoreOrAdmin && (
                    <DropdownMenuItem asChild className="rounded-lg">
                      <Link href="/admin"><Shield className="h-4 w-4" /> Admin console</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleLogout} className="rounded-lg text-g-red focus:text-g-red">
                    <LogOut className="h-4 w-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <SoundToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-10 w-10 touch-manipulation place-items-center rounded-full text-site-ink transition-colors hover:bg-site-ink/10 focus-visible:outline-2 focus-visible:outline-g-blue lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-site-menu"
            >
              <span className="relative h-5 w-5" aria-hidden>
                <span
                  className={cn(
                    "absolute left-1/2 top-1/2 h-[2px] w-[18px] -translate-x-1/2 rounded-full bg-site-ink transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    menuOpen ? "-translate-y-1/2 rotate-45" : "-translate-y-[6px]"
                  )}
                />
                <span
                  className={cn(
                    "absolute left-1/2 top-1/2 h-[2px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-site-ink transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    menuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                  )}
                />
                <span
                  className={cn(
                    "absolute left-1/2 top-1/2 h-[2px] w-[18px] -translate-x-1/2 rounded-full bg-site-ink transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    menuOpen ? "-translate-y-1/2 -rotate-45" : "translate-y-[4px]"
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent
          id="mobile-site-menu"
          className={cn(
            "mobile-menu-panel left-0 top-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 bg-gradient-to-b from-sky-top/45 via-white/88 to-white/96 p-0 shadow-none backdrop-blur-3xl backdrop-saturate-[180%]",
            "data-[state=open]:animate-none data-[state=closed]:animate-none",
            "[&>button:last-child]:hidden"
          )}
        >
          <DialogTitle className="sr-only">Site menu</DialogTitle>
          <DialogDescription className="sr-only">Navigate the GDG AJCE website</DialogDescription>

          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-g-blue/20 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -right-20 top-1/3 h-64 w-64 rounded-full bg-sky-glow/55 blur-3xl" aria-hidden />

          <div className="relative z-10 mx-auto flex w-full max-w-[540px] items-center justify-between px-6 pt-5">
            <div className="flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3.5 py-1.5 shadow-[0_4px_16px_-6px_rgb(15_23_42/0.12),inset_0_1px_0_rgb(255_255_255/0.95)] backdrop-blur-md">
              <GDGLogoMark width={28} height={16} />
              <span className="text-[13px] tracking-tight text-site-ink">
                <span className="font-bold">GDG</span>
                <span className="font-semibold">AJCE</span>
              </span>
            </div>
            <DialogClose asChild>
              <button
                type="button"
                className="grid h-10 w-10 touch-manipulation place-items-center rounded-full border border-white/80 bg-white/75 text-site-ink shadow-[0_4px_16px_-6px_rgb(15_23_42/0.12),inset_0_1px_0_rgb(255_255_255/0.95)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white active:scale-95 focus-visible:outline-2 focus-visible:outline-g-blue"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" strokeWidth={2.25} />
              </button>
            </DialogClose>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[540px] flex-1 flex-col justify-between overflow-y-auto px-6 pb-8 pt-6">
            <nav aria-label="Site menu" className="my-auto">
              <ul className="flex flex-col gap-1">
                {menuLinks.map((link, i) => {
                  const accent = NAV_ACCENTS[i % NAV_ACCENTS.length];
                  const active = isActive(pathname, link.href);
                  return (
                    <li
                      key={link.href}
                      className="mobile-menu-item"
                      style={{ animationDelay: `${60 + i * 45}ms` }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex touch-manipulation items-center justify-between rounded-2xl px-2 py-2.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-g-blue"
                        )}
                      >
                        <span className="flex items-center gap-3.5">
                          <span className="w-5 font-mono text-[11px] font-medium text-site-muted/80">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "h-2 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                              accent.dot,
                              active
                                ? "w-6 opacity-100"
                                : "w-2 opacity-60 group-hover:w-5 group-hover:opacity-100"
                            )}
                            aria-hidden
                          />
                          <span
                            className={cn(
                              "site-title text-[32px] leading-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 sm:text-[38px]",
                              active ? "font-semibold text-site-ink" : "font-medium text-site-ink/75 group-hover:text-site-ink"
                            )}
                          >
                            {link.label}
                          </span>
                          {link.badge && (
                            <span className="rounded-full bg-tag-green px-2.5 py-0.5 text-[11px] font-semibold text-site-ink">
                              {link.badge}
                            </span>
                          )}
                        </span>
                        <ArrowUpRight
                          className={cn(
                            "h-5 w-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                            active
                              ? "translate-x-0 translate-y-0 text-site-ink opacity-100"
                              : "-translate-x-1 translate-y-1 text-site-ink/35 opacity-0 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-site-ink group-hover:opacity-100"
                          )}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div
              className="mobile-menu-item mt-6 flex items-center gap-2.5 pt-4"
              style={{ animationDelay: `${80 + menuLinks.length * 45}ms` }}
            >
              {!user ? (
                <Button
                  variant="blue"
                  size="square"
                  className="flex-1"
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogin();
                  }}
                >
                  Sign in with Google
                </Button>
              ) : (
                <Button variant="blue" size="square" className="flex-1" asChild>
                  <Link href="/profile" onClick={() => setMenuOpen(false)}>
                    My Profile
                  </Link>
                </Button>
              )}
              <DialogClose asChild>
                <Button variant="frame" size="square">Close</Button>
              </DialogClose>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
