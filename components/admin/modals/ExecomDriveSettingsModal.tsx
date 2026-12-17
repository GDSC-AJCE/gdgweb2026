"use client";

import React, { useState, useEffect } from "react";
import { X, Save, AlertCircle } from "lucide-react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import CustomFormBuilder, { FormField } from "@/components/CustomFormBuilder";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { Button } from "@/components/base/buttons/button";
import { IconButton } from "@/components/base/buttons/icon-button";

interface ExecomDriveSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminName: string;
}

export default function ExecomDriveSettingsModal({ isOpen, onClose, adminName }: ExecomDriveSettingsModalProps) {
  useBodyScrollLock(isOpen);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    isOpen: false,
    title: "GDG Execom Recruitment",
    description: "Join the core team and help us build the community.",
    deadline: "",
  });

  const [formFields, setFormFields] = useState<FormField[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchSettings();
    }
  }, [isOpen]);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const docRef = doc(db, "settings", "execomRecruitment");
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        setFormData({
          isOpen: data.isOpen ?? false,
          title: data.title || "",
          description: data.description || "",
          deadline: data.deadline || "",
        });
        setFormFields(data.fields || []);
      } else {
        setFormFields([
          { id: "track", type: "select", label: "Which track are you applying for?", required: true, options: ["AI & ML", "Cloud & DevOps", "Web & Mobile", "Design & Media"] },
          { id: "motivation", type: "textarea", label: "Why do you want to join?", required: true },
          { id: "portfolio", type: "text", label: "Portfolio / GitHub / LinkedIn URL", required: false },
        ]);
      }
    } catch (err: any) {
      console.error("Error fetching drive settings:", err);
      setError(err.message || "Failed to load settings.");
    } finally {
      setLoading(false);
    }
  };

function cleanFirestoreData(data: any): any {
  if (data === undefined) return null;
  if (data === null) return null;
  if (Array.isArray(data)) {
    return data.map(cleanFirestoreData);
  }
  if (typeof data === "object" && !(data instanceof Date)) {
    const cleaned: Record<string, any> = {};
    for (const [key, val] of Object.entries(data)) {
      if (val !== undefined) {
        cleaned[key] = cleanFirestoreData(val);
      }
    }
    return cleaned;
  }
  return data;
}

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      // Ensure all fields have required shape with no undefined values
      const sanitizedFields = formFields.map((f, index) => ({
        id: f.id || `field_${index}_${Date.now()}`,
        type: f.type || "text",
        label: (f.label || "").trim() || `Question ${index + 1}`,
        required: Boolean(f.required),
        placeholder: f.placeholder || "",
        options: Array.isArray(f.options) ? f.options.filter(Boolean) : [],
      }));

      const payload = cleanFirestoreData({
        ...formData,
        fields: sanitizedFields,
        updatedAt: new Date().toISOString(),
        updatedBy: adminName,
      });

      const docRef = doc(db, "settings", "execomRecruitment");
      await setDoc(docRef, payload, { merge: true });
      onClose();
    } catch (err: any) {
      console.error("Error saving drive settings:", err);
      setError(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/50 backdrop-blur-sm">
        <motion.div
          data-lenis-prevent
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-background-primary-default rounded-[32px] shadow-2xl w-full max-w-4xl overflow-hidden border border-separator-border max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-separator-border shrink-0">
            <div>
              <h2 className="text-xl font-bold text-text-primary">Core Team Application Settings</h2>
              <p className="text-xs text-text-secondary">Manage when student applications are open and customize questions on the form.</p>
            </div>
            <IconButton type="button" icon={X} size="medium" aria-label="Close" onClick={onClose} />
          </div>

          {/* Body */}
          <div
            data-scroll-allow
            data-lenis-prevent
            className="flex-1 p-6 space-y-6 overflow-y-auto overscroll-contain"
          >
            {loading ? (
              <div className="text-center text-sm text-text-secondary py-8">Loading settings...</div>
            ) : (
              <>
                {error && (
                  <div className="p-3 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-2xl flex items-center gap-2 text-[#EF4444]">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-xs font-medium">{error}</span>
                  </div>
                )}

                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Left Column: Basic Settings */}
                  <div className="space-y-4 w-full lg:w-1/3 shrink-0">
                    <div className="flex items-center justify-between p-4 bg-background-primary-default rounded-2xl border border-separator-border shadow-xs">
                      <div>
                        <h4 className="text-sm font-bold text-text-primary">Accept Applications</h4>
                        <p className="text-[11px] text-text-secondary">Turn on to show the "Join Execom" button on the website.</p>
                      </div>
                      <Switch
                        checked={formData.isOpen}
                        onCheckedChange={(checked) => setFormData({ ...formData, isOpen: checked })}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="drive-title" className="text-xs font-semibold text-text-primary">Recruitment Title</Label>
                      <Input
                        id="drive-title"
                        type="text"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full bg-background-primary-default rounded-xl border-separator-border text-sm text-text-primary"
                        placeholder="e.g. Core Team Recruitment 2026"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="drive-desc" className="text-xs font-semibold text-text-primary">Short Description / Instructions</Label>
                      <Textarea
                        id="drive-desc"
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full bg-background-primary-default rounded-xl border-separator-border text-sm text-text-primary"
                        placeholder="Instructions or roles available for student applicants..."
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="drive-deadline" className="text-xs font-semibold text-text-primary">Application Deadline</Label>
                      <DateTimePicker
                        id="drive-deadline"
                        showTime={false}
                        value={formData.deadline}
                        onChange={(val) => setFormData({ ...formData, deadline: val })}
                        placeholder="Pick closing date..."
                      />
                    </div>
                  </div>

                  {/* Right Column: Custom Form Builder */}
                  <div className="flex-1 w-full border-t lg:border-t-0 lg:border-l border-separator-border pt-6 lg:pt-0 lg:pl-6">
                    <h3 className="text-sm font-bold text-text-primary mb-2">Custom Application Questions</h3>
                    <div className="p-3 bg-background-secondary-default border border-separator-border/80 rounded-xl text-xs text-text-secondary mb-4 leading-relaxed">
                      <p className="mb-1">Add any extra questions you want applicants to answer (e.g. portfolio links, domain experience, motivation).</p>
                      <p className="text-[11px] text-text-secondary"><strong>Note:</strong> We automatically collect the applicant&apos;s Name, Email, Phone, Department, and Semester from their profile.</p>
                    </div>
                    <CustomFormBuilder 
                      fields={formFields} 
                      onChange={setFormFields} 
                      hideParticipationFormat={true}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-separator-border flex justify-end gap-3 bg-background-secondary-default shrink-0">
            <Button type="button" variant="secondary" size="small" onClick={onClose}>
Cancel
</Button>
            <Button type="button" variant="primary" size="small" leadingIcon={Save} onClick={handleSave} disabled={loading || saving}>
{saving ? "Saving..." : "Save Settings"}
</Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
