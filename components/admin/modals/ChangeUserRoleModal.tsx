"use client";

import React, { useState } from "react";
import { X, ShieldAlert, Check } from "lucide-react";
import { doc, updateDoc, addDoc, collection, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/base/buttons/button";

interface ChangeUserRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onRoleUpdated: () => void;
  adminName?: string;
}

const ROLES: { id: string; label: string; description: string; color: string }[] = [
  { id: "member", label: "Community Member", description: "Standard member with RSVP and community profile access", color: "#80827f" },
  { id: "core", label: "Core Organizer", description: "Can view chapter dashboards, attendee lists, and candidate submissions", color: "#4285F4" },
  { id: "core-manage", label: "Core Manager", description: "Write permissions to create events, manage Execom, and record funds", color: "#34A853" },
  { id: "ex-core", label: "Ex-Core Alumni", description: "Former leadership alumnus with honorary community privileges", color: "#FBBC04" },
];

export default function ChangeUserRoleModal({
  isOpen,
  onClose,
  user,
  onRoleUpdated,
  adminName = "Admin",
}: ChangeUserRoleModalProps) {
  const [selectedRole, setSelectedRole] = useState(user?.role || "member");
  const [makeAdmin, setMakeAdmin] = useState(Boolean(user?.isAdmin || user?.is_admin));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !user) return null;

  const handleUpdate = async () => {
    setSaving(true);
    setError("");

    try {
      const userRef = doc(db, "users", user.id);
      await updateDoc(userRef, {
        role: selectedRole,
        isAdmin: makeAdmin,
        is_admin: makeAdmin,
        updatedAt: Timestamp.now(),
      });

      // Audit Log
      try {
        await addDoc(collection(db, "auditLogs"), {
          action: "ROLE_CHANGE",
          performedBy: adminName,
          target: user.displayName || user.name || user.email,
          targetId: user.id,
          details: `Role updated to ${selectedRole} (Admin: ${makeAdmin ? "Yes" : "No"})`,
          timestamp: Timestamp.now(),
        });
      } catch (e) {
        // non-blocking
      }

      onRoleUpdated();
      onClose();
    } catch (err: any) {
      console.error("Error updating user role:", err);
      setError(err.message || "Failed to update user role.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs select-none">
      <div className="relative w-full max-w-lg bg-background-primary-default border border-separator-border rounded-[36px] shadow-2xl p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-separator-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#4285F4]/15 text-[#4285F4] flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-text-primary">Change User Role</h3>
              <p className="text-xs text-text-tertiary truncate max-w-[260px]">
                {user.displayName || user.email}
              </p>
            </div>
          </div>
          <button type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-background-primary-hover flex items-center justify-center text-text-tertiary hover:text-text-primary transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-[20px] bg-[#ff705d]/10 border border-[#ff705d]/30 text-xs font-semibold text-[#ff705d]">
            {error}
          </div>
        )}

        {/* ROLE OPTIONS */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold text-text-primary">Select Chapter Role</label>
          {ROLES.map((r) => {
            const isSelected = selectedRole === r.id;
            return (
              <div
                key={r.id}
                onClick={() => setSelectedRole(r.id)}
                className={`p-3.5 rounded-[24px] border cursor-pointer transition-all flex items-start justify-between ${
                  isSelected
                    ? "bg-background-secondary-default border-[#2c2e2a] shadow-xs"
                    : "bg-background-primary-default border-separator-border hover:border-[#2c2e2a]/30"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }} />
                    <span className="text-xs font-bold text-text-primary">{r.label}</span>
                  </div>
                  <p className="text-[11px] text-text-tertiary">{r.description}</p>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-text-primary text-background-primary-default flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* SUPER ADMIN TOGGLE */}
        <div className="p-4 rounded-[24px] bg-background-secondary-default border border-separator-border flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-text-primary">Grant Super Admin Privileges</p>
            <p className="text-[11px] text-text-tertiary">Gives full write access across all chapter collections</p>
          </div>
          <input
            type="checkbox"
            checked={makeAdmin}
            onChange={(e) => setMakeAdmin(e.target.checked)}
            className="w-5 h-5 accent-[#2c2e2a] rounded cursor-pointer"
          />
        </div>

        {/* ACTIONS */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <Button type="button" variant="secondary" size="small" onClick={onClose}>
Cancel
</Button>
          <Button type="button" variant="primary" size="small" onClick={handleUpdate} disabled={saving}>
{saving ? "Updating..." : "Save Role"}
</Button>
        </div>
      </div>
    </div>
  );
}
