"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  X,
  GripVertical,
  Save,
  ArrowUpDown,
  Check,
  RotateCcw,
  Search,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { doc, writeBatch, addDoc, collection, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ExecomMember } from "@/lib/data/TeamData";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { Button } from "@/components/base/buttons/button";

import { InputBase } from "@/components/base/input/input";
interface ReorderExecomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  members: ExecomMember[];
  adminName?: string;
  cohortTitle?: string;
}

export default function ReorderExecomModal({
  isOpen,
  onClose,
  onSaved,
  members,
  adminName = "Admin",
  cohortTitle,
}: ReorderExecomModalProps) {
  useBodyScrollLock(isOpen);
  const [ordered, setOrdered] = useState<ExecomMember[]>([]);
  const [initialList, setInitialList] = useState<ExecomMember[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const dragIndexRef = useRef<number | null>(null);
  const prevIsOpen = useRef(false);

  useEffect(() => {
    if (isOpen && !prevIsOpen.current) {
      const cloned = [...members];
      setOrdered(cloned);
      setInitialList(cloned);
      setSaved(false);
      setSearchQuery("");
      setDragOverIdx(null);
    }
    prevIsOpen.current = isOpen;
  }, [isOpen, members]);

  // Handle Drag Start
  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      dragIndexRef.current = index;
      e.dataTransfer.effectAllowed = "move";
      try {
        e.dataTransfer.setData("text/plain", `${index}`);
      } catch (_) {}
    },
    []
  );

  // Handle Drag Over
  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setDragOverIdx(index);
    },
    []
  );

  // Handle Drop
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
      e.preventDefault();
      let from = dragIndexRef.current;
      if (from === null) {
        try {
          const dataStr = e.dataTransfer.getData("text/plain");
          if (dataStr) from = parseInt(dataStr, 10);
        } catch (_) {}
      }
      setDragOverIdx(null);
      if (from === null || isNaN(from) || from === dropIndex) return;

      setOrdered((prev) => {
        const next = [...prev];
        const [moved] = next.splice(from, 1);
        next.splice(dropIndex, 0, moved);
        return next;
      });

      dragIndexRef.current = null;
    },
    []
  );

  const handleDragEnd = useCallback(() => {
    dragIndexRef.current = null;
    setDragOverIdx(null);
  }, []);

  // Move Up
  const moveUp = (index: number) => {
    if (index === 0) return;
    setOrdered((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  // Move Down
  const moveDown = (index: number) => {
    setOrdered((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  // Move to Top
  const moveToTop = (index: number) => {
    if (index === 0) return;
    setOrdered((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.unshift(moved);
      return next;
    });
  };

  // Reset to original order
  const handleReset = () => {
    setOrdered([...initialList]);
  };

  // Save changes to Firestore
  const handleSave = async () => {
    setSaving(true);
    try {
      const batch = writeBatch(db);

      ordered.forEach((member, idx) => {
        const docId = member.id || member.username || member.name.toLowerCase().replace(/\s+/g, "-");
        if (docId) {
          const ref = doc(db, "coreProfiles", docId);
          batch.set(
            ref,
            {
              name: member.name,
              role: member.role,
              track: member.track || "Technology",
              team: member.team || null,
              email: member.email || null,
              dept: member.dept || "CSE",
              year: member.year || "2026",
              username: member.username || docId,
              image: member.image || null,
              linkedin: member.linkedin || null,
              github: member.github || null,
              sortOrder: idx,
              updatedAt: Timestamp.now(),
            },
            { merge: true }
          );
        }
      });

      await batch.commit();

      try {
        await addDoc(collection(db, "auditLogs"), {
          action: "EXECOM_REORDER",
          performedBy: adminName,
          target: "Execom Roster",
          details: `Reordered ${ordered.length} Execom members (${cohortTitle || "all cohorts"})`,
          timestamp: Timestamp.now(),
        });
      } catch (_) {}

      setSaved(true);
      onSaved();

      setTimeout(() => {
        onClose();
        setSaved(false);
      }, 1000);
    } catch (err) {
      console.error("Error saving order:", err);
      alert("Failed to save Execom order. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const filteredOrdered = searchQuery.trim()
    ? ordered.filter(
        (m) =>
          m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (m.track && m.track.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : ordered;

  const isOrderChanged = JSON.stringify(ordered.map((m) => m.name)) !== JSON.stringify(initialList.map((m) => m.name));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            data-lenis-prevent
            className="relative z-10 w-full max-w-xl bg-background-primary-default rounded-[32px] border border-separator-border shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
            initial={{ scale: 0.95, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-separator-border bg-background-secondary-default/40 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#2ba0ff]/10 text-[#2ba0ff] flex items-center justify-center">
                  <ArrowUpDown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary">
                    Rearrange Execom Members {cohortTitle ? `· ${cohortTitle}` : ""}
                  </h3>
                  <p className="text-[11px] text-text-tertiary">
                    Drag items or use arrow controls to reorder. Live updates on public directory.
                  </p>
                </div>
              </div>
              <button type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-background-primary-default flex items-center justify-center transition text-text-tertiary hover:text-text-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-toolbar: Quick search and reset */}
            <div className="px-6 py-3 border-b border-separator-border flex items-center justify-between gap-3 shrink-0">
              <div className="relative flex-1">
                <InputBase leadingIcon={Search} type="text" placeholder="Filter by name, role or track..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>

              {isOrderChanged && (
                <Button type="button" variant="ghost" size="small" leadingIcon={RotateCcw} onClick={handleReset} title="Reset to original order">
Reset
</Button>
              )}
            </div>

            {/* Scrollable list of members */}
            <div
              data-scroll-allow
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-6 py-3 space-y-2 overscroll-contain"
            >
              {filteredOrdered.map((member) => {
                const actualIndex = ordered.findIndex((m) => (m.id && m.id === member.id) || m.name === member.name);
                const isDragOver = dragOverIdx === actualIndex;

                return (
                  <div
                    key={member.id || member.username || member.name}
                    draggable
                    onDragStart={(e) => handleDragStart(e, actualIndex)}
                    onDragOver={(e) => handleDragOver(e, actualIndex)}
                    onDrop={(e) => handleDrop(e, actualIndex)}
                    onDragEnd={handleDragEnd}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[20px] bg-[#f5f1e4]/70 border transition-all select-none ${
                      isDragOver
                        ? "border-[#2ba0ff] bg-[#2ba0ff]/5 scale-[1.01] shadow-sm"
                        : "border-separator-border hover:border-[#2ba0ff]/40 hover:bg-background-primary-hover"
                    } cursor-grab active:cursor-grabbing group`}
                  >
                    {/* Drag Handle */}
                    <div className="text-[#c5c3be] group-hover:text-text-tertiary transition shrink-0">
                      <GripVertical className="w-4 h-4" />
                    </div>

                    {/* Order Index Pill */}
                    <div className="w-6 h-6 rounded-full bg-background-primary-default border border-separator-border text-[10px] font-bold font-mono text-text-primary flex items-center justify-center shrink-0 shadow-2xs">
                      {actualIndex + 1}
                    </div>

                    {/* Member Avatar */}
                    <CreativeProfileAvatar
                      src={member.image}
                      name={member.name}
                      variant={actualIndex}
                      size="sm"
                      className="w-8 h-8 rounded-full border border-separator-border shrink-0"
                    />

                    {/* Member Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-text-primary truncate">
                          {member.name}
                        </p>
                        {member.year && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-background-primary-default border border-separator-border text-text-tertiary">
                            {member.year}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-text-tertiary truncate">
                        <span className="font-semibold text-text-primary">{member.role}</span>
                        {member.track ? ` · ${member.track}` : ""}
                      </p>
                    </div>

                    {/* Control Buttons */}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button type="button" variant="secondary" size="xs" className="hidden" onClick={() => moveToTop(actualIndex)} disabled={actualIndex === 0} title="Move to top">
Top
</Button>

                      <button type="button"
                        onClick={() => moveUp(actualIndex)}
                        disabled={actualIndex === 0}
                        className="w-6 h-6 rounded-md flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-background-primary-default transition disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
                        title="Move up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>

                      <button type="button"
                        onClick={() => moveDown(actualIndex)}
                        disabled={actualIndex === ordered.length - 1}
                        className="w-6 h-6 rounded-md flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-background-primary-default transition disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
                        title="Move down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-separator-border bg-background-secondary-default/40 flex items-center justify-between shrink-0">
              <p className="text-[11px] text-text-tertiary font-mono">
                {ordered.length} members ordered
              </p>

              <div className="flex items-center gap-2.5">
                <Button type="button" variant="secondary" size="small" onClick={onClose}>
Cancel
</Button>

                <button type="button"
                  onClick={handleSave}
                  disabled={saving || saved}
                  className={`inline-flex items-center gap-1.5 px-6 py-2 rounded-full text-xs font-bold shadow-md transition active:scale-95 cursor-pointer ${
                    saved
                      ? "bg-[#34A853] text-white"
                      : "bg-text-primary hover:bg-[#141414] text-background-primary-default disabled:opacity-60"
                  }`}
                >
                  {saved ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Order Saved!</span>
                    </>
                  ) : saving ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Saving Order...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Order</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
