import tzlookup from "tz-lookup";

/** IANA timezone name for coordinates — offline, no API call. */
export function timezoneNameFor(lat: number, lon: number): string {
  return tzlookup(lat, lon);
}

/** Seconds east of UTC that `tzName` shows at the instant `ms`: the zone's wall clock read back as UTC. */
function offsetSecondsAt(tzName: string, ms: number): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tzName,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23",
  });
  const parts: Record<string, string> = {};
  for (const p of dtf.formatToParts(new Date(ms))) {
    if (p.type !== "literal") parts[p.type] = p.value;
  }
  const asUtc = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour), Number(parts.minute), Number(parts.second)
  );
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 1000);
}

/**
 * UTC offset (in hours, e.g. 5.5, -4, 1) of an IANA timezone AT A SPECIFIC
 * HISTORICAL MOMENT, not "now". DST rules and even base offsets have changed
 * over the decades; Intl uses the full IANA tzdb, so a London birth in July
 * 1993 correctly resolves to +1 (BST) while January 1993 resolves to 0 (GMT).
 *
 * The offset is exact to the second: a zone's old local mean time is not on a
 * quarter-hour grid (India before 1906 was +5:21:10), and rounding it to 15
 * minutes moved such a birth by 6 to 9 minutes.
 *
 * Technique: the birth's wall clock is first read as if it were UTC, which
 * gives the offset in force near it; that offset then gives the real instant,
 * and the offset at that instant is the answer. One pass alone is wrong for
 * the hours between a clock change and the wall clock's own distance from UTC.
 */
export function utcOffsetHoursAt(tzName: string, dateStr: string, timeStr?: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = (timeStr || "12:00").split(":").map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm, 0);
  const guess = offsetSecondsAt(tzName, wall);
  return offsetSecondsAt(tzName, wall - guess * 1000) / 3600;
}

/** "UTC+5:30", "UTC-4:00", "UTC+5:21:10": an offset in hours as a clock offset (seconds only when it has them). */
export function formatUtcOffset(hours: number): string {
  const total = Math.round(Math.abs(hours) * 3600);
  const two = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(total / 3600), min = Math.floor((total % 3600) / 60), sec = total % 60;
  return `UTC${hours < 0 ? "-" : "+"}${h}:${two(min)}${sec ? `:${two(sec)}` : ""}`;
}

/** Convenience: coordinates + birth date/time → offset hours. */
export function utcOffsetForPlace(lat: number, lon: number, dateStr: string, timeStr?: string): number {
  return utcOffsetHoursAt(timezoneNameFor(lat, lon), dateStr, timeStr);
}

/** Minutes-since-midnight of `at`, AS OBSERVED in `tzName` — not the
 *  browser's own timezone. Powers live "now" markers/countdowns that must
 *  reflect the queried place's clock, not the visitor's device. */
export function nowMinutesInZone(tzName: string, at: Date): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tzName, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const parts: Record<string, string> = {};
  for (const p of dtf.formatToParts(at)) if (p.type !== "literal") parts[p.type] = p.value;
  return Number(parts.hour) * 60 + Number(parts.minute);
}

/** "YYYY-MM-DD" of `at` AS OBSERVED in `tzName` — for deciding whether the
 *  panchang currently on screen is "today" IN THAT PLACE, not the browser's. */
export function todayInZone(tzName: string, at: Date): string {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tzName, year: "numeric", month: "2-digit", day: "2-digit",
  });
  const parts: Record<string, string> = {};
  for (const p of dtf.formatToParts(at)) if (p.type !== "literal") parts[p.type] = p.value;
  return `${parts.year}-${parts.month}-${parts.day}`;
}
