"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { Award, LogOut, PanelRight, Shield, User } from "lucide-react";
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
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    getDoc(doc(db, "settings", "execomRecruitment"))
      .then((snap) => setDriveOpen(Boolean(snap.exists() && snap.data()?.isOpen)))
      .catch((e) => console.error("Error checking recruitment:", e));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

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

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 h-[72px] w-full transition-[background-color,border-color] duration-300",
          scrolled ? "border-b border-site-line bg-white/85 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="site-gdg-bar absolute inset-x-0 top-0 h-[2.5px] rounded-none" aria-hidden />
        <div className="mx-auto flex h-full max-w-[1180px] items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2" aria-label="GDG AJCE home">
            <GDGLogoMark width={38} height={22} className="site-hop" />
            <span className="text-[15px] tracking-tight text-site-ink">
              <span className="font-bold">GDG</span>
              <span className="font-medium">AJCE</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_LINKS.slice(1).map((link, i) => {
              if (!isLinkEnabled(link.href)) return null;
              const accent = NAV_ACCENTS[i % NAV_ACCENTS.length];
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-medium text-site-ink/70 transition-colors hover:text-site-ink focus-visible:outline-2 focus-visible:outline-g-blue",
                    accent.hoverBg,
                    active && `${accent.activeBg} text-site-ink`
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-transform duration-200",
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
                className="hidden rounded-full bg-tag-green px-3 py-1.5 text-[13px] font-medium text-site-ink sm:inline-block"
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
                    <span className="hidden max-w-[90px] truncate text-[13px] font-medium text-site-ink sm:inline">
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
              onClick={() => setMenuOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-site-ink transition-colors hover:bg-site-ink/5 focus-visible:outline-2 focus-visible:outline-g-blue"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <PanelRight className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent
          className={cn(
            "left-0 top-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col items-stretch gap-0 rounded-none border-0 bg-white p-0 shadow-none",
            "data-[state=closed]:slide-out-to-top-0 data-[state=open]:slide-in-from-top-2 data-[state=closed]:slide-out-to-left-0 data-[state=open]:slide-in-from-left-0 data-[state=closed]:zoom-out-100 data-[state=open]:zoom-in-100",
            "[&>button:last-child]:hidden"
          )}
        >
          <DialogTitle className="sr-only">Site menu</DialogTitle>
          <DialogDescription className="sr-only">Navigate the GDG AJCE website</DialogDescription>

          <div className="flex flex-1 flex-col justify-center overflow-y-auto py-12">
            <p className="mb-8 text-center text-[15px] tracking-tight text-site-ink">
              <span className="font-bold">GDG</span>
              <span className="font-medium">AJCE</span>
            </p>
            <nav aria-label="Site menu">
              <ul className="flex flex-col items-center gap-1">
                {menuLinks.map((link, i) => {
                  const accent = NAV_ACCENTS[i % NAV_ACCENTS.length];
                  const active = isActive(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex items-center justify-center gap-3 rounded-full px-6 py-2.5 transition-colors focus-visible:outline-none",
                          accent.hoverBg,
                          active && accent.activeBg
                        )}
                      >
                        <span
                          className={cn(
                            "h-2.5 w-2.5 rounded-full transition-transform duration-200",
                            accent.dot,
                            active ? "scale-100" : "scale-75 opacity-60 group-hover:scale-100 group-hover:opacity-100"
                          )}
                          aria-hidden
                        />
                        <span className="site-title text-[34px] leading-none sm:text-[44px]">{link.label}</span>
                        {link.badge && (
                          <span className="rounded-full bg-tag-green px-2.5 py-1 text-[12px] font-medium text-site-ink">
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 px-4">
              {!user && (
                <Button
                  variant="blue"
                  size="square"
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogin();
                  }}
                >
                  Sign in with Google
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
