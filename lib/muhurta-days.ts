/** The finder's answer (POST /v1/muhurta/find) and what the pages do with it, in the build and in the browser alike. */
import { MONTHS_HI } from "@/lib/hi-date";

export interface FinderDate {
  date: string;
  weekday: string;
  nakshatra: string;
  tithi: string;
  paksha: string;
  quality: string;
  auspicious_slots: { choghadiya: string; start: string; end: string }[];
}

/** A stretch in which the work is not begun: kharmas, holashtak, adhika (maas) or chaturmas. */
export interface ClosedSpan {
  kind: string;
  from: string;
  to: string;
}

/** The dates outside every closed stretch. The finder judges each hour, so the morning before the Sun changes sign can
 *  still pass on the day kharmas begins; the pages say that no date of those stretches is listed, so the whole day goes. */
export function openDates(dates: FinderDate[], closed: ClosedSpan[]): FinderDate[] {
  return dates.filter((d) => !closed.some((c) => c.from <= d.date && d.date <= c.to));
}

/** The good window to name first. A showroom or a registry office is shut in the early morning, so for those works
 *  it is the first window that runs past half past ten; every window stands in the table. */
export function firstWindow(d: FinderDate, purpose: string): FinderDate["auspicious_slots"][number] | undefined {
  const open = purpose === "vehicle_purchase" || purpose === "property_purchase";
  return (open ? d.auspicious_slots.find((s) => s.end > "10:30" && s.start < "18:30") : undefined) ?? d.auspicious_slots[0];
}

/** "16, 18 और 25 फ़रवरी" */
export function daysHi(dates: { date: string }[]): string {
  const d = dates.map((x) => String(Number(x.date.slice(8))));
  return `${d.length > 1 ? `${d.slice(0, -1).join(", ")} और ${d.at(-1)}` : d[0]} ${MONTHS_HI[Number(dates[0].date.slice(5, 7)) - 1]}`;
}
