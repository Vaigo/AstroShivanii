/**
 * The year's sign changes, retrogrades and eclipses for /gochar-2027/ and /grahan-2027/, asked from the API at build
 * time (true node, as everywhere on this site). SERVER-ONLY.
 */
import { DELHI, dateOf, kaalSpan, skyCall, skyYear, type Span } from "@/lib/sky-year";
import { addDaysIso } from "@/lib/hi-date";
import { cityBySlug, type SeoCity } from "@/lib/seo-cities";

export const GRAHA_HI: Record<string, string> = {
  Sun: "सूर्य", Mars: "मंगल", Mercury: "बुध", Jupiter: "गुरु", Venus: "शुक्र", Saturn: "शनि", Rahu: "राहु", Ketu: "केतु",
};
export const RASHI_HI = ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुंभ", "मीन"];

export interface Change { at: number; graha: string; to: number; from: number; vakri: boolean }
export interface Vakri { graha: string; from: number; to: number; signs: [number, number] }

interface Crossing { utc: string; body: string; motion: string; enters: { sign_index: number }; leaves: { sign_index: number } }
interface Period { body: string; begins: { utc: string; sign_index: number }; ends: { utc: string; sign_index: number } }

/** Every sign change between two dates, the Moon left out (it changes sign every two days). */
export async function changes(from_date: string, to_date: string, bodies = Object.keys(GRAHA_HI)): Promise<Change[]> {
  const r = await skyCall<{ events: Crossing[] }>(`gochar ${from_date}`, "/v1/ephemeris/crossings", { bodies, from_date, to_date, tz: DELHI.tz });
  return (r?.events ?? []).map((e) => ({ at: Date.parse(e.utc), graha: e.body, to: e.enters.sign_index, from: e.leaves.sign_index, vakri: e.motion === "retrograde" }));
}

/** The retrograde stretches that touch the year, the first to begin first. */
export async function vakriOf(year: number): Promise<Vakri[]> {
  const r = await skyCall<{ periods: Period[] }>(`vakri ${year}`, "/v1/ephemeris/retrogrades",
    { bodies: ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"], from_date: `${year}-01-01`, to_date: `${year}-12-31`, tz: DELHI.tz });
  return (r?.periods ?? []).map((p): Vakri => ({ graha: p.body, from: Date.parse(p.begins.utc), to: Date.parse(p.ends.utc), signs: [p.begins.sign_index, p.ends.sign_index] }))
    .sort((a, b) => a.from - b.from);
}

// ── eclipses ────────────────────────────────────────────────────────────────────────────────────────────────

interface Moment { utc: string }
interface Raw {
  body: "Sun" | "Moon"; type: string; greatest: Moment;
  contacts: { penumbral_begins: Moment | null; partial_begins: Moment | null; partial_ends: Moment | null; penumbral_ends: Moment | null } | null;
  local: { visible: boolean; greatest: Moment | null; obscuration: number | null; visible_from: Moment | null; visible_to: Moment | null };
  position: { sign_index: number; nakshatra: { name_hi: string } };
}
export interface Grahan {
  sun: boolean; type: string; date: string; greatest: number;
  /** seen from Delhi as more than a faint outer shadow */
  seen: (Span & { greatest: number; covered: number }) | null;
  penumbral: boolean; rashi: number; nakshatra: string;
}
const TYPE_HI: Record<string, string> = { total: "पूर्ण", annular: "वलयाकार", hybrid: "वलयाकार-पूर्ण", partial: "आंशिक", penumbral: "उपच्छाया" };
const t = (m: Moment) => Date.parse(m.utc);

const read = (e: Raw): Grahan => ({
  sun: e.body === "Sun", type: TYPE_HI[e.type] ?? e.type, date: dateOf(t(e.greatest)), greatest: t(e.greatest), penumbral: e.type === "penumbral",
  seen: e.type !== "penumbral" && e.local.visible && e.local.visible_from && e.local.visible_to && e.local.greatest
    ? { start: t(e.local.visible_from), end: t(e.local.visible_to), greatest: t(e.local.greatest), covered: e.local.obscuration ?? 0 } : null,
  rashi: e.position.sign_index, nakshatra: e.position.nakshatra.name_hi,
});

export async function eclipses(year: number): Promise<Grahan[]> {
  const r = await skyCall<{ eclipses: Raw[] }>(`eclipses ${year}`, "/v1/ephemeris/eclipses", { from_date: `${year}-01-01`, to_date: `${year}-12-31`, ...DELHI });
  return (r?.eclipses ?? []).map(read);
}

const CITIES = ["delhi", "mumbai", "ahmedabad", "jaipur", "jodhpur", "surat", "pune", "bengaluru", "chennai", "hyderabad", "bhopal", "lucknow", "varanasi", "patna", "kolkata", "guwahati"];

/** One eclipse of the Sun from the big towns; `seen: null` = below the horizon or out of the shadow there. */
export async function eclipseInCities(date: string): Promise<{ city: SeoCity; seen: Grahan["seen"] }[]> {
  const rows = await Promise.all(CITIES.map(async (slug) => {
    const city = cityBySlug(slug)!;
    const r = await skyCall<{ eclipses: Raw[] }>(`eclipse ${date} ${slug}`, "/v1/ephemeris/eclipses",
      { from_date: addDaysIso(date, -1), to_date: addDaysIso(date, 1), of: "sun", lat: city.lat, lon: city.lon, tz: city.tz });
    return r?.eclipses[0] ? { city, seen: read(r.eclipses[0]).seen } : null;
  }));
  return rows.filter((r) => r !== null);
}

/** Sutak of a solar eclipse in Delhi: day and night have four prahars each, and it begins with the one that lies four
 *  before the prahar the eclipse begins in. */
export async function sutakSun(begins: number): Promise<number | null> {
  const date = dateOf(begins), sky = await skyYear(Number(date.slice(0, 4)));
  if (!sky) return null;
  const prahars = [-1, 0].flatMap((k) => {
    const day = kaalSpan(sky, addDaysIso(date, k), "day"), next = kaalSpan(sky, addDaysIso(date, k + 1), "rise");
    if (!day || !next) return [];
    const parts = (a: number, b: number) => [0, 1, 2, 3].map((i) => a + ((b - a) * i) / 4);
    return [...parts(day.start, day.end), ...parts(day.end, next.start)];
  });
  const now = prahars.findLastIndex((p) => p <= begins);
  return now >= 4 ? prahars[now - 4] : null;
}
