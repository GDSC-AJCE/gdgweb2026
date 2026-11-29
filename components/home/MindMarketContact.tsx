"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useDialog } from "@/context/DialogContext";
import { Send, Copy, Check, Mail, MapPin, Clock, ArrowUpRight } from "lucide-react";
import { FaGithub, FaLinkedinIn, FaXTwitter, FaDiscord, FaWhatsapp } from "react-icons/fa6";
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
        source: "landing_page_modern_bento",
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
    {
      href: "https://chat.whatsapp.com/I283WPrqz0yGAfmqL1Bb8o",
      label: "WhatsApp",
      icon: FaWhatsapp,
      hoverClass: "hover:border-[#10B981] hover:text-[#10B981]",
    },
    {
      href: "https://linkedin.com/company/gdgajce",
      label: "LinkedIn",
      icon: FaLinkedinIn,
      hoverClass: "hover:border-[#2563EB] hover:text-[#2563EB]",
    },
    {
      href: "https://github.com/gdgajce",
      label: "GitHub",
      icon: FaGithub,
      hoverClass: "hover:border-[#0f172a] hover:text-[#0f172a]",
    },
    {
      href: "https://twitter.com/gdgajce",
      label: "X / Twitter",
      icon: FaXTwitter,
      hoverClass: "hover:border-[#0f172a] hover:text-[#0f172a]",
    },
    {
      href: "https://discord.gg",
      label: "Discord",
      icon: FaDiscord,
      hoverClass: "hover:border-[#2563EB] hover:text-[#2563EB]",
    },
  ];

  return (
    <section
      id="contact-section"
      className="relative w-full bg-[#f8fafc] py-16 sm:py-24 px-4 sm:px-6 select-none"
    >
      <div className="max-w-[1160px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Editorial Heading + Bento Contact Info */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="space-y-3">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.035em] text-[#0f172a] leading-[1.06]">
              Get in Touch
            </h2>
            <p className="text-sm sm:text-base text-[#64748b] leading-relaxed max-w-md">
              Have questions about workshops, speaker sessions, hackathon partnerships, or chapter tracks? Reach out directly to our organizing team.
            </p>
          </div>

          {/* Direct Email Bento Card */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-5 flex items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#64748b] font-semibold">
                  Chapter Email
                </p>
                <a
                  href="mailto:gdgajce@gmail.com"
                  className="text-sm sm:text-base font-semibold text-[#0f172a] hover:text-[#2563EB] transition-colors truncate block"
                >
                  gdgajce@gmail.com
                </a>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyEmail}
              className="rounded-full border-slate-200 text-xs font-medium shrink-0 cursor-pointer"
              aria-label="Copy chapter email"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 mr-1.5 text-[#10B981]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 mr-1.5 text-[#64748b]" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </div>

          {/* Campus Location & Response Time Bento Card */}
          <div className="bg-white border border-slate-200 rounded-[24px] p-5 space-y-4 shadow-2xs">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#10B981]/10 text-[#10B981] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#64748b] font-semibold">
                  Campus Hub
                </p>
                <p className="text-sm font-medium text-[#0f172a] leading-snug mt-0.5">
                  Amal Jyothi College of Engineering, Kanjirappally, Kerala
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3.5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#F59E0B]/10 text-[#F59E0B] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#64748b] font-semibold">
                  Response Window
                </p>
                <p className="text-sm font-medium text-[#0f172a] mt-0.5">
                  Typically within 24–48 hours
                </p>
              </div>
            </div>
          </div>

          {/* Community Channels */}
          <div className="space-y-2.5 pt-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#64748b] font-semibold">
              Community Channels
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-[#0f172a] transition-all shadow-2xs ${item.hoverClass}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-50" />
                  </a>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Right Column: Elevated White Form Bento Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-7"
        >
          <div className="bg-white border border-slate-200 rounded-[32px] shadow-sm overflow-hidden">
            {/* Subtle 4-color Google Brand Accent Strip */}
            <div className="h-1 w-full grid grid-cols-4">
              <div className="bg-[#2563EB]" />
              <div className="bg-[#EF4444]" />
              <div className="bg-[#F59E0B]" />
              <div className="bg-[#10B981]" />
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-[#0f172a] tracking-tight">
                  Send a Message
                </h3>
                <p className="text-xs sm:text-sm text-[#64748b]">
                  Fill in the details below and our dispatch desk will follow up.
                </p>
              </div>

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
                  Phone Number <span className="text-[#64748b] font-normal">(optional)</span>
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
                  Message Details <span className="text-[#EF4444]">*</span>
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

              <div className="pt-1 flex items-center justify-end">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto h-12 px-8 rounded-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm shadow-blue-500/20"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? "Submitting inquiry..." : "Send Message"}</span>
                </Button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
