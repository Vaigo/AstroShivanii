/** The same chart counted from another house, or from a graha's sign: the signs and degrees stay where they are, only the
 *  numbers of the houses change. Strength, yogas, the chalit and the dasha dates stay those of the birth lagna. Pure functions. */
import { fmtDate, GRAHAS, mod12, SIGN_LORD, type ChartData, type GocharData, type Graha, type Two } from "./data";
import { bhav, cap, dashaAt, gn, graha, houseFrom, inHouse, kindly, KENDRA, lookingAt, matter, seat, sn, TRIK, TRIKONA, type Line, type Tone } from "./read";

/** The house or the graha the chart is counted from; null = the birth lagna. */
export type Turn = { house: number } | { graha: Graha } | null;
/** The sign that becomes the first house, in the birth chart or in any varga of it. */
export const baseOf = (lagna: number, signs: Record<Graha, number>, t: Turn) => (!t ? lagna : "graha" in t ? signs[t.graha] : mod12(lagna + t.house - 1));
/** The chart with its houses counted from there. `born` keeps the chart as it was, for what only the birth lagna can tell. */
export function turned(c: ChartData, t: Turn): ChartData {
  if (!t) return c;
  const base = "graha" in t ? c.planets[t.graha].sign_index : mod12(c.lagna.sign_index + t.house - 1);
  return {
    ...c, born: c, lagna: { ...c.lagna, sign_index: base },
    planets: Object.fromEntries(GRAHAS.map((g) => [g, { ...c.planets[g], house: houseFrom(base, c.planets[g].sign_index) }])) as ChartData["planets"],
    points: c.points.map((p) => ({ ...p, house: houseFrom(base, p.sign_index) })),
  };
}
/** The sky over a turned chart. */
export function turnedSky(d: GocharData, base: number): GocharData {
  const at = <T extends { sign_index: number; from_lagna: number }>(r: T): T => ({ ...r, from_lagna: houseFrom(base, r.sign_index) });
  return { ...d, planets: Object.fromEntries(GRAHAS.map((g) => [g, at(d.planets[g])])) as GocharData["planets"], events: d.events.map(at) };
}

/** Who, or what, is read from a house taken as the lagna. */
const FROM: Record<number, Two> = { 3: { hi: "छोटे भाई-बहन", en: "a younger sibling" }, 4: { hi: "माता", en: "the mother" }, 5: { hi: "संतान", en: "a child" }, 7: { hi: "जीवनसाथी", en: "the spouse" }, 9: { hi: "पिता", en: "the father" }, 11: { hi: "बड़े भाई-बहन", en: "an elder sibling" } };
export const whose = (h: number, hi: boolean) => (FROM[h] ? (hi ? FROM[h].hi : FROM[h].en) : matter(h, hi));
/** "भाव 7 से", "चंद्र से": also the head of a column counted that way. */
export const turnName = (t: Turn, hi: boolean) => (!t ? (hi ? "लग्न से" : "From lagna") : "graha" in t ? (hi ? `${gn(t.graha, hi)} से` : `From ${gn(t.graha, hi)}`) : hi ? `भाव\u00a0${t.house} से` : `From house\u00a0${t.house}`);
export const turnText = (t: NonNullable<Turn>, hi: boolean) => ("graha" in t ? (hi ? `${gn(t.graha, hi)} की राशि पहला भाव है।` : `The sign of ${gn(t.graha, hi)} is the first house.`)
  : hi ? `भाव ${t.house} लग्न है: ${whose(t.house, hi)} को यहाँ से देखें।` : `House ${t.house} is the lagna: read ${whose(t.house, hi)} from here.`);

/** The turned chart in a few lines, all counted from the new first house. */
export function turnLines(c: ChartData, at: string, hi: boolean): Line[] {
  const s = c.lagna.sign_index, l = SIGN_LORD[s], on = inHouse(c, 1), by = lookingAt(c, 1), all = [...on, ...by], born = c.born?.planets[l].house, end = hi ? "।" : ".", none = hi ? "कोई नहीं" : "none";
  const tone: Tone = !all.length ? "" : all.every((g) => g === l || kindly(c, g)) ? "good" : all.some((g) => g === l || kindly(c, g)) ? "mid" : "bad", h = c.planets[l].house;
  const list = (at: number[]) => { const g = GRAHAS.filter((x) => at.includes(c.planets[x].house)); return g.length ? graha(g, hi) : none; };
  const { maha, antar } = dashaAt(c, at), one = (g: Graha) => `${gn(g, hi)} ${seat(c, g, hi)}`;
  return [
    { k: TRIK.includes(h) ? "bad" : [...KENDRA, ...TRIKONA, 11].includes(h) ? "good" : "mid", b: hi ? `यहाँ का लग्न ${sn(s, hi)}` : `The lagna here is ${sn(s, hi)}`, t: hi ? `स्वामी ${gn(l, hi)} ${seat(c, l, hi)}${born && born !== h ? `। जन्म लग्न से वह भाव ${born} में है` : ""}।` : `Its lord ${gn(l, hi)} sits ${seat(c, l, hi)}${born && born !== h ? `; from the birth lagna that is house ${born}` : ""}.` },
    { k: tone, b: hi ? "इस पहले भाव पर असर" : "Touching this first house", t: hi ? `बैठे: ${on.length ? graha(on, hi) : none}। दृष्टि: ${by.length ? graha(by, hi) : none}।` : `In it: ${on.length ? graha(on, hi) : none}. Looking at it: ${by.length ? graha(by, hi) : none}.` },
    { k: "", b: hi ? "केंद्र और त्रिकोण में" : "In kendras and trikonas", t: hi ? `${list([...KENDRA, ...TRIKONA])}। ${bhav(TRIK, hi)} में: ${list(TRIK)}।` : `${cap(list([...KENDRA, ...TRIKONA]))}. In ${bhav(TRIK, hi)}: ${list(TRIK)}.` },
    ...(maha && antar ? [{ k: "" as Tone, b: hi ? `अभी ${gn(maha.lord, hi)} महादशा, ${gn(antar.lord, hi)} अंतर्दशा` : `Now ${maha.lord} mahadasha, ${antar.lord} antardasha`, t: `${one(maha.lord)}${antar.lord !== maha.lord ? `; ${one(antar.lord)}` : ""}${end} ${hi ? `${fmtDate(antar.end_time, hi)} तक।` : `Until ${fmtDate(antar.end_time, hi)}.`}` }] : []),
  ];
}
