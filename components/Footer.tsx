"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PhysicsPlayground from "@/components/ui/PhysicsPlayground";
import { FaWhatsapp, FaInstagram, FaLinkedinIn, FaGithub } from "react-icons/fa6";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function Footer() {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname?.startsWith("/admin/");
  const footerContentRef = useRef<HTMLDivElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);
  const signatureRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isAdminRoute || !footerContentRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (columnsRef.current) {
        gsap.fromTo(
          columnsRef.current.children,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: columnsRef.current,
              start: "top 88%",
              once: true,
            },
          }
        );
      }

      if (signatureRef.current) {
        gsap.fromTo(
          signatureRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: signatureRef.current,
              start: "top 92%",
              once: true,
            },
          }
        );
      }
    }, footerContentRef);

    return () => ctx.revert();
  }, [isAdminRoute]);

  // The admin console has its own footer; the public one is light-only and must not render there.
  if (isAdminRoute) return null;

  return (
    <footer className="relative w-full bg-[#ffffff] text-[#0f172a] select-none overflow-hidden border-t border-[#e2e8f0]">
      {/* INTERACTIVE PHYSICS BLOCK PLAYGROUND */}
      <div className="relative w-full bg-[#ffffff]">
        <PhysicsPlayground />
        {/* Baseline hairline divider where blocks rest */}
        <div className="w-full h-px bg-[#e2e8f0]" />
      </div>

      {/* SUB-BASELINE SECTION */}
      <div
        ref={footerContentRef}
        className="max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-16 pt-12 sm:pt-16 pb-8"
      >
        <div
          ref={columnsRef}
          className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 sm:gap-12"
        >
          
          {/* Left Column: Headline & Social / Newsletter Actions */}
          <div className="max-w-md">
            <h3 className="text-2xl sm:text-[26px] font-normal tracking-[-0.02em] text-[#0f172a] leading-[1.25]">
              Stay connected for early access to our<br className="hidden sm:inline" /> newest tools and local events
            </h3>

            <div className="flex flex-wrap items-center gap-2.5 mt-7">
              {/* WhatsApp */}
              <a
                href="https://chat.whatsapp.com/gdgajce"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join WhatsApp Community"
                className="w-10 h-10 rounded-full border border-[#e2e8f0] hover:border-[#0f172a] flex items-center justify-center text-[#0f172a] hover:bg-[#f8fafc] transition active:scale-95"
              >
                <FaWhatsapp className="w-4 h-4" />
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com/gdgajce"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow on Instagram"
                className="w-10 h-10 rounded-full border border-[#e2e8f0] hover:border-[#0f172a] flex items-center justify-center text-[#0f172a] hover:bg-[#f8fafc] transition active:scale-95"
              >
                <FaInstagram className="w-4 h-4" />
              </a>

              {/* LinkedIn */}
              <a
                href="https://linkedin.com/company/gdgajce"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect on LinkedIn"
                className="w-10 h-10 rounded-full border border-[#e2e8f0] hover:border-[#0f172a] flex items-center justify-center text-[#0f172a] hover:bg-[#f8fafc] transition active:scale-95"
              >
                <FaLinkedinIn className="w-4 h-4" />
              </a>

              {/* GitHub */}
              <a
                href="https://github.com/gdgajce"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Organization"
                className="w-10 h-10 rounded-full border border-[#e2e8f0] hover:border-[#0f172a] flex items-center justify-center text-[#0f172a] hover:bg-[#f8fafc] transition active:scale-95"
              >
                <FaGithub className="w-4 h-4" />
              </a>

              {/* Sign up for our newsletter pill button */}
              <Link
                href="/newsletter"
                className="px-5 py-2.5 rounded-full border border-[#e2e8f0] hover:border-[#0f172a] text-[13px] font-medium text-[#0f172a] hover:bg-[#f8fafc] transition active:scale-98"
              >
                Sign up for our newsletter
              </Link>

              {/* Official GDG Community Chapter Page */}
              <a
                href="https://gdg.community.dev/gdg-on-campus-amal-jyothi-college-of-engineering-kanjirappally-india/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Official GDG on Campus AJCE Chapter Page"
                className="px-5 py-2.5 rounded-full border border-[#e2e8f0] hover:border-[#2563EB] text-[13px] font-medium text-[#0f172a] hover:text-[#2563EB] hover:bg-[#f8fafc] transition active:scale-98"
              >
                Official GDG Chapter ↗
              </a>
            </div>
          </div>

          {/* Right Column: Navigation & Other teams side-by-side */}
          <div className="flex flex-wrap sm:flex-nowrap gap-12 sm:gap-20 lg:gap-28">
            {/* Navigation */}
            <div>
              <h4 className="text-[13px] font-semibold text-[#0f172a] mb-3.5">
                Navigation
              </h4>
              <ul className="space-y-2 text-[13px] text-[#64748b]">
                <li>
                  <Link href="/about" className="hover:text-[#0f172a] transition">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/programs" className="hover:text-[#0f172a] transition">
                    Experiments
                  </Link>
                </li>
                <li>
                  <Link href="/events" className="hover:text-[#0f172a] transition">
                    Sessions
                  </Link>
                </li>
                <li>
                  <Link href="/newsletter" className="hover:text-[#0f172a] transition flex items-center gap-1.5">
                    <span>Newsletter</span>
                    <span className="text-[10px] bg-[#2563EB]/15 text-[#2563EB] font-bold px-1.5 py-0.2 rounded-full">New</span>
                  </Link>
                </li>
                <li>
                  <Link href="/team" className="hover:text-[#0f172a] transition">
                    Community
                  </Link>
                </li>
              </ul>
            </div>

            {/* Other teams and product areas */}
            <div>
              <h4 className="text-[13px] font-semibold text-[#0f172a] mb-3.5">
                Other teams and product areas
              </h4>
              <ul className="space-y-2 text-[13px] text-[#64748b]">
                <li>
                  <a
                    href="https://ai.google"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0f172a] transition"
                  >
                    Google AI
                  </a>
                </li>
                <li>
                  <a
                    href="https://cloud.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0f172a] transition"
                  >
                    Google Cloud
                  </a>
                </li>
                <li>
                  <a
                    href="https://research.google"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0f172a] transition"
                  >
                    Google Research
                  </a>
                </li>
                <li>
                  <a
                    href="https://deepmind.google"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0f172a] transition"
                  >
                    Google DeepMind
                  </a>
                </li>
                <li>
                  <a
                    href="https://labs.google"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#0f172a] transition"
                  >
                    Search Labs
                  </a>
                </li>
              </ul>
            </div>
          </div>

        </div>

        {/* MONUMENTAL DISPLAY SIGNATURE: GDG AJCE */}
        <div className="pt-14 pb-6 overflow-hidden">
          <h2
            ref={signatureRef}
            className="font-bold text-[17.5vw] text-[#0f172a] tracking-[-0.045em] leading-[0.85] m-0 select-none text-left whitespace-nowrap"
          >
            GDG AJCE
          </h2>
        </div>
      </div>

      {/* BOTTOM LEGAL & BRAND BAR */}
      <div className="w-full border-t border-[#e2e8f0] py-4 px-4 sm:px-10 lg:px-16 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-[10px] sm:text-[11px] uppercase tracking-wider text-[#64748b] font-medium">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 lg:gap-10">
          <Link
            href="/"
            className="text-[13px] sm:text-[15px] font-semibold text-[#0f172a] normal-case tracking-normal hover:opacity-80 transition"
          >
            GDG AJCE
          </Link>
          <Link
            href="/about"
            className="hover:text-[#0f172a] transition"
          >
            ABOUT GDG AJCE
          </Link>
          <Link
            href="/contact"
            className="hover:text-[#0f172a] transition"
          >
            HELP
          </Link>
          <Link
            href="/contact"
            className="hover:text-[#0f172a] transition"
          >
            CONTACT
          </Link>
        </div>
        <p className="text-[10px] sm:text-[11px] text-[#64748b] font-normal normal-case">
          &copy; {new Date().getFullYear()} GDG on Campus AJCE
        </p>
      </div>
    </footer>
  );
}
