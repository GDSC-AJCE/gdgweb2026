import { doc, onSnapshot, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

/** How a cohort is presented on the public /about page. */
export type CohortStatus = "upcoming" | "current" | "previous";

export const COHORT_STATUSES: readonly CohortStatus[] = ["upcoming", "current", "previous"];

/** cohort year key (the year the term ends, e.g. "2026" = 2025-26) -> status */
export type CohortStatusMap = Readonly<Record<string, CohortStatus>>;

const SETTINGS_PATH = ["settings", "execomCohorts"] as const;

/** Fallback used until an admin saves explicit statuses: newest-ended term is current. */
const LEGACY_CURRENT_YEAR = "2026";

export function isCohortStatus(value: unknown): value is CohortStatus {
  return value === "upcoming" || value === "current" || value === "previous";
}

export function resolveCohortStatus(year: string, map: CohortStatusMap): CohortStatus {
  const explicit = map[year];
  if (explicit) return explicit;
  const y = parseInt(year, 10);
  const current = parseInt(LEGACY_CURRENT_YEAR, 10);
  if (Number.isNaN(y)) return "previous";
  if (y > current) return "upcoming";
  if (y === current) return "current";
  return "previous";
}

/** "2026" -> "2025-26" */
export function cohortRange(year: string): string {
  const y = parseInt(year, 10);
  return Number.isNaN(y) ? year : `${y - 1}-${String(y).slice(-2)}`;
}

export const STATUS_LABEL: Readonly<Record<CohortStatus, string>> = {
  upcoming: "Upcoming",
  current: "Current",
  previous: "Previous",
};

/** Label shown on the public site. */
export function publicCohortLabel(year: string, status: CohortStatus): string {
  const range = cohortRange(year);
  if (status === "current") return `Cohort ${range}`;
  if (status === "upcoming") return `Incoming ${range}`;
  return `Alumni ${range}`;
}

/** Live subscription to the status map. Returns an unsubscribe function. */
export function subscribeCohortStatuses(onChange: (map: CohortStatusMap) => void): () => void {
  return onSnapshot(
    doc(db, ...SETTINGS_PATH),
    (snap) => {
      const raw = (snap.data()?.statuses ?? {}) as Record<string, unknown>;
      const next: Record<string, CohortStatus> = {};
      for (const [year, status] of Object.entries(raw)) {
        if (isCohortStatus(status)) next[year] = status;
      }
      onChange(next);
    },
    () => onChange({}),
  );
}

/**
 * Persist a new status for one cohort. Only one cohort can be "current",
 * so promoting a cohort demotes the previous current one to "previous".
 * `allYears` is every known cohort so unset ones keep their implicit status.
 */
export async function saveCohortStatus(
  year: string,
  status: CohortStatus,
  allYears: readonly string[],
  existing: CohortStatusMap,
  updatedBy: string,
): Promise<CohortStatusMap> {
  const next: Record<string, CohortStatus> = {};
  for (const y of allYears) next[y] = resolveCohortStatus(y, existing);
  if (status === "current") {
    for (const y of Object.keys(next)) if (next[y] === "current") next[y] = "previous";
  }
  next[year] = status;
  await setDoc(doc(db, ...SETTINGS_PATH), { statuses: next, updatedBy, updatedAt: Timestamp.now() }, { merge: true });
  return next;
}
