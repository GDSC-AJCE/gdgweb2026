"use client";

import { useState } from "react";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CHAPTER_EMAIL } from "./contactContent";

export type ContactFormOutcome = "missing" | "invalidEmail" | "sent" | "savedEmailFailed" | "failed";

const OUTCOME_MESSAGES: Record<ContactFormOutcome, string> = {
  missing: "Please fill in all fields before submitting.",
  invalidEmail: "Please provide a valid email address.",
  sent: "Thanks, we have your message. Someone from the team will reply soon.",
  savedEmailFailed: `Your message was saved, though we couldn't email the team automatically. Please also reach us at ${CHAPTER_EMAIL} if it's urgent.`,
  failed: `Your message didn't send. Please try again or email ${CHAPTER_EMAIL} directly.`,
};

const FIELDS = ["name", "email", "subject", "message"] as const;
type FieldName = (typeof FIELDS)[number];
const RESULT_ID = "contact-result";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactFormProps {
  /** Called with the result of each submit attempt. */
  onOutcome?: (outcome: ContactFormOutcome) => void;
}

export default function ContactForm({ onOutcome }: ContactFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [outcome, setOutcome] = useState<ContactFormOutcome | null>(null);

  const [invalidField, setInvalidField] = useState<FieldName | null>(null);

  const updateField = (field: FieldName, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setOutcome(null);
    setInvalidField(null);
  };

  const errorProps = (field: FieldName) =>
    invalidField === field ? { "aria-invalid": true, "aria-describedby": RESULT_ID } : {};

  const finish = (result: ContactFormOutcome, focusField?: FieldName) => {
    // Focus first: moving to a field triggers its own reaction, and the result should win.
    if (focusField) document.getElementById(`contact-${focusField}`)?.focus();
    setOutcome(result);
    setInvalidField(focusField ?? null);
    onOutcome?.(result);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emptyField = FIELDS.find((field) => !formData[field].trim());
    if (emptyField) return finish("missing", emptyField);
    if (!EMAIL_PATTERN.test(formData.email.trim())) return finish("invalidEmail", "email");

    // Firestore queues offline writes without failing, which would leave the form waiting forever.
    if (!navigator.onLine) return finish("failed");

    setOutcome(null);
    setInvalidField(null);
    setSubmitting(true);
    const trimmed = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };

    try {
      await addDoc(collection(db, "contactFormResponses"), {
        name: trimmed.name,
        email: trimmed.email,
        subject: trimmed.subject,
        message: trimmed.message,
        submittedAt: Timestamp.now(),
        isRead: false,
        replied: false,
      });

      let emailDelivered = false;
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(trimmed),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.ok) {
          emailDelivered = true;
        } else {
          console.warn(
            "Contact email delivery failed:",
            typeof data?.error === "string" ? data.error : `HTTP ${res.status}`
          );
        }
      } catch (emailError) {
        console.error("Error delivering contact email:", emailError);
      }

      finish(emailDelivered ? "sent" : "savedEmailFailed");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      console.error("Error submitting contact form:", error);
      finish("failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contact-name" className="site-kicker text-site-ink">
            Name <span className="text-g-red" aria-hidden>*</span>
          </Label>
          <Input
            id="contact-name"
            {...errorProps("name")}
            type="text"
            placeholder="Alex Developer"
            value={formData.name}
            onChange={(e) => updateField("name", e.target.value)}
            className="h-12 rounded-site-control border-site-line bg-white text-[15px] text-site-ink shadow-none hover:border-site-ink/40 focus-visible:border-site-ink focus-visible:ring-g-blue/25"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-email" className="site-kicker text-site-ink">
            Email <span className="text-g-red" aria-hidden>*</span>
          </Label>
          <Input
            id="contact-email"
            {...errorProps("email")}
            type="email"
            placeholder="alex@gmail.com"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            className="h-12 rounded-site-control border-site-line bg-white text-[15px] text-site-ink shadow-none hover:border-site-ink/40 focus-visible:border-site-ink focus-visible:ring-g-blue/25"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-subject" className="site-kicker text-site-ink">
          Subject <span className="text-g-red" aria-hidden>*</span>
        </Label>
        <Select
          value={formData.subject}
          onValueChange={(val) => updateField("subject", val)}
        >
          <SelectTrigger id="contact-subject" {...errorProps("subject")} className="h-12 rounded-site-control border-site-line bg-white text-[15px] text-site-ink shadow-none hover:border-site-ink/40 focus-visible:border-site-ink focus-visible:ring-g-blue/25">
            <SelectValue placeholder="Select inquiry reason" />
          </SelectTrigger>
          <SelectContent className="rounded-site-control">
            <SelectItem value="Partnership & Sponsorship">Partnership & Sponsorship</SelectItem>
            <SelectItem value="Speaker Invitation">Speaker Invitation</SelectItem>
            <SelectItem value="Event Inquiry">Event Inquiry</SelectItem>
            <SelectItem value="Mentorship & Codelabs">Mentorship & Codelabs</SelectItem>
            <SelectItem value="General Question">General Question</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message" className="site-kicker text-site-ink">
          Message <span className="text-g-red" aria-hidden>*</span>
        </Label>
        <Textarea
          id="contact-message"
          {...errorProps("message")}
          rows={4}
          placeholder="Tell us what's on your mind..."
          value={formData.message}
          onChange={(e) => updateField("message", e.target.value)}
          className="min-h-[140px] rounded-site-control border-site-line bg-white text-[15px] text-site-ink shadow-none hover:border-site-ink/40 focus-visible:border-site-ink focus-visible:ring-g-blue/25"
        />
      </div>

      <Button
        type="submit"
        variant="blue"
        size="square-lg"
        disabled={submitting}
        aria-busy={submitting}
        className="w-full"
      >
        <Send className="h-4 w-4" aria-hidden />
        <span>{submitting ? "Sending..." : "Submit message"}</span>
      </Button>

      <div id={RESULT_ID} aria-live="polite">
        {outcome && (
          <p
            key={outcome}
            className={cn(
              "site-rise rounded-site-control px-4 py-3 text-[15px] leading-6 text-site-ink",
              outcome === "sent"
                ? "bg-tag-green"
                : outcome === "savedEmailFailed"
                  ? "bg-tag-yellow"
                  : "bg-tag-red"
            )}
          >
            {OUTCOME_MESSAGES[outcome]}
          </p>
        )}
      </div>
    </form>
  );
}
