export const EVENT_TIME_ZONE = "Asia/Kolkata";
const IST_OFFSET_MINUTES = 330; // +05:30 (Asia/Kolkata has no DST)
const IST_OFFSET_MS = IST_OFFSET_MINUTES * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_EVENT_HOUR = 10;
export const DEFAULT_EVENT_MINUTE = 0;
export const DEFAULT_EVENT_DURATION_MINUTES = 120;

export interface ParsedClockTime {
  hours: number;
  minutes: number;
}

export interface ParsedTimeRange {
  start: ParsedClockTime;
  end: ParsedClockTime | null;
  isFallback: boolean;
}

export interface EventDateSpanKeys {
  startKey: string;
  endKey: string;
}

export interface EventScheduleInput {
  id?: string;
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  date?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  sessionDate?: unknown;
  scheduledAt?: unknown;
  time?: string | null;
}

export interface EventScheduleWindow {
  startDateKey: string;
  endDateKey: string;
  start: Date;
  end: Date;
  isMultiDay: boolean;
  startTime: ParsedClockTime;
  endTime: ParsedClockTime;
  isFallbackTime: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function normalizeTimeToken(raw: string): string {
  return raw
    .trim()
    .replace(/\b(ist|hrs?|hours?|utc|gmt(?:\s*[+-]\d{1,2}(?::?\d{2})?)?)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Parses a single clock time in 12-hour ("10:00 AM", "2:30 pm", "9 AM", "12:00 AM")
 * or 24-hour ("09:30", "14:00", "23:45") format.
 * Returns null if the string is empty or invalid.
 */
export function parseClockTime(value?: string | null): ParsedClockTime | null {
  if (!value || typeof value !== "string") return null;
  const cleaned = normalizeTimeToken(value);
  if (!cleaned) return null;

  // 12-hour format with AM/PM (colon or dot optional when minutes omitted)
  const twelveHourMatch = /^(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)$/i.exec(cleaned);
  if (twelveHourMatch) {
    let hours = Number(twelveHourMatch[1]);
    const minutes = twelveHourMatch[2] ? Number(twelveHourMatch[2]) : 0;
    const meridiem = twelveHourMatch[3].replace(/\./g, "").toLowerCase();

    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null;

    if (meridiem === "am") {
      hours = hours === 12 ? 0 : hours;
    } else {
      hours = hours === 12 ? 12 : hours + 12;
    }

    return { hours, minutes };
  }

  // 24-hour format (requires separator so bare numbers like "9" are not misread)
  const twentyFourHourMatch = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(cleaned);
  if (twentyFourHourMatch) {
    const hours = Number(twentyFourHourMatch[1]);
    const minutes = Number(twentyFourHourMatch[2]);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return { hours, minutes };
  }

  return null;
}

/**
 * Parses a single time or time range string (e.g. "10:00 AM - 12:00 PM", "10:00 - 14:30", "9 - 11 AM").
 * Falls back to 10:00 AM with `isFallback: true` when empty or unparseable.
 */
export function parseEventTimeRange(timeStr?: string | null): ParsedTimeRange {
  const fallback: ParsedTimeRange = {
    start: { hours: DEFAULT_EVENT_HOUR, minutes: DEFAULT_EVENT_MINUTE },
    end: null,
    isFallback: true,
  };

  if (!timeStr || typeof timeStr !== "string") return fallback;
  const cleaned = normalizeTimeToken(timeStr);
  if (!cleaned) return fallback;

  const rangeParts = cleaned.split(/\s*(?:[-–—]|\bto\b)\s*/i).map((p) => p.trim()).filter(Boolean);

  if (rangeParts.length >= 2) {
    const endRaw = rangeParts[1];
    let startRaw = rangeParts[0];

    // Inherit meridiem for shorthand ranges like "9 - 11 AM", "2:00 - 4:30 PM", or "11:00 - 1:00 PM"
    const endMeridiemMatch = /(a\.?m\.?|p\.?m\.?)$/i.exec(endRaw);
    const startHasMeridiem = /(a\.?m\.?|p\.?m\.?)$/i.test(startRaw);
    const endParsed = parseClockTime(endRaw);

    if (endMeridiemMatch && !startHasMeridiem) {
      const startClockMatch = /^(\d{1,2})(?:[:.](\d{2}))?$/.exec(startRaw);
      const startHour12 = startClockMatch ? Number(startClockMatch[1]) : NaN;
      const startMinute = startClockMatch?.[2] ? Number(startClockMatch[2]) : 0;

      if (
        startClockMatch &&
        startHour12 >= 1 &&
        startHour12 <= 12 &&
        startMinute >= 0 &&
        startMinute <= 59
      ) {
        const endPeriod = endMeridiemMatch[1].replace(/\./g, "").toLowerCase();
        let inferredPeriod = endPeriod;

        if (endPeriod === "pm" && endParsed) {
          const pmHour = startHour12 === 12 ? 12 : startHour12 + 12;
          const amHour = startHour12 === 12 ? 0 : startHour12;
          const pmMinutes = pmHour * 60 + startMinute;
          const amMinutes = amHour * 60 + startMinute;
          const endMinutes = endParsed.hours * 60 + endParsed.minutes;

          if (pmMinutes > endMinutes && amMinutes < endMinutes) {
            inferredPeriod = "am";
          }
        }

        startRaw = `${startRaw} ${inferredPeriod}`;
      }
    }

    const startParsed = parseClockTime(startRaw);

    if (startParsed) {
      return {
        start: startParsed,
        end: endParsed,
        isFallback: false,
      };
    }
  }

  const single = parseClockTime(rangeParts[0] || cleaned);
  if (single) {
    return { start: single, end: null, isFallback: false };
  }

  return fallback;
}

/**
 * Formats a Date into an `Asia/Kolkata` calendar date key (`YYYY-MM-DD`).
 */
export function toIstDateKey(date: Date): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return `${ist.getUTCFullYear()}-${pad2(ist.getUTCMonth() + 1)}-${pad2(ist.getUTCDate())}`;
}

/**
 * Formats a local calendar grid cell Date using its own year/month/day fields (`YYYY-MM-DD`).
 */
export function getLocalCalendarDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function isValidUtcDateParts(dt: Date, year: number, month: number, day: number): boolean {
  return (
    !Number.isNaN(dt.getTime()) &&
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Converts an `Asia/Kolkata` date key (`YYYY-MM-DD`) and optional wall-clock time to a UTC Date instant.
 */
export function istDateKeyToDate(dateKey: string, hours = 0, minutes = 0): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hours, minutes, 0, 0) - IST_OFFSET_MS);
}

/**
 * Robustly parses Firestore Timestamps, Date objects, epoch milliseconds, YYYY-MM-DD strings
 * (anchored to Asia/Kolkata midnight so no UTC off-by-one shift occurs), and ISO datetimes.
 */
export function parseEventDate(val: unknown): Date | null {
  if (!val) return null;
  if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val;

  if (typeof val === "object" && val !== null) {
    const maybeTs = val as {
      toDate?: () => Date;
      seconds?: number;
      nanoseconds?: number;
      _seconds?: number;
      _nanoseconds?: number;
    };
    if (typeof maybeTs.toDate === "function") {
      try {
        const d = maybeTs.toDate();
        return Number.isNaN(d.getTime()) ? null : d;
      } catch {
        // fall through
      }
    }
    const seconds =
      typeof maybeTs.seconds === "number"
        ? maybeTs.seconds
        : typeof maybeTs._seconds === "number"
          ? maybeTs._seconds
          : undefined;
    if (typeof seconds === "number" && Number.isFinite(seconds)) {
      const nanos =
        typeof maybeTs.nanoseconds === "number"
          ? maybeTs.nanoseconds
          : typeof maybeTs._nanoseconds === "number"
            ? maybeTs._nanoseconds
            : 0;
      const ms = seconds * 1000 + (Number.isFinite(nanos) ? Math.floor(nanos / 1_000_000) : 0);
      const d = new Date(ms);
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }

  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;

    // Date-only string: YYYY-MM-DD -> midnight Asia/Kolkata
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (dateOnlyMatch) {
      const y = Number(dateOnlyMatch[1]);
      const m = Number(dateOnlyMatch[2]);
      const d = Number(dateOnlyMatch[3]);
      if (m < 1 || m > 12 || d < 1 || d > 31) return null;
      const utcMidnight = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
      if (!isValidUtcDateParts(utcMidnight, y, m, d)) return null;
      return new Date(utcMidnight.getTime() - IST_OFFSET_MS);
    }

    // Datetime without explicit timezone: YYYY-MM-DDTHH:mm(:ss) or YYYY-MM-DD HH:mm(:ss)
    const naiveDateTimeMatch = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
    if (naiveDateTimeMatch) {
      const y = Number(naiveDateTimeMatch[1]);
      const m = Number(naiveDateTimeMatch[2]);
      const d = Number(naiveDateTimeMatch[3]);
      const hh = Number(naiveDateTimeMatch[4]);
      const mm = Number(naiveDateTimeMatch[5]);
      const ss = naiveDateTimeMatch[6] ? Number(naiveDateTimeMatch[6]) : 0;
      if (m < 1 || m > 12 || d < 1 || d > 31 || hh > 23 || mm > 59 || ss > 59) return null;
      const utcDateTime = new Date(Date.UTC(y, m - 1, d, hh, mm, ss, 0));
      if (!isValidUtcDateParts(utcDateTime, y, m, d)) return null;
      return new Date(utcDateTime.getTime() - IST_OFFSET_MS);
    }

    // Reject calendar-overflow ISO date prefixes (e.g. "2026-02-31T10:00:00Z")
    const isoPrefixMatch = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]|$)/.exec(trimmed);
    if (isoPrefixMatch) {
      const y = Number(isoPrefixMatch[1]);
      const m = Number(isoPrefixMatch[2]);
      const d = Number(isoPrefixMatch[3]);
      if (m < 1 || m > 12 || d < 1 || d > 31) return null;
      const checkDt = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0));
      if (!isValidUtcDateParts(checkDt, y, m, d)) return null;
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  if (typeof val === "number") {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  return null;
}

/**
 * Returns the inclusive `Asia/Kolkata` start/end date keys (`YYYY-MM-DD`) for an event.
 * Invalid or reversed `endDate` values safely collapse to `startKey`.
 */
export function getEventDateSpanKeys(event: EventScheduleInput): EventDateSpanKeys | null {
  const startRaw = event.date ?? event.startDate ?? event.sessionDate ?? event.scheduledAt;
  const startDate = parseEventDate(startRaw);
  if (!startDate) return null;

  const startKey = toIstDateKey(startDate);
  const endDate = parseEventDate(event.endDate);
  if (!endDate) return { startKey, endKey: startKey };

  const endKey = toIstDateKey(endDate);
  return {
    startKey,
    endKey: endKey >= startKey ? endKey : startKey,
  };
}

/**
 * Returns true if `dateKey` (`YYYY-MM-DD`) lies within the inclusive event span.
 */
export function isDateKeyInSpan(dateKey: string, span: EventDateSpanKeys): boolean {
  return dateKey >= span.startKey && dateKey <= span.endKey;
}

/**
 * Returns the event's parsed start time as minutes from midnight (`0..1439`).
 */
export function getEventSortMinutes(event: EventScheduleInput): number {
  const { start } = parseEventTimeRange(event.time);
  return start.hours * 60 + start.minutes;
}

/**
 * Comparator for sorting events inside a calendar day cell:
 * parsed start time ascending, then title ascending (case-insensitive).
 */
export function compareEventsByTime(a: EventScheduleInput, b: EventScheduleInput): number {
  const diff = getEventSortMinutes(a) - getEventSortMinutes(b);
  if (diff !== 0) return diff;
  return (a.title || "").localeCompare(b.title || "", undefined, { sensitivity: "base" });
}

/**
 * Resolves exact `Asia/Kolkata` start and end instants for an event.
 *
 * Rules:
 * - Parses 12-hour, 24-hour, and range `time` strings (fallback: 10:00 AM IST).
 * - Multi-day events use `endDate` when valid and >= start date; reversed/invalid `endDate` collapses to start date.
 * - Explicit time ranges use the parsed end time on `endDateKey` (advancing +1 day if a single-day range wraps past midnight).
 * - Single-day events without an explicit end time default to a 2-hour duration.
 * - Multi-day events without an explicit end time end at start time + 2 hours on `endDateKey` (capped at 23:59 IST).
 */
export function resolveEventScheduleWindow(
  event: EventScheduleInput,
  fallbackNow: Date = new Date()
): EventScheduleWindow {
  const span = getEventDateSpanKeys(event);
  const todayKey = toIstDateKey(fallbackNow);
  const startDateKey = span?.startKey ?? todayKey;
  const endDateKey = span?.endKey ?? startDateKey;
  const isMultiDay = endDateKey > startDateKey;

  const parsedRange = parseEventTimeRange(event.time);
  const startTime = parsedRange.start;
  const start = istDateKeyToDate(startDateKey, startTime.hours, startTime.minutes);

  let endTime: ParsedClockTime;
  let end: Date;

  if (parsedRange.end) {
    endTime = parsedRange.end;
    end = istDateKeyToDate(endDateKey, endTime.hours, endTime.minutes);
    if (!isMultiDay && end.getTime() <= start.getTime()) {
      end = new Date(end.getTime() + DAY_MS);
    }
  } else if (isMultiDay) {
    const endMinutes = Math.min(startTime.hours * 60 + startTime.minutes + DEFAULT_EVENT_DURATION_MINUTES, 23 * 60 + 59);
    endTime = {
      hours: Math.floor(endMinutes / 60),
      minutes: endMinutes % 60,
    };
    end = istDateKeyToDate(endDateKey, endTime.hours, endTime.minutes);
  } else {
    end = new Date(start.getTime() + DEFAULT_EVENT_DURATION_MINUTES * 60 * 1000);
    const istEnd = new Date(end.getTime() + IST_OFFSET_MS);
    endTime = {
      hours: istEnd.getUTCHours(),
      minutes: istEnd.getUTCMinutes(),
    };
  }

  return {
    startDateKey,
    endDateKey,
    start,
    end,
    isMultiDay,
    startTime,
    endTime,
    isFallbackTime: parsedRange.isFallback,
  };
}

/**
 * Formats a Date instant as UTC basic ISO format (`YYYYMMDDTHHMMSSZ`).
 */
export function formatUtcBasicDateTime(date: Date): string {
  return (
    `${date.getUTCFullYear()}` +
    `${pad2(date.getUTCMonth() + 1)}` +
    `${pad2(date.getUTCDate())}T` +
    `${pad2(date.getUTCHours())}` +
    `${pad2(date.getUTCMinutes())}` +
    `${pad2(date.getUTCSeconds())}Z`
  );
}

/**
 * Formats a Date instant as local `Asia/Kolkata` wall-clock time (`YYYYMMDDTHHMMSS`)
 * for use with `TZID=Asia/Kolkata` in iCalendar files.
 */
export function formatIstWallClock(date: Date): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return (
    `${ist.getUTCFullYear()}` +
    `${pad2(ist.getUTCMonth() + 1)}` +
    `${pad2(ist.getUTCDate())}T` +
    `${pad2(ist.getUTCHours())}` +
    `${pad2(ist.getUTCMinutes())}` +
    `${pad2(ist.getUTCSeconds())}`
  );
}

/**
 * Computes the lifecycle end instant used to classify an event as upcoming vs concluded.
 *
 * - Returns `null` if the event has no valid date.
 * - Uses the resolved schedule end when an explicit `time` string is present.
 * - When `time` is absent/unparseable, keeps the event active through end-of-day IST
 *   (`23:59:59.999` on `endDateKey`) or `parsedStart + 2h` if late-evening start wraps past midnight.
 */
export function getEventLifecycleEnd(
  event: EventScheduleInput,
  fallbackNow: Date = new Date()
): Date | null {
  const span = getEventDateSpanKeys(event);
  if (!span) return null;

  const schedule = resolveEventScheduleWindow(event, fallbackNow);
  if (!schedule.isFallbackTime) {
    return schedule.end;
  }

  const startRaw = event.date ?? event.startDate ?? event.sessionDate ?? event.scheduledAt;
  const parsedStart = parseEventDate(startRaw);
  const endOfDayIst = istDateKeyToDate(span.endKey, 23, 59).getTime() + 59_999;
  const fallbackFromParsedStart =
    parsedStart && !schedule.isMultiDay
      ? parsedStart.getTime() + DEFAULT_EVENT_DURATION_MINUTES * 60 * 1000
      : 0;

  return new Date(Math.max(endOfDayIst, schedule.end.getTime(), fallbackFromParsedStart));
}

/**
 * Formats a date key (`YYYY-MM-DD`) or timestamp in `en-IN` / `Asia/Kolkata`.
 */
export function formatIstDateLabel(value: unknown): string {
  const d = parseEventDate(value);
  if (!d) return "TBA";
  return d.toLocaleDateString("en-IN", {
    timeZone: EVENT_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Formats single-day or multi-day event dates consistently in `Asia/Kolkata`.
 */
export function formatEventDateSpanLabel(event: EventScheduleInput): string {
  const span = getEventDateSpanKeys(event);
  if (!span) return "TBA";
  const startLabel = formatIstDateLabel(span.startKey);
  return span.endKey > span.startKey
    ? `${startLabel} – ${formatIstDateLabel(span.endKey)}`
    : startLabel;
}

/**
 * Builds a standards-compliant Google Calendar TEMPLATE URL using exact UTC instants
 * paired with `ctz=Asia/Kolkata` so wall-clock times never shift across timezones.
 */
export function buildGoogleCalendarUrl(event: EventScheduleInput): string {
  const title = encodeURIComponent(event.title || "GDG AJCE Event");
  const details = encodeURIComponent(
    `${event.description || "Organized by Google Developer Groups on Campus AJCE."}\n\nCategory: ${event.category || "Workshop"}\nVenue: ${event.location || "Amal Jyothi College of Engineering"}`
  );
  const location = encodeURIComponent(
    event.location || "Amal Jyothi College of Engineering, Koovappally, Kerala"
  );

  const schedule = resolveEventScheduleWindow(event);
  const startUtc = formatUtcBasicDateTime(schedule.start);
  const endUtc = formatUtcBasicDateTime(schedule.end);

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startUtc}/${endUtc}&ctz=${EVENT_TIME_ZONE}&details=${details}&location=${location}`;
}

/**
 * Escapes text values per RFC 5545 (iCalendar).
 */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

const IST_VTIMEZONE_LINES = [
  "BEGIN:VTIMEZONE",
  `TZID:${EVENT_TIME_ZONE}`,
  "BEGIN:STANDARD",
  "DTSTART:19700101T000000",
  "TZOFFSETFROM:+0530",
  "TZOFFSETTO:+0530",
  "TZNAME:IST",
  "END:STANDARD",
  "END:VTIMEZONE",
];

function buildIcsEventUid(
  event: EventScheduleInput,
  schedule: EventScheduleWindow,
  index?: number
): string {
  if (event.id) {
    const safeId = String(event.id).trim().replace(/[\r\n\s]+/g, "-");
    if (safeId) return `${safeId}@gdgajce.org`;
  }
  const titleSlug =
    (event.title || "event")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "event";
  const timeTag = `${pad2(schedule.startTime.hours)}${pad2(schedule.startTime.minutes)}`;
  const indexSuffix = typeof index === "number" ? `-${index}` : "";
  return `${schedule.startDateKey}-${timeTag}-${titleSlug}${indexSuffix}@gdgajce.org`;
}

/**
 * Builds an RFC 5545 `VEVENT` block anchored to `TZID=Asia/Kolkata`.
 */
export function buildIcsEventLines(
  event: EventScheduleInput,
  now: Date = new Date(),
  index?: number
): string[] {
  const schedule = resolveEventScheduleWindow(event, now);
  const summary = escapeIcsText((event.title || "GDG Event").replace(/\r?\n/g, " "));
  const description = escapeIcsText(
    event.description || "Organized by Google Developer Groups on Campus AJCE"
  );
  const location = escapeIcsText(
    (event.location || "Amal Jyothi College of Engineering, Koovappally").replace(/\r?\n/g, " ")
  );

  return [
    "BEGIN:VEVENT",
    `UID:${buildIcsEventUid(event, schedule, index)}`,
    `DTSTAMP:${formatUtcBasicDateTime(now)}`,
    `DTSTART;TZID=${EVENT_TIME_ZONE}:${formatIstWallClock(schedule.start)}`,
    `DTEND;TZID=${EVENT_TIME_ZONE}:${formatIstWallClock(schedule.end)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
  ];
}

/**
 * Builds a complete RFC 5545 `.ics` calendar string with `Asia/Kolkata` `VTIMEZONE`.
 */
export function buildIcsCalendarString(
  events: EventScheduleInput[],
  options: {
    prodId?: string;
    calendarName?: string;
    now?: Date;
  } = {}
): string {
  const {
    prodId = "-//GDG on Campus AJCE//Events Calendar//EN",
    calendarName = "GDG on Campus AJCE Events",
    now = new Date(),
  } = options;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${prodId}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
    `X-WR-TIMEZONE:${EVENT_TIME_ZONE}`,
    ...IST_VTIMEZONE_LINES,
  ];

  for (let i = 0; i < events.length; i++) {
    lines.push(...buildIcsEventLines(events[i], now, i));
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
