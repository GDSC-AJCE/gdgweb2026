"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  GDG_EXECOM_2026,
  GDG_ALUMNI_2025,
  GDG_ALUMNI_2024,
  type ExecomMember,
} from "@/lib/data/TeamData";

const DEFAULT_ORDER = 9999;
const EXCLUDED_EMAIL = "dsc@amaljyothi.ac.in";

function memberKey(m: ExecomMember): string {
  return (m.email || m.username || m.name).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function sameIdentity(a: ExecomMember, b: ExecomMember): boolean {
  return (
    a.name.toLowerCase() === b.name.toLowerCase() ||
    a.username?.toLowerCase() === b.username?.toLowerCase()
  );
}

function initialRoster(): ExecomMember[] {
  return [
    ...GDG_EXECOM_2026.map((m) => ({ ...m, year: m.year || "2026" })),
    ...GDG_ALUMNI_2025.map((m) => ({ ...m, year: "2025" })),
    ...GDG_ALUMNI_2024.map((m) => ({ ...m, year: "2024" })),
  ];
}

function toExecomMember(id: string, data: Record<string, unknown>): ExecomMember {
  const socials = (data.socialLinks as Array<{ platform?: string; url?: string }>) || [];
  const liSocial = socials.find((s) => s.platform?.toLowerCase() === "linkedin")?.url;
  const ghSocial = socials.find((s) => s.platform?.toLowerCase() === "github")?.url;
  const str = (v: unknown): string | undefined => (typeof v === "string" && v ? v : undefined);

  return {
    id,
    name: str(data.name) || str(data.displayName) || "GDG Member",
    role: str(data.role) || "Core Lead",
    team: str(data.team),
    track: str(data.track) || "Google Technologies",
    image: str(data.photoURL) || str(data.avatarUrl) || str(data.image) || null,
    username: str(data.username) || id,
    dept: str(data.dept) || "CSE",
    year: str(data.year) || "2026",
    email: str(data.email),
    linkedin: str(data.linkedin) || liSocial || undefined,
    github: str(data.github) || ghSocial || undefined,
    sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : undefined,
  };
}

/**
 * Loads `coreProfiles`, dedupes by email/username/name, merges with the curated
 * TeamData roster (current Execom + alumni), and sorts by `sortOrder` then name.
 * Starts with the curated roster so the page renders immediately.
 */
export function useTeamRoster(): ExecomMember[] {
  const [coreMembers, setCoreMembers] = useState<ExecomMember[]>(initialRoster);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const snap = await getDocs(collection(db, "coreProfiles"));
        if (snap.empty) return;

        const fetchedMap = new Map<string, ExecomMember>();
        snap.docs.forEach((d) => {
          const member = toExecomMember(d.id, d.data());
          const key = memberKey(member);
          const existing = fetchedMap.get(key);
          fetchedMap.set(
            key,
            existing
              ? {
                  ...existing,
                  ...member,
                  id: member.id || existing.id,
                  sortOrder:
                    typeof member.sortOrder === "number" ? member.sortOrder : existing.sortOrder,
                }
              : member
          );
        });

        const merged = Array.from(fetchedMap.values()).map((f) => {
          const local = GDG_EXECOM_2026.find(
            (m) =>
              m.name.toLowerCase() === f.name.toLowerCase() ||
              m.username?.toLowerCase() === f.username?.toLowerCase() ||
              (m.email && f.email && m.email.toLowerCase() === f.email.toLowerCase())
          );
          return local
            ? {
                ...local,
                ...f,
                image: f.image || local.image,
                linkedin: f.linkedin || local.linkedin,
                github: f.github || local.github,
                team: f.team || local.team,
                role: f.role || local.role,
                track: f.track || local.track,
                year: f.year || local.year || "2026",
                sortOrder: typeof f.sortOrder === "number" ? f.sortOrder : local.sortOrder,
              }
            : f;
        });

        const finalTeam = [...merged];
        GDG_EXECOM_2026.forEach((local) => {
          if (!fetchedMap.has(memberKey(local))) {
            finalTeam.push({ ...local, year: local.year || "2026" });
          }
        });
        GDG_ALUMNI_2025.forEach((local) => {
          if (!finalTeam.some((m) => sameIdentity(m, local))) {
            finalTeam.push({ ...local, year: "2025" });
          }
        });
        GDG_ALUMNI_2024.forEach((local) => {
          if (!finalTeam.some((m) => sameIdentity(m, local))) {
            finalTeam.push({ ...local, year: "2024" });
          }
        });

        const cleanTeam = finalTeam
          .filter((m) => (m.email || "").toLowerCase().trim() !== EXCLUDED_EMAIL)
          .sort((a, b) => {
            const orderA = typeof a.sortOrder === "number" ? a.sortOrder : DEFAULT_ORDER;
            const orderB = typeof b.sortOrder === "number" ? b.sortOrder : DEFAULT_ORDER;
            if (orderA !== orderB) return orderA - orderB;
            return a.name.localeCompare(b.name);
          });

        if (cleanTeam.length > 0) setCoreMembers(cleanTeam);
      } catch (err) {
        console.error("Failed to fetch team:", err);
      }
    };
    fetchTeam();
  }, []);

  return coreMembers;
}
