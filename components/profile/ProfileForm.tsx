"use client";

import { useId, type FormEvent, type HTMLInputTypeAttribute } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import type { ProfileDetails } from "./profileDetails";

export interface SaveMessage {
  text: string;
  type: "success" | "error";
}

interface FieldSpec {
  key: keyof ProfileDetails;
  label: string;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "numeric";
}

const ABOUT: FieldSpec[] = [
  { key: "name", label: "Display name", autoComplete: "name" },
  { key: "phone", label: "WhatsApp or phone", type: "tel", autoComplete: "tel" },
  { key: "college", label: "College", autoComplete: "organization" },
  { key: "department", label: "Department" },
  { key: "graduationYear", label: "Graduation year", placeholder: "2027", inputMode: "numeric" },
];
const LINKS: FieldSpec[] = [
  { key: "github", label: "GitHub", placeholder: "github.com/you" },
  { key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/you" },
  { key: "portfolio", label: "Portfolio", placeholder: "yoursite.dev" },
];

interface ProfileFormProps {
  details: ProfileDetails;
  onChange: (details: ProfileDetails) => void;
  onSave: () => void;
  isSaving: boolean;
  message: SaveMessage | null;
}

export default function ProfileForm({ details, onChange, onSave, isSaving, message }: ProfileFormProps) {
  const formId = useId();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave();
  };
  const field = ({ key, label, ...input }: FieldSpec) => (
    <div key={key} className="space-y-2">
      <label htmlFor={`${formId}-${key}`} className="text-[14px] font-medium text-site-ink">
        {label}
      </label>
      <Input
        {...input}
        id={`${formId}-${key}`}
        value={details[key]}
        onChange={(event) => onChange({ ...details, [key]: event.target.value })}
        className="h-12 border-site-line bg-white text-[15px] text-site-ink focus-visible:border-g-blue"
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="site-card p-6 sm:p-8">
      <h2 className="site-title text-[28px] leading-tight">Your details</h2>
      <p className="mt-1.5 text-[15px] text-site-body">We use these for event registrations and on your certificates.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">{ABOUT.map(field)}</div>

      <h2 className="site-title mt-10 text-[28px] leading-tight">Your links</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-3">{LINKS.map(field)}</div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button type="submit" variant="blue" size="square" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
        <p role="status" className={cn("text-[15px] font-medium", message?.type === "error" ? "text-play-red" : "text-play-green")}>
          {message?.text}
        </p>
      </div>
    </form>
  );
}
