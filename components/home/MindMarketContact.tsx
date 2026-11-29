"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useDialog } from "@/context/DialogContext";
import { ArrowUpRight, Check, CheckCircle2, Copy, Mail, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const TOPICS = [
  { label: "Workshop", color: "#4285F4" },
  { label: "Speaking", color: "#34A853" },
  { label: "Partner", color: "#FBBC05" },
  { label: "Say Hi", color: "#EA4335" },
];

export default function MindMarketContact() {
  const dialog = useDialog();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>("Workshop");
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
        topic: selectedTopic,
        message: formData.message.trim(),
        submittedAt: Timestamp.now(),
        isRead: false,
        replied: false,
        source: "landing_page_heartfelt_bento",
      });

      try {
        confetti({
          particleCount: 45,
          spread: 65,
          origin: { y: 0.72 },
          colors: ["#4285F4", "#EA4335", "#FBBC05", "#34A853"],
          disableForReducedMotion: true,
        });
      } catch {
        // ignore confetti errors
      }

      setSent(true);
      dialog.alert(
        "Your note is with our student organizing crew! We'll get back to you soon.",
        "Message Received"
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
      className="relative w-full bg-transparent py-20 sm:py-28 px-4 sm:px-6 select-none"
    >
      <div className="max-w-[1180px] mx-auto">
        <div
          className="relative rounded-[32px] sm:rounded-[36px] bg-white border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Left Panel: Bold, High-Contrast Campus Info */}
          <div
            className="lg:col-span-5 p-8 sm:p-11 bg-[#f8fafc] border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between gap-10"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(15, 23, 42, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.03) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          >
            <div className="space-y-5">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-[-0.035em] text-[#0f172a] leading-[1.04]">
                Drop us a note.
              </h2>

              <p className="text-base sm:text-lg font-medium text-[#334155] leading-relaxed">
                Got an idea for a workshop, want to speak at a session, or just want to build with us at Amal Jyothi? We read every message.
              </p>
            </div>

            <div className="space-y-5 pt-6 border-t border-slate-200">
              {/* Direct Email Card */}
              <div className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3.5 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#4285F4]/10 text-[#4285F4] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <a
                    href="mailto:gdgajce@gmail.com"
                    className="text-sm sm:text-base font-bold text-[#0f172a] hover:text-[#4285F4] transition-colors truncate"
                  >
                    gdgajce@gmail.com
                  </a>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyEmail}
                  className="rounded-full text-xs sm:text-sm font-semibold text-[#334155] hover:text-[#0f172a] h-9 px-3 shrink-0 cursor-pointer"
                  aria-label="Copy email"
                >
                  {copiedEmail ? (
                    <span className="inline-flex items-center gap-1.5 text-[#34A853]">
                      <Check className="w-4 h-4" />
                      Copied
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <Copy className="w-4 h-4" />
                      Copy
                    </span>
                  )}
                </Button>
              </div>

              <div className="flex items-start gap-2.5 text-sm sm:text-base font-medium text-[#334155]">
                <MapPin className="w-5 h-5 text-[#34A853] shrink-0 mt-0.5" />
                <span>Amal Jyothi College of Engineering, Kanjirappally</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#4285F4]/50 text-xs sm:text-[13px] font-semibold text-[#0f172a] hover:text-[#4285F4] transition-colors whitespace-nowrap"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel: Interactive Note Form */}
          <div className="lg:col-span-7 p-8 sm:p-11 bg-white flex flex-col justify-center">
            {sent ? (
              <div className="py-12 text-center max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-[#34A853]/10 text-[#34A853] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight">
                  Thanks for reaching out!
                </h3>
                <p className="text-base font-medium text-[#334155] leading-relaxed">
                  Our student organizing team has your note and will reply to your email soon.
                </p>
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSent(false)}
                    className="rounded-full border-slate-200 px-6 h-11 text-sm font-semibold cursor-pointer"
                  >
                    Send Another Note
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Interactive Topic Selector */}
                <div className="space-y-2.5">
                  <Label className="text-sm font-bold text-[#0f172a]">
                    What&apos;s on your mind?
                  </Label>
                  <div className="flex flex-wrap sm:flex-nowrap gap-2">
                    {TOPICS.map((topic) => {
                      const active = selectedTopic === topic.label;
                      return (
                        <button
                          key={topic.label}
                          type="button"
                          onClick={() => setSelectedTopic(topic.label)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-[13px] font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? "bg-[#0f172a] text-white border-[#0f172a] shadow-2xs"
                              : "bg-[#f8fafc] text-[#334155] border-slate-200 hover:border-slate-300 hover:text-[#0f172a]"
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: topic.color }}
                          />
                          <span>{topic.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name" className="text-sm font-bold text-[#0f172a]">
                      Your Name <span className="text-[#EA4335]">*</span>
                    </Label>
                    <Input
                      id="contact-name"
                      type="text"
                      placeholder="Alex Developer"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="h-12 rounded-xl border-slate-200 bg-[#f8fafc] focus:bg-white text-base font-medium text-[#0f172a]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-email" className="text-sm font-bold text-[#0f172a]">
                      Email Address <span className="text-[#EA4335]">*</span>
                    </Label>
                    <Input
                      id="contact-email"
                      type="email"
                      placeholder="alex@amaljyothi.ac.in"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-12 rounded-xl border-slate-200 bg-[#f8fafc] focus:bg-white text-base font-medium text-[#0f172a]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-phone" className="text-sm font-bold text-[#0f172a]">
                    Phone <span className="text-[#64748b] font-medium">(optional)</span>
                  </Label>
                  <Input
                    id="contact-phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="h-12 rounded-xl border-slate-200 bg-[#f8fafc] focus:bg-white text-base font-medium text-[#0f172a]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-message" className="text-sm font-bold text-[#0f172a]">
                    Your Note <span className="text-[#EA4335]">*</span>
                  </Label>
                  <Textarea
                    id="contact-message"
                    rows={4}
                    placeholder="Share your idea, question, or how you'd like to collaborate..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="min-h-[130px] rounded-2xl border-slate-200 bg-[#f8fafc] focus:bg-white text-base font-medium text-[#0f172a] resize-none leading-relaxed"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto h-11 px-7 rounded-full bg-[#0f172a] hover:bg-[#2563EB] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? "Sending..." : "Send Note"}</span>
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
