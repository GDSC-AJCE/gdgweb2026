"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useDialog } from "@/context/DialogContext";
import TextLoop from "@/components/ui/TextLoop";
import { Send, Copy, Check, Sparkles, ArrowUpRight } from "lucide-react";
import { FaGithub, FaLinkedinIn, FaXTwitter, FaDiscord, FaWhatsapp } from "react-icons/fa6";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/textarea";

export default function MindMarketContact() {
  const dialog = useDialog();
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mascotSpeech, setMascotSpeech] = useState("Hey! Drop us a note 👋");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".contact-trigger",
          start: "top 80%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const fireConfetti = (e?: React.MouseEvent) => {
    try {
      let x = 0.5;
      let y = 0.5;
      if (e) {
        const rect = e.currentTarget.getBoundingClientRect();
        x = (rect.left + rect.width / 2) / window.innerWidth;
        y = (rect.top + rect.height / 2) / window.innerHeight;
      }
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { x, y },
        colors: ["#0078FE", "#1BC96F", "#FEE048", "#EF2E2D"],
        disableForReducedMotion: true,
      });
    } catch {
      // fallback
    }
  };

  const handleMascotClick = (e: React.MouseEvent) => {
    fireConfetti(e);
    const quips = [
      "I'm the chapter mascot! 👋",
      "We read every note! 📬",
      "Let's build cool stuff! ✨",
      "Codelabs over lectures! 💻",
      "Ready when you are! 🚀",
    ];
    setMascotSpeech(quips[Math.floor(Math.random() * quips.length)]);
  };

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText("gdgajce@gmail.com");
    setCopiedEmail(true);
    setMascotSpeech("Email copied! 📋");
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      dialog.alert("Please fill in your name, email, and message.", "Missing Information");
      setMascotSpeech("Don't forget the required fields! ✍️");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      dialog.alert("Please provide a valid email address.", "Invalid Email");
      setMascotSpeech("Double-check that email! 📬");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "contactFormResponses"), {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
        submittedAt: Timestamp.now(),
        isRead: false,
        replied: false,
        source: "landing_page_stacked_card",
      });

      fireConfetti();
      setMascotSpeech("Woohoo! Dispatched! 🎉");
      dialog.alert(
        "Your inquiry has been received! Our dispatch desk will get back to you shortly.",
        "Inquiry Sent"
      );
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (error) {
      console.error("Error submitting contact form:", error);
      dialog.alert("Could not send right now. Please email gdgajce@gmail.com directly!", "Error");
      setMascotSpeech("Oops! Try emailing us directly. 💌");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={rootRef}
      id="contact-section"
      className="relative w-full bg-transparent pt-12 sm:pt-16 pb-24 sm:pb-32 px-5 sm:px-8 lg:px-12 select-none overflow-hidden"
    >
      {/* 1. TOP FULL-BLEED TEXT-ROLLING RIBBON */}
      <div className="w-screen relative left-1/2 -translate-x-1/2 overflow-hidden pt-1 pb-16 sm:pb-24 pointer-events-auto">
        <TextLoop
          text="JOIN GDG AJCE ✦ BUILD. LEARN. CONNECT. ✦ DROP A NOTE ✦ LET'S SHIP TOGETHER ✦ SAY HELLO ✦ CONNECT WITH US"
          shape="wave"
          speed={50}
          direction="forward"
          separator="✦"
          curviness={14}
          viewBoxHeight={95}
          fontSize={20}
          fontWeight={700}
          letterSpacing={2}
          uppercase
          color="#010203"
          ribbon={true}
          ribbonColor="#FFFFFF"
          ribbonWidth={54}
          pauseOnHover={true}
          preserveAspectRatio="none"
          className="w-full drop-shadow-xs"
        />
      </div>

      {/* 2. PLAYFUL DOODLE NOODLE ARM (Left Side Only) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <svg
          className="hidden xl:block absolute -left-10 top-1/2 -translate-y-1/2 w-[340px] h-[340px] opacity-80 drop-shadow-xs"
          viewBox="0 0 320 320"
          fill="none"
        >
          <path
            d="M 20 280 C 70 260, 130 300, 180 250 C 220 210, 170 150, 90 170 C 30 185, 35 110, 100 80 C 170 50, 230 110, 290 140"
            stroke="#0078FE"
            strokeWidth="7"
            strokeLinecap="round"
            strokeOpacity="0.35"
          />
          <g transform="translate(290, 140) rotate(15)">
            <ellipse cx="0" cy="0" rx="14" ry="12" fill="#0078FE" fillOpacity="0.4" />
            <circle cx="10" cy="-8" r="6" fill="#1BC96F" fillOpacity="0.5" />
            <circle cx="15" cy="0" r="6" fill="#FEE048" fillOpacity="0.7" />
            <circle cx="10" cy="8" r="6" fill="#EF2E2D" fillOpacity="0.5" />
            <circle cx="1" cy="14" r="5" fill="#0078FE" fillOpacity="0.4" />
          </g>
        </svg>
      </div>

      {/* 3. CENTERED CONTENT: Join GDG CTA Banner + Stacked Contact Card */}
      <div className="contact-trigger max-w-[1040px] mx-auto relative z-10 space-y-12 sm:space-y-14 text-center">
        {/* JOIN GDG CTA CONTRAST CARD */}
        <div className="contact-reveal rounded-[2.25rem] sm:rounded-[2.75rem] bg-[#010203] text-[#FFFFFF] p-8 sm:p-12 border border-[#010203] shadow-xl text-left relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
            <div className="space-y-4 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFFFF]/10 border border-[#FFFFFF]/15 text-[11px] font-mono uppercase tracking-[0.16em] text-[#FEE048] font-semibold">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#0078FE]" />
                  <span className="w-2 h-2 rounded-full bg-[#EF2E2D]" />
                  <span className="w-2 h-2 rounded-full bg-[#FEE048]" />
                  <span className="w-2 h-2 rounded-full bg-[#1BC96F]" />
                </span>
                <span>05 // Join GDG on Campus AJCE</span>
              </div>
              <h2 className="text-[34px] sm:text-[46px] md:text-[54px] font-black tracking-[-0.04em] leading-[1.04]">
                Ready to <span className="text-[#0078FE]">Build</span>,{" "}
                <span className="text-[#1BC96F]">Learn</span> &{" "}
                <span className="text-[#FEE048]">Connect</span>?
              </h2>
              <p className="text-sm sm:text-[17px] text-[#FFFFFF]/75 leading-relaxed">
                Become part of Amal Jyothi&apos;s Google Developer Group. Join upcoming codelabs, earn Google Cloud skill badges, and ship real-world projects with peers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-[#1BC96F] hover:bg-[#17b362] text-[#010203] font-bold px-7 h-12 shadow-md"
              >
                <Link href="/programs">
                  <span>Join Upcoming Events</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] border-[#FFFFFF]/20 font-semibold px-6 h-12"
              >
                <Link href="/profile">
                  <span>Member Portal</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Editorial Section Heading */}
        <div className="contact-reveal space-y-4 max-w-2xl mx-auto pt-2">
          <h3 className="text-[36px] sm:text-[50px] md:text-[58px] font-bold tracking-[-0.04em] text-[#010203] leading-[1.05]">
            Get in Touch
          </h3>
          <p className="text-sm sm:text-[17px] font-normal text-[#52525B] max-w-lg mx-auto leading-relaxed">
            Have inquiries about workshops, speaker invitations, hackathon partnerships, or chapter tracks? Send our organizing crew a direct message.
          </p>
        </div>

        {/* Stacked Form Card (Enlarged Form Card with Hairline Dividers) */}
        <div className="contact-reveal relative max-w-[680px] mx-auto">
          <div className="rounded-[2.25rem] bg-[#FFFFFF] border border-[#010203]/12 shadow-md overflow-hidden text-left">
            <form onSubmit={handleSubmit} className="divide-y divide-[#010203]/10">
              {/* Row 1: Name */}
              <div className="px-7 py-5 sm:py-6 bg-[#F7F8FA]/70 hover:bg-[#F7F8FA] transition-colors focus-within:bg-[#FFFFFF]">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#52525B] font-semibold mb-1.5">
                  Full Name <span className="text-[#EF2E2D]">*</span>
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Alex Developer"
                  value={formData.name}
                  onFocus={() => setMascotSpeech("What should we call you? 😊")}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-auto border-0 bg-transparent shadow-none px-0 py-0 text-sm sm:text-[16px] text-[#010203] placeholder:text-[#52525B]/55 font-medium focus-visible:ring-0 focus-visible:border-0 rounded-none"
                />
              </div>

              {/* Row 2: Email */}
              <div className="px-7 py-5 sm:py-6 bg-[#F7F8FA]/70 hover:bg-[#F7F8FA] transition-colors focus-within:bg-[#FFFFFF]">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#52525B] font-semibold mb-1.5">
                  Email Address <span className="text-[#EF2E2D]">*</span>
                </label>
                <Input
                  type="email"
                  placeholder="alex@gmail.com"
                  value={formData.email}
                  onFocus={() => setMascotSpeech("We'll write back here! 📬")}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-auto border-0 bg-transparent shadow-none px-0 py-0 text-sm sm:text-[16px] text-[#010203] placeholder:text-[#52525B]/55 font-medium focus-visible:ring-0 focus-visible:border-0 rounded-none"
                />
              </div>

              {/* Row 3: Phone */}
              <div className="px-7 py-5 sm:py-6 bg-[#F7F8FA]/70 hover:bg-[#F7F8FA] transition-colors focus-within:bg-[#FFFFFF]">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#52525B] font-semibold mb-1.5">
                  Phone Number <span className="text-[#52525B]/65 font-sans font-normal">(optional)</span>
                </label>
                <Input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onFocus={() => setMascotSpeech("Optional, but great for quick syncs! 📞")}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-auto border-0 bg-transparent shadow-none px-0 py-0 text-sm sm:text-[16px] text-[#010203] placeholder:text-[#52525B]/55 font-medium focus-visible:ring-0 focus-visible:border-0 rounded-none"
                />
              </div>

              {/* Row 4: Message */}
              <div className="px-7 py-5 sm:py-6 bg-[#F7F8FA]/70 hover:bg-[#F7F8FA] transition-colors focus-within:bg-[#FFFFFF]">
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#52525B] font-semibold mb-1.5">
                  Message Details <span className="text-[#EF2E2D]">*</span>
                </label>
                <Textarea
                  rows={4}
                  placeholder="Tell us about your proposal, questions, or ideas..."
                  value={formData.message}
                  onFocus={() => setMascotSpeech("Tell us everything! ✨")}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="border-0 bg-transparent shadow-none px-0 py-0 text-sm sm:text-[16px] text-[#010203] placeholder:text-[#52525B]/55 font-medium focus-visible:ring-0 focus-visible:border-0 rounded-none leading-relaxed min-h-[110px]"
                />
              </div>

              {/* Row 5: Full-Width Submit Button */}
              <div>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-14 sm:h-16 bg-[#0078FE] hover:bg-[#0066D6] text-[#FFFFFF] font-bold text-base rounded-none transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer border-0 shadow-md shadow-[#0078FE]/20"
                >
                  <Send className="w-4 h-4 mr-1" />
                  <span>{submitting ? "Submitting inquiry..." : "Send Message"}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Quick Links Below Form */}
        <div className="contact-reveal flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 pt-2">
          {/* Email Copy Pill */}
          <button
            type="button"
            onClick={handleCopyEmail}
            className="px-4 py-2 rounded-full bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 transition flex items-center gap-2 text-xs text-[#010203] cursor-pointer shadow-2xs group"
          >
            <span className="font-mono text-[12px]">gdgajce@gmail.com</span>
            <span className="text-[#52525B] group-hover:text-[#010203]">
              {copiedEmail ? <Check className="w-3.5 h-3.5 text-[#1BC96F]" /> : <Copy className="w-3.5 h-3.5" />}
            </span>
          </button>

          {/* Social Channels */}
          <div className="flex items-center gap-2">
            <a
              href="https://chat.whatsapp.com/gdgajce"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-8 h-8 rounded-full bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 flex items-center justify-center text-[#010203] hover:text-[#1BC96F] transition shadow-2xs hover:scale-110 active:scale-95"
            >
              <FaWhatsapp className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://linkedin.com/company/gdgajce"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-8 h-8 rounded-full bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 flex items-center justify-center text-[#010203] hover:text-[#0078FE] transition shadow-2xs hover:scale-110 active:scale-95"
            >
              <FaLinkedinIn className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://github.com/gdgajce"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="w-8 h-8 rounded-full bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 flex items-center justify-center text-[#010203] hover:text-[#010203] transition shadow-2xs hover:scale-110 active:scale-95"
            >
              <FaGithub className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://twitter.com/gdgajce"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter / X"
              className="w-8 h-8 rounded-full bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 flex items-center justify-center text-[#010203] hover:text-[#010203] transition shadow-2xs hover:scale-110 active:scale-95"
            >
              <FaXTwitter className="w-3 h-3" />
            </a>
            <a
              href="https://discord.gg"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discord"
              className="w-8 h-8 rounded-full bg-[#FFFFFF] hover:bg-[#F7F8FA] border border-[#010203]/15 flex items-center justify-center text-[#010203] hover:text-[#0078FE] transition shadow-2xs hover:scale-110 active:scale-95"
            >
              <FaDiscord className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* 4. ANIMATED MASCOT: Positioned near the Right Corner (Not on top of form) */}
      <div className="mt-10 lg:mt-0 lg:absolute lg:right-8 xl:right-16 lg:bottom-16 z-20 flex justify-center lg:justify-end">
        <div
          className="flex flex-col items-center cursor-pointer group select-none"
          onClick={handleMascotClick}
          title="Click me for confetti!"
        >
          {/* Dynamic Interactive Speech Bubble */}
          <motion.div
            key={mascotSpeech}
            initial={{ opacity: 0, scale: 0.88, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 25 }}
            className="relative z-30 mb-2 px-3.5 py-1.5 rounded-[18px] bg-[#FFFFFF] border border-[#010203]/15 shadow-md text-[11px] sm:text-xs font-semibold text-[#010203] flex items-center gap-1.5 whitespace-nowrap hover:border-[#EF2E2D] transition-colors"
          >
            <span>{mascotSpeech}</span>
            <Sparkles className="w-3 h-3 text-[#EF2E2D]" />
            {/* Bubble arrow pointing towards the mascot */}
            <div className="absolute -bottom-1 right-8 sm:right-6 w-2.5 h-2.5 bg-[#FFFFFF] border-b border-r border-[#010203]/15 rotate-45" />
          </motion.div>

          {/* 2D Animated Mascot Video / Image */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            whileHover={{ scale: 1.12, rotate: [0, -4, 4, 0] }}
            whileTap={{ scale: 0.94 }}
            className="relative w-[95px] sm:w-[115px] md:w-[130px] aspect-square"
          >
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain pointer-events-none select-none"
            >
              <source src="/mascot.webm" type="video/webm; codecs=vp9" />
              <Image
                src="/mascot-animated.webp"
                alt="GDG AJCE Mascot"
                width={130}
                height={130}
                unoptimized
                priority
                className="w-full h-full object-contain pointer-events-none select-none"
              />
            </video>
          </motion.div>

          <span className="text-[10px] font-mono uppercase tracking-widest text-[#52525B] mt-1 text-center sm:text-right">
            Tap mascot for vibes ✨
          </span>
        </div>
      </div>
    </section>
  );
}
