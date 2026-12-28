"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Edit2,
  Trash2,
  ArrowUpRight,
  LayoutGrid,
  List,
  UploadCloud,
  Settings,
  ArrowUpDown,
  Users,
  CalendarPlus,
  X,
} from "lucide-react";
import { doc, deleteDoc, writeBatch, collection, Timestamp, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Portrait from "@/components/site/Portrait";
import { Badge, Button as UiButton } from "@/components/ui";
import { cn } from "@/lib/utils";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { FaLinkedin, FaGithub } from "react-icons/fa";
import { GDG_EXECOM_2026, ExecomMember } from "@/lib/data/TeamData";
import AddExecomMemberModal from "../modals/AddExecomMemberModal";
import UploadPreviousExecomModal from "../modals/UploadPreviousExecomModal";
import ReorderExecomModal from "../modals/ReorderExecomModal";
import { Button } from "@/components/base/buttons/button";
import { IconButton } from "@/components/base/buttons/icon-button";
import { InputBase } from "@/components/base/input/input";
import { Chip } from "@/components/base/badges/chip";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { toast } from "sonner";
import {
  COHORT_STATUSES,
  STATUS_LABEL,
  cohortRange,
  isCohortStatus,
  publicCohortLabel,
  resolveCohortStatus,
  saveCohortStatus,
  subscribeCohortStatuses,
  type CohortStatus,
  type CohortStatusMap,
} from "@/lib/execom-cohorts";

interface ExecomManagementTabProps {
  members: ExecomMember[];
  onRefresh: () => void;
  adminName?: string;
  isSuperAdmin?: boolean;
  onOpenDriveSettings?: () => void;
}

const CARD_TINTS = ["bg-tag-blue", "bg-tag-red", "bg-tag-yellow", "bg-tag-green"] as const;

function getExecomMemberKey(member: ExecomMember): string {
  return member.id || member.username || member.name;
}

function getSafeExternalHref(url?: string | null): string | undefined {
  if (!url || typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Ignore malformed or unsupported protocol URLs
  }
  return undefined;
}

export default function ExecomManagementTab({
  members,
  onRefresh,
  adminName = "Admin",
  isSuperAdmin = true,
  onOpenDriveSettings,
}: ExecomManagementTabProps) {
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploadPastOpen, setIsUploadPastOpen] = useState(false);
  const [isReorderOpen, setIsReorderOpen] = useState(false);
  const [selectedCohort, setSelectedCohort] = useState<string>("all");
  const [editingMember, setEditingMember] = useState<ExecomMember | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [customCohorts, setCustomCohorts] = useState<string[]>([]);
  const [isNewYearModalOpen, setIsNewYearModalOpen] = useState(false);
  const [newYearInput, setNewYearInput] = useState("");

  // Compute available cohorts dynamically from Firestore members and custom additions
  const availableCohorts = React.useMemo(() => {
    const set = new Set<string>(["2027", "2026", "2025", "2024", ...customCohorts]);
    members.forEach((m) => {
      if (m.year) set.add(m.year);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [members, customCohorts]);

  const [cohortStatuses, setCohortStatuses] = useState<CohortStatusMap>({});
  const [savingStatus, setSavingStatus] = useState(false);

  React.useEffect(() => subscribeCohortStatuses(setCohortStatuses), []);

  const handleStatusChange = async (year: string, status: CohortStatus) => {
    if (resolveCohortStatus(year, cohortStatuses) === status) return;
    setSavingStatus(true);
    try {
      const next = await saveCohortStatus(year, status, availableCohorts, cohortStatuses, adminName);
      setCohortStatuses(next);
      toast.success(`${cohortRange(year)} is now ${STATUS_LABEL[status].toLowerCase()} on the public site`);
    } catch (err) {
      console.error("Error saving cohort status:", err);
      toast.error("Could not update the cohort status. Check your permissions and try again.");
    } finally {
      setSavingStatus(false);
    }
  };

  const handleAddNewYear = (yearToAdd: string) => {
    const trimmed = yearToAdd.trim();
    if (!trimmed) return;
    setCustomCohorts((prev) => Array.from(new Set([trimmed, ...prev])));
    setSelectedCohort(trimmed);
    setIsNewYearModalOpen(false);
    setNewYearInput("");
  };

  // Filter members by cohort
  const displayedMembers = React.useMemo(() => {
    if (selectedCohort === "all") return members;
    return members.filter((m) => (m.year || "2026") === selectedCohort);
  }, [members, selectedCohort]);

  // Handle Deleting Member
  const handleDelete = async (member: ExecomMember) => {
    if (!confirm(`Are you sure you want to remove ${member.name} from the Execom roster?`)) return;
    setDeletingId(getExecomMemberKey(member));

    try {
      if (member.id) {
        await deleteDoc(doc(db, "coreProfiles", member.id));
      }
      try {
        await addDoc(collection(db, "auditLogs"), {
          action: "EXECOM_DELETE",
          performedBy: adminName,
          target: member.name,
          details: `Removed ${member.name} (${member.role}) from Execom`,
          timestamp: Timestamp.now(),
        });
      } catch (e) {}

      onRefresh();
    } catch (err) {
      console.error("Error deleting member:", err);
      alert("Failed to delete member.");
    } finally {
      setDeletingId(null);
    }
  };

  // Seed Default Execom Members into Firestore
  const handleSeed = async () => {
    if (!confirm(`Seed all ${GDG_EXECOM_2026.length} official GDG 2025-26 Execom members with creative illustrations, emails, and profiles into Firestore?`)) return;
    setSeeding(true);

    try {
      const batch = writeBatch(db);
      GDG_EXECOM_2026.forEach((m) => {
        const docRef = doc(db, "coreProfiles", m.username || m.name.toLowerCase().replace(/\s+/g, "-"));
        batch.set(docRef, {
          name: m.name,
          role: m.role,
          track: m.track,
          team: m.team || null,
          email: m.email || null,
          dept: m.dept || "CSE",
          year: m.year || null,
          username: m.username || m.name.toLowerCase().replace(/\s+/g, "-"),
          linkedin: m.linkedin || null,
          github: m.github || null,
          createdAt: Timestamp.now(),
        }, { merge: true });
      });

      await batch.commit();
      onRefresh();
      alert(`Successfully seeded ${GDG_EXECOM_2026.length} Execom members into Firestore!`);
    } catch (err) {
      console.error("Error seeding Execom:", err);
      alert("Failed to seed Execom members.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* TOOLBAR */}
      <div className="rounded-[28px] bg-background-primary-default border border-separator-border/90 shadow-2xs p-5 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-title-3-semibold text-text-primary">Chapter leadership</h3>
              <Chip color="blue" variant="caption">{members.length} members</Chip>
            </div>
            <p className="mt-1 text-caption-1-regular text-text-secondary">
              Changes sync directly with the public <span className="font-mono text-text-primary">/about#execom</span> directory.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-separator-border pt-4">
          {/* PRIMARY: Add Execom Member Button */}
          <Button type="button" variant="primary" size="small" leadingIcon={Plus} onClick={() => {
              setEditingMember(selectedCohort !== "all" ? ({ year: selectedCohort } as any) : ({ year: "2026" } as any));
              setIsModalOpen(true);
            }}>
Add Execom Member
</Button>

          {/* Add Execom for New Year Button */}
          <Button type="button" variant="primary" size="small" leadingIcon={CalendarPlus} onClick={() => {
              setNewYearInput("");
              setIsNewYearModalOpen(true);
            }} title="Create an Execom roster for a new academic year">
New year roster
</Button>

          <span aria-hidden className="mx-1 hidden h-6 w-px bg-separator-border sm:block" />

          {/* Grid / Table view toggle */}
          <div className="flex items-center p-1 rounded-xl bg-background-secondary-default border border-separator-border/80">
            <button type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid View"
              aria-pressed={viewMode === "grid"}
              className={`p-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === "grid"
                  ? "bg-background-primary-default text-text-primary shadow-2xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table View"
              aria-pressed={viewMode === "table"}
              className={`p-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                viewMode === "table"
                  ? "bg-background-primary-default text-text-primary shadow-2xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Rearrange Order Button (Super Admin) */}
          {isSuperAdmin && (
            <Button type="button" variant="secondary" size="small" leadingIcon={ArrowUpDown} onClick={() => setIsReorderOpen(true)} title="Rearrange Execom member display order">
Rearrange Order
</Button>
          )}

          {/* Upload Past Execom Button (Super Admin) */}
          {isSuperAdmin && (
            <Button type="button" variant="secondary" size="small" leadingIcon={UploadCloud} onClick={() => setIsUploadPastOpen(true)} title="Upload previous year's Execom roster (CSV, spreadsheet text, or manual)">
Upload Past
</Button>
          )}

          {/* Seed 2026 Roster button (Super Admin) */}
          {isSuperAdmin && (
            <Button type="button" variant="secondary" size="small" leadingIcon={UploadCloud} onClick={handleSeed} disabled={seeding} title="Seed default leads from TeamData">
{seeding ? "Seeding..." : "Seed 2026"}
</Button>
          )}

          {isSuperAdmin && onOpenDriveSettings && (
            <Button type="button" variant="secondary" size="small" leadingIcon={Settings} onClick={onOpenDriveSettings} title="Configure Application Form & Questions">
Drive Settings
</Button>
          )}
        </div>
      </div>

      {/* COHORT / YEAR FILTER PILLS */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
        <div className="flex items-center gap-2 shrink-0">
          <button type="button"
            onClick={() => setSelectedCohort("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
              selectedCohort === "all"
                ? "bg-text-primary text-background-primary-default shadow-2xs"
                : "bg-background-primary-default text-text-secondary hover:text-text-primary border border-separator-border"
            }`}
          >
            All Rosters ({members.length})
          </button>
          {availableCohorts.map((year) => {
            const count = members.filter((m) => (m.year || "2026") === year).length;
            const label = `${cohortRange(year)} · ${STATUS_LABEL[resolveCohortStatus(year, cohortStatuses)]}`;
            return (
              <button type="button"
                key={year}
                onClick={() => setSelectedCohort(year)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                  selectedCohort === year
                    ? "bg-text-primary text-background-primary-default shadow-2xs"
                    : "bg-background-primary-default text-text-secondary hover:text-text-primary border border-separator-border"
                }`}
              >
                {label} ({count})
              </button>
            );
          })}

          {/* Add Cohort Pill Button */}
          <Button type="button" variant="secondary" size="small" leadingIcon={Plus} className="shrink-0" onClick={() => {
              setNewYearInput("");
              setIsNewYearModalOpen(true);
            }}>
New Year Cohort
</Button>
        </div>

        {/* Quick Add Button in Filter Bar */}
        <Button type="button" variant="secondary" size="small" leadingIcon={Plus} className="shrink-0" onClick={() => {
            setEditingMember(selectedCohort !== "all" ? ({ year: selectedCohort } as any) : ({ year: "2026" } as any));
            setIsModalOpen(true);
          }}>
Add to {selectedCohort !== "all" ? cohortRange(selectedCohort) : "2025-26"}
</Button>
      </div>

      {/* PUBLIC-SITE STATUS FOR THE SELECTED COHORT */}
      {selectedCohort !== "all" && isSuperAdmin && (
        <div className="flex flex-col gap-3 rounded-[28px] border border-separator-border/90 bg-background-primary-default p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-body-semibold text-text-primary">
              {cohortRange(selectedCohort)} on the public site
            </p>
            <p className="text-caption-1-regular text-text-secondary">
              Shown on /about as &ldquo;{publicCohortLabel(selectedCohort, resolveCohortStatus(selectedCohort, cohortStatuses))}&rdquo;
              {resolveCohortStatus(selectedCohort, cohortStatuses) === "upcoming" ? " — hidden from visitors until it becomes current." : "."}
              {" "}Setting a cohort to Current moves the existing current cohort to Previous.
            </p>
          </div>
          <SegmentedControl
            aria-label="Cohort status on the public site"
            selectedKeys={[resolveCohortStatus(selectedCohort, cohortStatuses)]}
            isDisabled={savingStatus}
            onSelectionChange={(keys) => {
              const next = Array.from(keys)[0];
              if (isCohortStatus(next)) void handleStatusChange(selectedCohort, next);
            }}
          >
            {COHORT_STATUSES.map((s) => (
              <SegmentedControlItem key={s} id={s}>
                {STATUS_LABEL[s]}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
      )}

      {displayedMembers.length === 0 ? (
        <div className="p-12 rounded-[28px] bg-background-primary-default border border-separator-border text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-text-primary">No members found for this roster</h4>
            <p className="text-xs text-text-secondary max-w-sm mx-auto mt-1">
              No executive committee members exist for {selectedCohort !== "all" ? `cohort ${selectedCohort}` : "the selected filter"}. Upload past archives or add members to populate this roster.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button type="button" variant="primary" size="small" leadingIcon={Plus} onClick={() => {
                setEditingMember(selectedCohort !== "all" ? ({ year: selectedCohort } as any) : ({ year: "2026" } as any));
                setIsModalOpen(true);
              }}>
Add Execom Member
</Button>
            <Button type="button" variant="secondary" size="small" leadingIcon={UploadCloud} onClick={() => setIsUploadPastOpen(true)}>
Upload Past Execom
</Button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedMembers.map((member, idx) => {
            const memberKey = getExecomMemberKey(member);
            const reactKey = member.id || member.username ? memberKey : `${memberKey}-${idx}`;
            const safeUsername = member.username?.trim();
            const profileSlug =
              safeUsername ||
              member.name.toLowerCase().trim().replace(/\s+/g, "-") ||
              "member";
            const profileUrl = `/team/${encodeURIComponent(profileSlug)}`;
            const linkedinUrl = member.linkedin?.trim()
              ? getSafeExternalHref(member.linkedin)
              : safeUsername
                ? getSafeExternalHref(`https://www.linkedin.com/in/${encodeURIComponent(safeUsername)}`)
                : undefined;
            const githubUrl = member.github?.trim()
              ? getSafeExternalHref(member.github)
              : safeUsername
                ? getSafeExternalHref(`https://github.com/${encodeURIComponent(safeUsername)}`)
                : undefined;

            return (
              <div
                key={reactKey}
                className="site-card flex h-full flex-col p-2.5 sm:p-3"
              >
                <div className={cn("relative aspect-[4/5] overflow-hidden rounded-site-media", CARD_TINTS[idx % CARD_TINTS.length])}>
                  <Portrait
                    name={member.name}
                    src={member.image}
                    initialsClassName="text-[48px]"
                  />
                  {member.dept && (
                    <Badge
                      variant="tag-outline"
                      className="pointer-events-none absolute left-2.5 top-2.5 whitespace-nowrap px-2.5 py-0.5 font-mono text-[10px] font-semibold shadow-xs"
                    >
                      {member.dept}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between px-1.5 pb-1.5 pt-3.5">
                  <div className="min-w-0">
                    <h3 className="site-title truncate text-[19px] leading-[1.15]">{member.name}</h3>
                    <p className="mt-1 line-clamp-1 text-[13px] leading-5 text-site-body">{member.role}</p>
                    {member.track && (
                      <p className="mt-0.5 line-clamp-1 text-[12px] leading-4 text-site-muted">{member.track}</p>
                    )}
                  </div>

                  <div className="mt-3 space-y-2.5 border-t border-site-line pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={profileUrl}
                        className="group/profile inline-flex items-center gap-1 rounded-sm text-xs font-medium text-site-ink transition-colors hover:text-g-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <span>View Profile</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 ease-site-out group-hover/profile:translate-x-0.5 group-hover/profile:-translate-y-0.5"
                          aria-hidden
                        />
                      </Link>
                      <div className="flex items-center gap-1.5">
                        {linkedinUrl && (
                          <a
                            href={linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`${member.name} on LinkedIn`}
                            aria-label={`${member.name} on LinkedIn`}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-site-line bg-white text-site-body transition-colors hover:border-site-ink hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <FaLinkedin className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        )}
                        {githubUrl && (
                          <a
                            href={githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`${member.name} on GitHub`}
                            aria-label={`${member.name} on GitHub`}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-site-line bg-white text-site-body transition-colors hover:border-site-ink hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <FaGithub className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        )}
                      </div>
                    </div>

                    {isSuperAdmin && (
                      <div className="flex items-center gap-2 pb-1">
                        <UiButton
                          type="button"
                          variant="frame"
                          size="sm"
                          onClick={() => {
                            setEditingMember(member);
                            setIsModalOpen(true);
                          }}
                          className="flex-1 [&_svg]:size-3.5"
                          title="Edit Member"
                          aria-label={`Edit ${member.name}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden />
                          <span>Edit</span>
                        </UiButton>
                        <UiButton
                          type="button"
                          variant="red"
                          size="sm"
                          onClick={() => handleDelete(member)}
                          disabled={deletingId === memberKey}
                          className="flex-1 [&_svg]:size-3.5"
                          title="Delete Member"
                          aria-label={`Delete ${member.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          <span>{deletingId === memberKey ? "Deleting..." : "Delete"}</span>
                        </UiButton>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* CONTENT: TABLE VIEW */
        <div className="rounded-[32px] bg-background-primary-default border border-separator-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-background-secondary-default border-b border-separator-border font-mono text-text-tertiary uppercase">
                <tr>
                  <th className="px-6 py-3.5">Member</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Track / Specialty</th>
                  <th className="px-6 py-3.5">Dept</th>
                  <th className="px-6 py-3.5">Year</th>
                  <th className="px-6 py-3.5 text-right">{isSuperAdmin ? "Actions" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-separator-border">
                {displayedMembers.map((member, idx) => {
                  const memberKey = getExecomMemberKey(member);
                  const reactKey = member.id || member.username ? memberKey : `${memberKey}-${idx}`;
                  const tableLinkedinUrl = getSafeExternalHref(member.linkedin);
                  const tableGithubUrl = getSafeExternalHref(member.github);

                  return (
                    <tr key={reactKey} className="hover:bg-background-primary-hover/50 transition">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <CreativeProfileAvatar
                          src={member.image}
                          name={member.name}
                          variant={idx}
                          size="sm"
                          className="w-8 h-8 rounded-full border border-separator-border"
                        />
                        <div>
                          <p className="font-bold text-text-primary">{member.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-text-tertiary font-mono">
                              @{member.username || "gdg-lead"}
                            </span>
                            {tableLinkedinUrl && (
                              <a
                                href={tableLinkedinUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-text-tertiary hover:text-[#0077b5] transition"
                                title="LinkedIn"
                              >
                                <FaLinkedin className="w-3 h-3" />
                              </a>
                            )}
                            {tableGithubUrl && (
                              <a
                                href={tableGithubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-text-tertiary hover:text-text-primary transition"
                                title="GitHub"
                              >
                                <FaGithub className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-text-primary">{member.role}</td>
                      <td className="px-6 py-4 text-text-tertiary">{member.track}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-background-secondary-default border border-separator-border font-mono text-[10px] font-bold">
                          {member.dept || "CSE"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-background-secondary-default border border-separator-border font-mono text-[10px] font-bold">
                          {member.year || "2026"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {isSuperAdmin ? (
                          <>
                            <IconButton type="button" icon={Edit2} size="medium" aria-label="Edit" onClick={() => {
                                setEditingMember(member);
                                setIsModalOpen(true);
                              }} title="Edit" />
                            <IconButton type="button" icon={Trash2} size="medium" aria-label="Delete" disabled={deletingId === memberKey} onClick={() => handleDelete(member)} title="Delete" />
                          </>
                        ) : (
                          <span className="text-[10px] font-mono text-[#34A853] bg-[#8ed462]/20 px-2.5 py-1 rounded-full font-semibold">
                            Active Lead
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      <AddExecomMemberModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaved={onRefresh}
        initialData={editingMember}
        adminName={adminName}
      />

      {/* UPLOAD PAST EXECOM MODAL */}
      <UploadPreviousExecomModal
        isOpen={isUploadPastOpen}
        onClose={() => setIsUploadPastOpen(false)}
        onSaved={onRefresh}
        adminName={adminName}
      />

      {/* REARRANGE / REORDER EXECOM MODAL */}
      <ReorderExecomModal
        isOpen={isReorderOpen}
        onClose={() => setIsReorderOpen(false)}
        onSaved={onRefresh}
        members={displayedMembers}
        adminName={adminName}
        cohortTitle={
          selectedCohort === "all"
            ? "All Rosters"
            : selectedCohort === "2026"
            ? "2025-26 Active"
            : `${selectedCohort} Cohort`
        }
      />

      {/* MODAL: ADD EXECOM FOR NEW YEAR */}
      {isNewYearModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-background-primary-default border border-separator-border p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-separator-border pb-3">
              <div className="flex items-center gap-2">
                <div className="size-8 rounded-lg bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400 flex items-center justify-center">
                  <CalendarPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-text-primary">
                    Add Execom for New Year
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Initiate or configure a new organizing committee cohort
                  </p>
                </div>
              </div>
              <IconButton type="button" icon={X} size="medium" aria-label="Close" onClick={() => setIsNewYearModalOpen(false)} />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">
                  Academic Term / Cohort Year
                </label>
                <InputBase type="text" placeholder="e.g. 2027 (or 2026-27)" value={newYearInput} onChange={(e) => setNewYearInput(e.target.value)} autoFocus fieldClassName="w-full" />
              </div>

              {/* Quick Preset Buttons */}
              <div>
                <p className="text-[11px] font-medium text-text-tertiary mb-1.5">Quick selections:</p>
                <div className="flex flex-wrap gap-1.5">
                  {["2027", "2026-27", "2028", "2027-28"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewYearInput(preset)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${
                        newYearInput === preset
                          ? "bg-purple-600 text-white font-bold"
                          : "bg-background-secondary-default text-text-secondary hover:bg-background-tertiary-hover"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-separator-border flex items-center justify-end gap-2">
              <Button type="button" variant="ghost" size="small" onClick={() => setIsNewYearModalOpen(false)}>
Cancel
</Button>
              <Button type="button" variant="ghost" size="small" leadingIcon={Plus} disabled={!newYearInput.trim()} onClick={() => {
                  const yr = newYearInput.trim();
                  handleAddNewYear(yr);
                  setEditingMember({ year: yr } as any);
                  setIsModalOpen(true);
                }}>
Create & Add Member
</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
