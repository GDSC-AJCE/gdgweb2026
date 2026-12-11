"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import ContactForm from "@/components/contact/ContactForm";
import { EnvelopeIcon, MapPinIcon, ChatBubbleBottomCenterTextIcon } from "@heroicons/react/24/outline";
import { FaGithub, FaLinkedin, FaTwitter, FaDiscord } from "react-icons/fa";

export default function ContactPage() {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".contact-left-item", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".contact-form-card", {
        y: 26,
        opacity: 0,
        duration: 0.75,
        delay: 0.12,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={mainRef} className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] relative overflow-hidden pb-32 select-none">
      <section className="relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 sm:pt-24 grid lg:grid-cols-2 gap-14 lg:gap-20 items-start">
        {/* Left Side: Info */}
        <div className="space-y-9">
          <div className="space-y-5">
            <div className="contact-left-item inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] text-xs font-mono font-medium text-[#010203] shadow-xs">
              <ChatBubbleBottomCenterTextIcon className="w-3.5 h-3.5 text-[#EF2E2D]" />
              <span>DIRECT DESK</span>
            </div>
            <h1 className="contact-left-item text-4xl sm:text-6xl font-bold text-[#010203] tracking-[-0.04em] leading-[1.05]">
              Connect with the <br />
              <span className="text-[#0078FE]">
                GDG AJCE Chapter
              </span>
            </h1>
            <p className="contact-left-item text-[16px] sm:text-[17px] text-[#52525B] leading-relaxed max-w-lg">
              Have inquiries regarding speaker opportunities, workshop partnerships, hackathons, or community tracks? Reach out to the GDG AJCE organizing team.
            </p>
          </div>

          <div className="contact-left-item space-y-5 pt-6 border-t border-[rgba(1,2,3,0.12)]">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0078FE]/10 border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#0078FE] shadow-xs">
                <EnvelopeIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono text-[#52525B] uppercase tracking-wider">Email Contact</p>
                <a href="mailto:gdgajce@gmail.com" className="text-sm font-semibold text-[#010203] hover:text-[#0078FE] transition-colors">
                  gdgajce@gmail.com
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#1BC96F]/10 border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#1BC96F] shadow-xs">
                <MapPinIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono text-[#52525B] uppercase tracking-wider">Campus Hub Location</p>
                <p className="text-sm font-medium text-[#010203]">Amal Jyothi College of Engineering, Koovappally, Kerala</p>
              </div>
            </div>
          </div>

          <div className="contact-left-item">
            <p className="text-[11px] font-mono text-[#52525B] uppercase tracking-wider mb-3">Community Hubs</p>
            <div className="flex gap-3">
              <a href="https://github.com/gdgajce" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="w-11 h-11 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#010203] hover:bg-[#010203] hover:text-[#FFFFFF] transition-all shadow-xs">
                <FaGithub className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com/company/gdgajce" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-11 h-11 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#010203] hover:bg-[#0078FE] hover:text-[#FFFFFF] hover:border-[#0078FE] transition-all shadow-xs">
                <FaLinkedin className="w-4 h-4" />
              </a>
              <a href="https://twitter.com/gdgajce" target="_blank" rel="noopener noreferrer" aria-label="Twitter" className="w-11 h-11 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#010203] hover:bg-[#010203] hover:text-[#FFFFFF] transition-all shadow-xs">
                <FaTwitter className="w-4 h-4" />
              </a>
              <a href="https://discord.gg" target="_blank" rel="noopener noreferrer" aria-label="Discord" className="w-11 h-11 rounded-full bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] flex items-center justify-center text-[#010203] hover:bg-[#1BC96F] hover:text-[#010203] hover:border-[#1BC96F] transition-all shadow-xs">
                <FaDiscord className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Side: Form Card */}
        <div className="contact-form-card bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] p-8 sm:p-10 rounded-[2.25rem] shadow-xs">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEE048]/25 border border-[#FEE048]/50 text-[11px] font-mono font-semibold text-[#010203] mb-4">
            <span>TICKET DISPATCH</span>
          </div>
          <h3 className="text-xl font-bold text-[#010203] mb-1">Send a Message</h3>
          <p className="text-xs sm:text-sm text-[#52525B] mb-6">Fill in the fields and our dispatch desk will automatically assign your ticket.</p>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
