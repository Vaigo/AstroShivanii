/**
 * One year of the sky over Delhi, for the festival, vrat, grahan and gochar pages: when each day's Sun and Moon
 * rise and set, when each tithi begins and ends, and the parts of the day a puja is kept in. Asked from the API
 * once per build and year (a handful of calls), never typed by hand.
 *
 * Moments are epoch milliseconds; `hm()` and the words below turn them into India's clock.
 * SERVER-ONLY (see lib/build-api.ts).
 */
import { bakeOr, buildPost } from "@/lib/build-api";
import { MONTHS_HI, addDaysIso } from "@/lib/hi-date";

export const DELHI = { lat: 28.6139, lon: 77.209, tz: 5.5 };
const IST = 5.5 * 3600_000;
const MIN = 60_000;

export interface SkyDay { date: string; sunrise: number; sunset: number; moonrise: number | null; moonset: number | null }
/** n = 1 (Shukla Pratipada) ... 15 (Purnima) ... 30 (Amavasya) */
export interface TithiSpan { n: number; start: number; end: number }
export interface Span { start: number; end: number }

export interface SkyYear {
  day(date: string): SkyDay | undefined;
  days: SkyDay[];
  tithis: TithiSpan[];
  /** when the Moon is 174 degrees ahead of the Sun: Bhadra, the first half of a Purnima, ends */
  bhadraEnds: number[];
}

interface Moment { at: string; utc: string }
const ms = (m: Moment) => Date.parse(m.utc);

async function make(year: number): Promise<SkyYear> {
  const rise = (from_date: string, days: number) =>
    buildPost<{ days: { date: string; sunrise: Moment | null; sunset: Moment | null; moonrise: Moment | null; moonset: Moment | null }[] }>(
      "/v1/ephemeris/rise-set", { from_date, days, ...DELHI });
  const edges = (from_date: string, to_date: string, angles: number[]) =>
    buildPost<{ events: (Moment & { separation: number })[] }>(
      "/v1/ephemeris/aspects", { from_date, to_date, body_a: "Moon", body_b: "Sun", angles, tz: DELHI.tz });

  const before = `${year - 1}-12-14`, after = `${year + 1}-01-17`, half = `${year}-07-01`;
  const early = [0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132], late = [144, 156, 168, 174, 180];
  const [r1, r2, r3, ...parts] = await Promise.all([
    rise(before, 18), rise(`${year}-01-01`, 366), rise(`${year + 1}-01-02`, 14),
    edges(before, half, early), edges(before, half, late),
    edges(addDaysIso(half, 1), after, early), edges(addDaysIso(half, 1), after, late),
  ]);

  const byDate = new Map<string, SkyDay>();
  for (const d of [...r1.days, ...r2.days, ...r3.days]) {
    if (!d.sunrise || !d.sunset) throw new Error(`no sunrise in Delhi on ${d.date}`);
    byDate.set(d.date, { date: d.date, sunrise: ms(d.sunrise), sunset: ms(d.sunset), moonrise: d.moonrise ? ms(d.moonrise) : null, moonset: d.moonset ? ms(d.moonset) : null });
  }
  const events = parts.flatMap((p) => p.events).map((e) => ({ at: ms(e), sep: Math.round(e.separation) % 360 })).sort((a, b) => a.at - b.at);
  const turns = events.filter((e) => e.sep % 12 === 0);
  const tithis = turns.slice(0, -1).map((e, i) => ({ n: e.sep / 12 + 1, start: e.at, end: turns[i + 1].at }));
  // every tithi is followed by the next one, and none lasts less than 19 or more than 27 hours: a hole in the answer
  // would otherwise become a tithi of two days on the page
  tithis.forEach((t, i) => {
    const next = tithis[i + 1], hours = (t.end - t.start) / 3600_000;
    if ((next && next.n !== (t.n % 30) + 1) || hours < 19 || hours > 27) throw new Error(`tithi ${t.n} of ${year} is broken (${new Date(t.start).toISOString()})`);
  });
  const days = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  return { day: (date) => byDate.get(date), days, tithis, bhadraEnds: events.filter((e) => e.sep === 174).map((e) => e.at) };
}

const made = new Map<number, Promise<SkyYear | null>>();

/** The year's sky, or null when the build could not get it (the nightly strict build throws instead). */
export function skyYear(year: number): Promise<SkyYear | null> {
  let p = made.get(year);
  if (!p) made.set(year, (p = bakeOr(`sky of ${year}`, () => make(year), null)));
  return p;
}

/** A single answer for a page, or null; `label` names it in the build log. */
export const skyCall = <T,>(label: string, path: string, body: unknown): Promise<T | null> =>
  bakeOr(label, () => buildPost<T>(path, body), null);

// ── the parts of a day ──────────────────────────────────────────────────────────────────────────────────────

const part = (a: number, b: number, from: number, to: number): Span => ({ start: a + (b - a) * from, end: a + (b - a) * to });

/** The part of `date` a puja belongs to, by the names the panchang gives it. */
export type Kaal = "sunrise" | "rise" | "pratah" | "ghata" | "purvahna" | "madhyahna" | "aparahna" | "vijay" | "pradosh" | "nishita" | "moonrise" | "day";

export function kaalSpan(sky: SkyYear, date: string, kaal: Kaal): Span | null {
  const d = sky.day(date), next = sky.day(addDaysIso(date, 1));
  if (!d || !next) return null;
  const { sunrise: a, sunset: b } = d, c = next.sunrise;
  switch (kaal) {
    case "sunrise": return { start: a - 96 * MIN, end: a };       // arunodaya: the bathing hour before sunrise
    case "rise": return { start: a, end: a };
    case "pratah": return part(a, b, 0, 1 / 5);                   // first fifth of the day
    case "ghata": return part(a, b, 0, 1 / 3);                    // first third
    case "purvahna": return part(a, b, 0, 1 / 2);                 // sunrise to midday
    case "madhyahna": return part(a, b, 2 / 5, 3 / 5);
    case "aparahna": return part(a, b, 3 / 5, 4 / 5);
    case "vijay": return part(a, b, 10 / 15, 11 / 15);            // the eleventh of the day's fifteen muhurtas
    case "pradosh": return part(b, c, 0, 1 / 5);
    case "nishita": return part(b, c, 7 / 15, 8 / 15);            // the eighth of the night's fifteen
    case "day": return { start: a, end: b };
    case "moonrise": {
      const rises = [d.moonrise, next.moonrise].filter((m): m is number => m !== null && m > (a + b) / 2);
      return rises.length ? { start: rises[0], end: rises[0] } : null;
    }
  }
}

/** Abhijit: the eighth of the day's fifteen muhurtas, around midday. */
export function abhijit(sky: SkyYear, date: string): Span | null {
  const d = sky.day(date);
  return d ? part(d.sunrise, d.sunset, 7 / 15, 8 / 15) : null;
}

export function overlap(a: Span | null, b: Span | null): Span | null {
  if (!a || !b) return null;
  const start = Math.max(a.start, b.start), end = Math.min(a.end, b.end);
  return end - start >= MIN || (a.start === a.end && end >= start) ? { start, end } : null;
}

/** The tithi `n` that belongs to `date`: the one covering most of the time from that day's midnight to the next sunrise. */
export function tithiOn(sky: SkyYear, date: string, n: number): TithiSpan | null {
  const from = Date.parse(`${date}T00:00:00Z`) - IST, to = sky.day(addDaysIso(date, 1))?.sunrise ?? from + 30 * 3600_000;
  let best: TithiSpan | null = null, most = 0;
  for (const t of sky.tithis) {
    if (t.n !== n) continue;
    const shared = Math.min(t.end, to) - Math.max(t.start, from);
    if (shared > most) [best, most] = [t, shared];
  }
  return best;
}

// ── words ───────────────────────────────────────────────────────────────────────────────────────────────────

/** India's calendar date of a moment, "2027-01-14", after rounding to the minute. */
export const dateOf = (t: number): string => new Date(Math.round(t / MIN) * MIN + IST).toISOString().slice(0, 10);
/** India's clock, "21:10" */
export const hm = (t: number): string => new Date(Math.round(t / MIN) * MIN + IST).toISOString().slice(11, 16);

const partOfDay = (h: number) => (h < 4 ? "रात" : h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 19 ? "शाम" : "रात");

/** "रात 9:10" */
export function clockHi(t: number): string {
  const [h, m] = hm(t).split(":").map(Number);
  return `${partOfDay(h)} ${h % 12 || 12}:${String(m).padStart(2, "0")}`;
}

const dayHi = (date: string) => `${Number(date.slice(8))} ${MONTHS_HI[Number(date.slice(5, 7)) - 1]}`;

/** "14 जनवरी, रात 9:10" */
export const momentHi = (t: number): string => `${dayHi(dateOf(t))}, ${clockHi(t)}`;

/** "सुबह 7:15 से शाम 5:46" on one day; the dates are named when the span runs on into another. */
export function spanHi(s: Span, withDates = false): string {
  if (s.start === s.end) return clockHi(s.start);
  if (dateOf(s.start) === dateOf(s.end)) {
    const a = clockHi(s.start), b = clockHi(s.end), day = withDates ? `${dayHi(dateOf(s.start))}, ` : "";
    return a.split(" ")[0] === b.split(" ")[0] ? `${day}${a} से ${b.split(" ")[1]}` : `${day}${a} से ${b}`;
  }
  return `${momentHi(s.start)} से ${momentHi(s.end)}`;
}

/** "02:15 pm" for the English line of a title or description. */
export function clockEn(t: number): string {
  const [h, m] = hm(t).split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "15 January 2027" */
export const dayEn = (date: string) => `${Number(date.slice(8))} ${MONTHS_EN[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;

// ── vrat rules ──────────────────────────────────────────────────────────────────────────────────────────────

/** The hours to break an Ekadashi fast kept on `date`: the next morning, after Hari Vasara (the first quarter of
 *  Dwadashi) and before the first fifth of the day or Dwadashi itself ends. When Hari Vasara runs past the morning
 *  it moves to the afternoon; when Dwadashi is already over at sunrise the whole morning is free. */
export function paranaOf(sky: SkyYear, date: string): Span | null {
  const next = addDaysIso(date, 1), morning = kaalSpan(sky, next, "pratah"), noon = kaalSpan(sky, next, "aparahna");
  if (!morning || !noon) return null;
  // the Dwadashi that follows this Ekadashi, whichever paksha
  const from = sky.day(date)!.sunrise - 24 * 3600_000;
  const dwadashi = sky.tithis.find((t) => t.n % 15 === 12 && t.end > from + 24 * 3600_000 && t.start < morning.end + 24 * 3600_000);
  if (!dwadashi || dwadashi.end <= morning.start) return morning;
  const free = dwadashi.start + (dwadashi.end - dwadashi.start) / 4;
  if (free >= morning.end) return noon;
  return { start: Math.max(morning.start, free), end: Math.min(morning.end, dwadashi.end) };
}

/** The day the Vaishnava keep an Ekadashi: it must already have begun at arunodaya, 96 minutes before sunrise. */
export function vaishnavaDay(sky: SkyYear, ekadashi: TithiSpan): string | null {
  const dawn = (d: SkyDay) => d.sunrise - 96 * MIN;
  const inside = (t: number, s: Span) => s.start <= t && t < s.end;
  const i = sky.tithis.indexOf(ekadashi), dwadashi = sky.tithis[i + 1];
  if (!dwadashi) return null;
  const twice = sky.days.filter((d) => inside(d.sunrise, dwadashi));
  if (twice.length > 1) return twice[0].date;
  const clean = sky.days.filter((d) => inside(d.sunrise, ekadashi) && inside(dawn(d), ekadashi));
  if (clean.length) return clean[clean.length - 1].date;
  const held = sky.days.filter((d) => inside(d.sunrise, ekadashi));
  return addDaysIso(held.length ? held[held.length - 1].date : dateOf(ekadashi.start), 1);
}

/** The day of a Purnima or Amavasya for bathing and giving (the tithi at sunrise), and the day before it when the
 *  tithi already holds most of that day: the Purnima fast, or the Amavasya of the ancestors, is kept then. */
export function fullOrNewDay(sky: SkyYear, t: TithiSpan, fraction: number): { date: string; eve: string | null } | null {
  const held = sky.days.filter((d) => t.start <= d.sunrise && d.sunrise < t.end);
  const s = held[0] ?? sky.days.find((d) => t.start < d.sunset && d.sunrise < t.end);
  if (!s) return null;
  const before = sky.day(addDaysIso(s.date, -1));
  const eve = held.length > 0 && before && t.start < before.sunrise + fraction * (before.sunset - before.sunrise) ? before.date : null;
  return { date: s.date, eve };
}
