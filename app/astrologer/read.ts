/** What a chart says, read from the numbers the server sent. Pure functions, shared by the glance cards, the pages that
 *  answer a question, the graha card and the word cards, so that all of them say the same thing. */
import {
  DRISHTI, fmtDate, GRAHA, GRAHAS, mod12, running, SIGN_LORD, SIGNS,
  type BalData, type ChartData, type FoundYoga, type GocharData, type Graha, type KpTopic, type Period, type SkyEvent, type Standing, type Two, type YogaData,
} from "./data";
import { eclipseName, NAKSHATRA, WHY } from "./words";

export type Tone = "good" | "mid" | "bad" | "";
/** One line of a summary: its mark, the point in a few words, and the reason. */
export interface Line { k: Tone; b: string; t: string }

/* ── words ── */
export const SEVEN = GRAHAS.slice(0, 7) as unknown as Graha[];
export const gn = (g: Graha, hi: boolean) => (hi ? GRAHA[g].hi : GRAHA[g].en);
export const sn = (s: number, hi: boolean) => (hi ? SIGNS[s].hi : SIGNS[s].en);
/** "सूर्य, मंगल और शनि" */
export const and = (list: string[], hi: boolean) => list.join(", ").replace(/, ([^,]*)$/, hi ? " और $1" : " and $1");
export const graha = (list: Graha[], hi: boolean) => and(list.map((g) => gn(g, hi)), hi);
export const bhav = (list: number[], hi: boolean) => (hi ? `भाव ${and(list.map(String), hi)}` : `house${list.length > 1 ? "s" : ""} ${and(list.map(String), hi)}`);
/** What a house is for, in two or three words. */
export const MATTER: Two[] = [
  { hi: "शरीर और स्वभाव", en: "body and nature" }, { hi: "धन और परिवार", en: "money and family" }, { hi: "साहस और भाई-बहन", en: "courage and siblings" }, { hi: "घर और माता", en: "home and mother" },
  { hi: "संतान और पढ़ाई", en: "children and study" }, { hi: "नौकरी और मुक़ाबला", en: "service and rivals" }, { hi: "विवाह और साझेदारी", en: "marriage and partnership" }, { hi: "अचानक बदलाव", en: "sudden change" },
  { hi: "भाग्य और पिता", en: "fortune and father" }, { hi: "काम और पद", en: "work and position" }, { hi: "कमाई और मित्र", en: "gains and friends" }, { hi: "ख़र्च और विदेश", en: "expense and foreign lands" },
];
export const matter = (h: number, hi: boolean) => (hi ? MATTER[h - 1].hi : MATTER[h - 1].en);
/** "भाव 2 (धन और परिवार), 7 (विवाह और साझेदारी)" */
export const bhavFor = (list: number[], hi: boolean) => (hi ? "भाव " : list.length > 1 ? "houses " : "house ") + list.map((h) => `${h} (${matter(h, hi)})`).join(", ");
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ── the birth chart ── */
export const KENDRA = [1, 4, 7, 10], TRIKONA = [5, 9], TRIK = [6, 8, 12], UPACHAYA = [3, 6, 10, 11];
export const houseFrom = (base: number, sign: number) => mod12(sign - base) + 1;
export const signOf = (c: ChartData, h: number) => mod12(c.lagna.sign_index + h - 1);
export const lordOf = (c: ChartData, h: number) => SIGN_LORD[signOf(c, h)];
const LORD_HI = ["लग्नेश", "धनेश", "तृतीयेश", "चतुर्थेश", "पंचमेश", "षष्ठेश", "सप्तमेश", "अष्टमेश", "नवमेश", "दशमेश", "एकादशेश", "द्वादशेश"];
/** "छठे", as in "छठे भाव में" */
export const ORD = ["", "पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
export const nth = (n: number) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
/** Which aspect: "तीसरी", "3rd". */
export const nthLook = (n: number, hi: boolean) => (hi ? ["", "पहली", "दूसरी", "तीसरी", "चौथी", "पाँचवीं", "छठी", "सातवीं", "आठवीं", "नौवीं", "दसवीं"][n] : nth(n));
/** "सप्तमेश", "7th lord" */
export const lordName = (h: number, hi: boolean) => (hi ? LORD_HI[h - 1] : h === 1 ? "lagna lord" : `${nth(h)} lord`);
export const rules = (c: ChartData, g: Graha) => SIGN_LORD.flatMap((l, s) => (l === g ? [houseFrom(c.lagna.sign_index, s)] : [])).sort((a, b) => a - b);
export const inHouse = (c: ChartData, h: number) => GRAHAS.filter((g) => c.planets[g].house === h);
/** The houses a graha standing in `h` looks at. */
export const looksFrom = (g: Graha, h: number) => DRISHTI[g].map((n) => mod12(h + n - 2) + 1);
export const lookingAt = (c: ChartData, h: number) => GRAHAS.filter((g) => looksFrom(g, c.planets[g].house).includes(h));
/** Jupiter and Venus always, the Moon while it grows, Mercury unless it stands with malefics only. */
export function kindly(c: ChartData, g: Graha): boolean {
  if (g === "Jupiter" || g === "Venus") return true;
  if (g === "Moon") return c.panchang.tithi.paksha === "Shukla";
  if (g !== "Mercury") return false;
  const near = inHouse(c, c.planets.Mercury.house).filter((x) => x !== "Mercury");
  return !near.length || near.some((x) => x === "Jupiter" || x === "Venus" || (x === "Moon" && c.panchang.tithi.paksha === "Shukla"));
}
/** "भाव 4 में, भाव 3 और 12 का स्वामी" */
export function seat(c: ChartData, g: Graha, hi: boolean): string {
  const r = rules(c, g), h = c.planets[g].house;
  return hi ? `भाव ${h} में${r.length ? `, ${bhav(r, hi)} का स्वामी` : ""}` : `in house ${h}${r.length ? `, lord of ${bhav(r, hi)}` : ""}`;
}
/** Where one graha stands from another: together, helping (kendra, trikona, 3 and 11) or pulling apart (2 and 12, 6 and 8). */
export function between(c: ChartData, a: Graha, b: Graha): { n: number; back: number; k: Tone } {
  const n = houseFrom(c.planets[a].sign_index, c.planets[b].sign_index), back = houseFrom(c.planets[b].sign_index, c.planets[a].sign_index);
  return { n, back, k: n === 1 ? "" : [2, 12, 6, 8].includes(n) ? "bad" : "good" };
}
export const MANGAL = [1, 2, 4, 7, 8, 12];
/** Mangal dosha of one chart, by the rule of the Matching tool. */
export function mangal(c: ChartData) {
  const s = c.planets.Mars.sign_index, house = c.planets.Mars.house, moon = houseFrom(c.planets.Moon.sign_index, s);
  const fromLagna = MANGAL.includes(house), fromMoon = MANGAL.includes(moon), there = fromLagna || fromMoon;
  const lifted = !there ? null : s === 0 || s === 7 ? ("own" as const) : s === 9 ? ("exalted" as const) : null;
  return { house, moon, fromLagna, fromMoon, there, lifted, mild: [0, 7].includes(c.lagna.sign_index), sign: s };
}
/** The running mahadasha and antardasha, and the antardasha after it. Nothing when the 120 years are over. */
export function dashaAt(c: ChartData, at: string): { maha?: Period; antar?: Period; next?: Period } {
  const m = c.dasha.maha, i = running(m, at);
  if (i < 0) return {};
  const list = m[i].antardashas ?? [], k = running(list, at);
  return { maha: m[i], antar: list[k], next: list[k + 1] ?? m[i + 1]?.antardashas?.[0] };
}
/** Two grahas in each other's signs. */
export const exchanges = (c: ChartData): Array<[Graha, Graha]> => SEVEN.flatMap((a, i) => SEVEN.slice(i + 1).filter((b) => SIGN_LORD[c.planets[a].sign_index] === b && SIGN_LORD[c.planets[b].sign_index] === a).map((b): [Graha, Graha] => [a, b]));
/** How a graha stands in one varga. */
const EXALTED: Partial<Record<Graha, number>> = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
export function inVarga(c: ChartData, id: string, g: Graha): { sign: number; house: number; high: "exalted" | "own" | "low" | null; k: Tone } {
  const v = c.vargas[id], sign = v.planets[g], house = houseFrom(v.lagna, sign), up = EXALTED[g];
  const high = up === undefined ? null : sign === up ? "exalted" : SIGN_LORD[sign] === g ? "own" : sign === mod12(up + 6) ? "low" : null;
  const place = TRIK.includes(house) ? -1 : [...KENDRA, ...TRIKONA, 11].includes(house) ? 1 : 0, sum = place + (high === "low" ? -2 : high ? 2 : 0);
  return { sign, house, high, k: sum >= 1 ? "good" : sum < 0 ? "bad" : "mid" };
}
export const HIGH: Record<"exalted" | "own" | "low", Two> = { exalted: { hi: "उच्च", en: "exalted" }, own: { hi: "अपनी राशि में", en: "in its own sign" }, low: { hi: "नीच", en: "debilitated" } };

/* ── strength ── */
export type Power = "strong" | "fair" | "weak";
export const POWER: Record<Power, { hi: string; en: string; k: "good" | "mid" | "bad" }> = {
  strong: { hi: "बली", en: "Strong", k: "good" }, fair: { hi: "मध्यम", en: "Middling", k: "mid" }, weak: { hi: "कमज़ोर", en: "Weak", k: "bad" },
};
/** Why a graha is strong or weak: "उच्च, केंद्र या त्रिकोण में". */
export const because = (s: Standing, hi: boolean) => s.why.map((w) => (hi ? WHY[w].hi : WHY[w].en)).join(", ");
/** A strength in percent, never "100" while it is still below what is needed. */
export const pct = (n: number) => `${n < 100 ? Math.min(99, Math.round(n)) : Math.round(n)}%`;
export const byStrength = (b: BalData) => [...SEVEN].sort((x, y) => b.shadbala[y].percent_strength - b.shadbala[x].percent_strength);

/* ── yogas ── */
/** A yoga is as strong as its weakest maker; of several forms the best one counts. */
export function powerOf(y: FoundYoga, planets: Record<Graha, Standing>): Power {
  const order: Power[] = ["weak", "fair", "strong"];
  const hits = y.hits.map((h) => (h.makers.length ? Math.min(...h.makers.map((g) => order.indexOf(planets[g].level))) : 1));
  return order[Math.max(...hits)];
}
export const makersOf = (y: FoundYoga): Graha[] => [...new Set(y.hits.flatMap((h) => h.makers))];
export interface Speaks { lords: Graha[]; from: string; to: string; full: boolean }
/** When it speaks: antardashas where both lords make the yoga. With one maker: its whole mahadasha, and its antardashas in the others. */
export function timesOf(makers: Graha[], maha: Period[]): Speaks[] {
  if (makers.length !== 1) return maha.filter((m) => makers.includes(m.lord)).flatMap((m) => (m.antardashas ?? []).filter((a) => makers.includes(a.lord)).map((a) => ({ lords: [m.lord, a.lord], from: a.start_time, to: a.end_time, full: true })));
  return maha.flatMap<Speaks>((m) => (m.lord === makers[0] ? [{ lords: [m.lord], from: m.start_time, to: m.end_time, full: true }] : (m.antardashas ?? []).filter((a) => a.lord === makers[0]).map((a) => ({ lords: [m.lord, a.lord], from: a.start_time, to: a.end_time, full: false }))));
}
export const speaksAt = (y: FoundYoga, maha: Period[], at: string) => timesOf(makersOf(y), maha).some((t) => t.full && t.from <= at && at < t.to);
export const yogaName = (y: { hi: string; en: string }, hi: boolean) => (hi ? y.hi : y.en);
/** The good yogas that count, the strongest first; those that a graha makes, before the patterns of all seven. */
export function goodYogas(d: YogaData): FoundYoga[] {
  const rank = { strong: 0, fair: 1, weak: 2 };
  return d.found.filter((y) => y.tone === "good" && !y.silent && makersOf(y).length > 0).map((y, i) => ({ y, i, r: rank[powerOf(y, d.planets)] })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.y);
}

/* ── KP ── */
export const kpVerdict = (t: KpTopic): { k: "good" | "mid" | "bad"; hi: string; en: string } =>
  !t.for.length ? { k: "bad", hi: "वादा नहीं", en: "Not promised" } : t.against.length ? { k: "mid", hi: "मिला-जुला", en: "Mixed" } : { k: "good", hi: "वादा है", en: "Promised" };
/** The four strongest significators of a topic carry its timing. */
export const main4 = (t: KpTopic) => t.givers.slice(0, 4);

/* ── transits ── */
export interface Stay { from: string; to: string | null; house: number }
/** The houses (from the lagna) a graha passes in the months that were asked for, one stretch after the other. */
export function stays(d: GocharData, g: Graha): Stay[] {
  const cuts = d.events.filter((e) => e.planet === g && e.kind === "sign");
  return [{ at: d.at, from_lagna: d.planets[g].from_lagna }, ...cuts].map((e, i) => ({ from: e.at, to: cuts[i]?.at ?? null, house: e.from_lagna }));
}
/** The stretches in which a graha stands in the house or looks at it; neighbours are joined. `to` null = beyond what was asked. */
export function touching(d: GocharData, g: Graha, h: number): Array<{ from: string; to: string | null }> {
  const out: Array<{ from: string; to: string | null }> = [];
  for (const s of stays(d, g)) {
    if (s.house !== h && !looksFrom(g, s.house).includes(h)) continue;
    const last = out[out.length - 1];
    if (last && last.to === s.from) last.to = s.to; else out.push({ from: s.from, to: s.to });
  }
  return out;
}
/** Where two lists of stretches run together. */
export function both(a: Array<{ from: string; to: string | null }>, b: Array<{ from: string; to: string | null }>): Array<{ from: string; to: string | null }> {
  const end = (x: string | null, y: string | null) => (x === null ? y : y === null ? x : x < y ? x : y);
  return a.flatMap((x) => b.map((y) => ({ from: x.from > y.from ? x.from : y.from, to: end(x.to, y.to) })).filter((z) => z.to === null || z.from < z.to)).sort((x, y) => (x.from < y.from ? -1 : 1));
}
/** "12 मार्च 2027 से 4 जून 2027 तक", "अभी से …", or without an end. */
export function span(s: { from: string; to: string | null }, now: string, hi: boolean): string {
  const a = s.from.slice(0, 10) <= now.slice(0, 10) ? (hi ? "अभी से" : "from now") : hi ? `${fmtDate(s.from, hi)} से` : `from ${fmtDate(s.from, hi)}`;
  return s.to === null ? (hi ? `${a} आगे तक` : `${a} on`) : hi ? `${a} ${fmtDate(s.to, hi)} तक` : `${a} to ${fmtDate(s.to, hi)}`;
}
/** "1 साल 6 महीने", "12 दिन": how long lies between two moments, whichever comes first. */
export function gap(a: string, b: string, hi: boolean): string {
  const [x, y] = [a, b].map((s) => s.slice(0, 10)).sort(), n = (s: string) => s.split("-").map(Number), [y1, m1, d1] = n(x), [y2, m2, d2] = n(y);
  const months = (y2 - y1) * 12 + m2 - m1 - (d2 < d1 ? 1 : 0), years = Math.floor(months / 12), rest = months % 12, days = Math.round((Date.parse(y) - Date.parse(x)) / 86400_000);
  const one = (k: number, h: string, e: string) => (k ? [hi ? `${k} ${h}` : `${k} ${e}${k > 1 ? "s" : ""}`] : []);
  return (months < 2 ? one(days, "दिन", "day") : years < 10 ? [...one(years, "साल", "year"), ...one(rest, "महीने", "month")] : one(years, "साल", "year")).join(" ");
}
/** One change of the sky in a few words: "शनि मीन में", "Mars turns retrograde". */
export function skyWord(e: SkyEvent, hi: boolean): string {
  const g = gn(e.planet, hi), o = e.other === "Lagna" ? (hi ? "लग्न" : "lagna") : e.other ? gn(e.other, hi) : "", s = sn(e.sign_index, hi), back = (e.kind === "sign" || e.kind === "star") && RETRO.includes(e.planet) && e.direct === false;
  const star = e.star === undefined ? "" : hi ? NAKSHATRA[e.star].hi : NAKSHATRA[e.star].en;
  switch (e.kind) {
    case "sign": return hi ? `${g} ${back ? "वक्री होकर वापस " : ""}${s} में` : `${g} ${back ? "goes back into" : "enters"} ${s}`;
    case "star": return hi ? `${g} ${back ? "वक्री होकर वापस " : ""}${star} नक्षत्र में` : `${g} ${back ? "goes back into" : "enters"} ${star}`;
    case "pada": return hi ? `${g} ${star} पद ${e.pada} में` : `${g} in ${star}, pada ${e.pada}`;
    case "retro": return hi ? `${g} वक्री` : `${g} turns retrograde`;
    case "direct": return hi ? `${g} मार्गी` : `${g} turns direct`;
    case "sets": return hi ? `${g} अस्त` : `${g} becomes combust`;
    case "rises": return hi ? `${g} उदय` : `${g} rises from combustion`;
    case "meet": return hi ? `${g} और ${o} की युति${e.war ? ", ग्रह युद्ध" : ""}` : `${g} joins ${o}${e.war ? ", a planetary war" : ""}`;
    case "new_moon": return hi ? "अमावस्या" : "New Moon";
    case "full_moon": return hi ? "पूर्णिमा" : "Full Moon";
    case "birth": return hi ? `${g} जन्म के ${o} पर` : `${g} on the birth ${o}`;
    case "eclipse": return eclipseName(e.planet as "Sun" | "Moon", e.type!, hi);
  }
}
const RETRO: Graha[] = ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
/** The houses both Jupiter and Saturn stand in or look at. */
export function doubled(d: GocharData): number[] {
  const reach = (g: Graha) => [d.planets[g].from_lagna, ...looksFrom(g, d.planets[g].from_lagna)], j = reach("Jupiter"), s = reach("Saturn");
  return j.filter((h) => s.includes(h)).sort((a, b) => a - b);
}
