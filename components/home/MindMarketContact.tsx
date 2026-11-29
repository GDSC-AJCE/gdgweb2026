"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useDialog } from "@/context/DialogContext";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function MindMarketContact() {
  const dialog = useDialog();
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("gdgajce@gmail.com");
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      dialog.alert("Please fill in your name, email, and message.", "Missing Information");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      dialog.alert("Please provide a valid email address.", "Invalid Email");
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
        source: "landing_page_editorial",
      });

      try {
        confetti({
          particleCount: 36,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#2563EB", "#10B981", "#F59E0B", "#EF4444"],
          disableForReducedMotion: true,
        });
      } catch {
        // ignore confetti errors
      }

      dialog.alert(
        "Your inquiry has been received! Our organizing team will get back to you shortly.",
        "Inquiry Sent"
      );
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (error) {
      console.error("Error submitting contact form:", error);
      dialog.alert("Could not send right now. Please email gdgajce@gmail.com directly!", "Error");
    } finally {
      setSubmitting(false);
    }
  };

  const socialLinks = [
    { href: "https://chat.whatsapp.com/I283WPrqz0yGAfmqL1Bb8o", label: "WhatsApp" },
    { href: "https://linkedin.com/company/gdgajce", label: "LinkedIn" },
    { href: "https://github.com/gdgajce", label: "GitHub" },
    { href: "https://twitter.com/gdgajce", label: "X" },
  ];

  return (
    <section
      id="contact-section"
      className="relative w-full bg-[#f8fafc] py-20 sm:py-28 px-4 sm:px-6 select-none"
    >
      <div className="max-w-[1160px] mx-auto">
        {/* Editorial Top Hairline */}
        <div className="flex items-center justify-between border-t border-slate-200 pt-5 mb-12 text-[11px] font-mono uppercase tracking-widest text-[#64748b]">
          <span>Contact / Dispatch</span>
          <span>GDG on Campus AJCE</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Editorial Headline + Hairline Index */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 space-y-10"
          >
            <div className="space-y-4">
              <h2 className="text-4xl sm:text-5xl md:text-[54px] font-bold tracking-[-0.04em] text-[#0f172a] leading-[1.02]">
                Let&apos;s build something together.
              </h2>
              <p className="text-sm sm:text-base text-[#64748b] leading-relaxed max-w-md">
                Workshops, speaker sessions, hackathon partnerships, or chapter inquiries - drop a note to the organizing team.
              </p>
            </div>

            {/* Clean Hairline Contact Index */}
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              <div className="py-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748b] block">
                    Email
                  </span>
                  <a
                    href="mailto:gdgajce@gmail.com"
                    className="text-sm sm:text-base font-semibold text-[#0f172a] hover:text-[#2563EB] transition-colors"
                  >
                    gdgajce@gmail.com
                  </a>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyEmail}
                  className="rounded-full text-xs text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                  aria-label="Copy email"
                >
                  {copiedEmail ? (
                    <span className="inline-flex items-center gap-1.5 text-[#10B981] font-medium">
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <Copy className="w-3.5 h-3.5" />
                      Copy
                    </span>
                  )}
                </Button>
              </div>

              <div className="py-4">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748b] block">
                  Campus
                </span>
                <p className="text-sm sm:text-base font-medium text-[#0f172a] mt-0.5">
                  Amal Jyothi College of Engineering, Kanjirappally
                </p>
              </div>

              <div className="py-4">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#64748b] block mb-2">
                  Channels
                </span>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {socialLinks.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-[#0f172a] hover:text-[#2563EB] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#64748b]" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Clean Elevated Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-[28px] p-6 sm:p-9 shadow-2xs space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name" className="text-xs font-semibold text-[#0f172a]">
                    Full Name <span className="text-[#EF4444]">*</span>
                  </Label>
                  <Input
                    id="contact-name"
                    type="text"
                    placeholder="Alex Developer"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-11 rounded-xl border-slate-200 bg-[#f8fafc] focus:bg-white text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contact-email" className="text-xs font-semibold text-[#0f172a]">
                    Email Address <span className="text-[#EF4444]">*</span>
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="alex@amaljyothi.ac.in"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="h-11 rounded-xl border-slate-200 bg-[#f8fafc] focus:bg-white text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-phone" className="text-xs font-semibold text-[#0f172a]">
                  Phone <span className="text-[#64748b] font-normal">(optional)</span>
                </Label>
                <Input
                  id="contact-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-11 rounded-xl border-slate-200 bg-[#f8fafc] focus:bg-white text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-message" className="text-xs font-semibold text-[#0f172a]">
                  Message <span className="text-[#EF4444]">*</span>
                </Label>
                <Textarea
                  id="contact-message"
                  rows={4}
                  placeholder="Tell us about your proposal, questions, or ideas..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="min-h-[120px] rounded-2xl border-slate-200 bg-[#f8fafc] focus:bg-white text-sm resize-none leading-relaxed"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <span className="text-xs text-[#64748b] hidden sm:inline">
                  Sent directly to the core organizing desk
                </span>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto h-11 px-7 rounded-full bg-[#0f172a] hover:bg-[#2563EB] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? "Sending..." : "Send Message"}</span>
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
