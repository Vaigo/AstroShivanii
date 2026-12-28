/** Everything about one graha, or one house, of the open chart: place, strength, yogas, time and today's sky, from the answers
 *  the tools draw. Pure functions; GrahaCard.tsx only lays them out. A part whose numbers are still on their way is left out. */
import { AVASTHA, degMin, fmtDate, GRAHAS, HOUSE_MEANING, RELATION, SIGN_LORD, type AshtakData, type BalData, type ChartData, type FoundYoga, type GocharData, type Graha, type Period, type YogaData } from "./data";
import {
  and, because, bhav, cap, graha, gn, HIGH, houseFrom, inHouse, inVarga, kindly, lookingAt, lordOf, looksFrom, makersOf, matter, nth, POWER, pct, powerOf, rules, seat, SEVEN, signOf, sn, speaksAt, yogaName, type Line, type Tone,
} from "./read";
import { badhakNote } from "./badhak";
import { MATTERS } from "./topics";

export interface Known { bal: BalData | null; yoga: YogaData | null; ash: AshtakData | null; sky: GocharData | null }
const end = (hi: boolean) => (hi ? "।" : ".");
const none = (hi: boolean) => (hi ? "कोई नहीं" : "none");
const upto = (iso: string, hi: boolean) => (hi ? `${fmtDate(iso, hi)} तक` : `until ${fmtDate(iso, hi)}`);

/* ── a graha ── */
export function placeOf(c: ChartData, g: Graha, hi: boolean): Line[] {
  const p = c.planets[g], r = rules(c, g), l = SIGN_LORD[p.sign_index], beside = inHouse(c, p.house).filter((x) => x !== g), by = lookingAt(c, p.house).filter((x) => x !== g), k = c.karakas[g], own = l === g, tie = !own ? c.friendship[g]?.[l]?.compound : undefined;
  return [
    { k: "", b: hi ? `भाव ${p.house}, ${sn(p.sign_index, hi)} ${degMin(p.degrees)}` : `House ${p.house}, ${sn(p.sign_index, hi)} ${degMin(p.degrees)}`, t: hi ? `${matter(p.house, hi)}। नक्षत्र ${p.nakshatra.name_hi} पद ${p.nakshatra.pada}, स्वामी ${gn(p.nakshatra.lord, hi)}।` : `${cap(matter(p.house, hi))}. Star ${p.nakshatra.name} pada ${p.nakshatra.pada}, lord ${p.nakshatra.lord}.` },
    ...(r.length ? [{ k: "" as Tone, b: hi ? `${bhav(r, hi)} का स्वामी` : `Lord of ${bhav(r, hi)}`, t: cap(r.map((h) => matter(h, hi)).join(", ")) + end(hi) }] : []),
    ...badhakNote(c, g, hi),
    { k: "", b: hi ? "राशि का स्वामी" : "Lord of its sign", t: own ? (hi ? "अपनी ही राशि में है।" : "It is in its own sign.") : hi ? `${gn(l, hi)}, भाव ${c.planets[l].house} में${tie ? `। इससे रिश्ता: ${RELATION[tie].hi}` : ""}।` : `${l}, in house ${c.planets[l].house}${tie ? `. To it: ${RELATION[tie].en.toLowerCase()}` : ""}.` },
    { k: !beside.length && !by.length ? "" : [...beside, ...by].every((x) => kindly(c, x)) ? "good" : [...beside, ...by].some((x) => kindly(c, x)) ? "mid" : "bad", b: hi ? "किसका असर" : "Touched by", t: hi ? `साथ: ${beside.length ? graha(beside, hi) : none(hi)}। दृष्टि: ${by.length ? graha(by, hi) : none(hi)}।` : `With it: ${beside.length ? graha(beside, hi) : none(hi)}. Aspected by: ${by.length ? graha(by, hi) : none(hi)}.` },
    { k: "", b: hi ? "इसकी दृष्टि" : "It looks at", t: cap(bhav(looksFrom(g, p.house).sort((a, b) => a - b), hi)) + end(hi) + (k ? (hi ? ` जैमिनी में ${k.hi}।` : ` In Jaimini it is the ${k.en}.`) : "") },
  ];
}
export function strengthOf(c: ChartData, g: Graha, d: Known, hi: boolean): Line[] {
  const out: Line[] = [], p = c.planets[g], s = d.yoga?.planets[g], r = d.bal?.shadbala[g], word = (k: string) => (AVASTHA[k] ? (hi ? AVASTHA[k].hi : AVASTHA[k].en) : k), v = inVarga(c, "D9", g), V = c.vimshopaka[g].scores["16"];
  if (s) { const w = because(s, hi); out.push({ k: POWER[s.level].k, b: hi ? `कुल मिलाकर ${POWER[s.level].hi}` : `${POWER[s.level].en} on the whole`, t: w ? cap(w) + end(hi) : hi ? "कोई ख़ास बढ़त या कमी नहीं।" : "Nothing marks it up or down." }); }
  if (r) {
    out.push({ k: r.percent_strength >= 100 ? "good" : "bad", b: hi ? `षड्बल ${pct(r.percent_strength)}` : `Shadbala ${pct(r.percent_strength)}`, t: hi ? `${r.total_rupas.toFixed(2)} रूप, चाहिए ${(r.minimum_required / 60).toFixed(1)}।` : `${r.total_rupas.toFixed(2)} rupas; ${(r.minimum_required / 60).toFixed(1)} are needed.` });
    const lean = Math.round(r.ishta_phala) - Math.round(r.kashta_phala);
    out.push({ k: lean > 0 ? "good" : "mid", b: hi ? `इष्ट ${r.ishta_phala.toFixed(0)}, कष्ट ${r.kashta_phala.toFixed(0)}` : `Ishta ${r.ishta_phala.toFixed(0)}, kashta ${r.kashta_phala.toFixed(0)}`, t: lean > 0 ? (hi ? "अपनी दशा में सुख ज़्यादा देता है।" : "It gives more comfort in its dasha.") : lean === 0 ? (hi ? "अपनी दशा में सुख और मेहनत बराबर देता है।" : "Comfort and effort come alike in its dasha.") : hi ? "अपनी दशा में मेहनत ज़्यादा कराता है।" : "It asks for more effort in its dasha." });
  }
  out.push({ k: v.k, b: hi ? `नवांश में ${sn(v.sign, hi)}` : `${sn(v.sign, hi)} in the navamsha`, t: hi ? `भाव ${v.house}${v.high ? `, ${HIGH[v.high].hi}` : ""}। विंशोपक ${V.toFixed(1)} / 20।` : `House ${v.house}${v.high ? `, ${HIGH[v.high].en}` : ""}. Vimshopaka ${V.toFixed(1)} of 20.` });
  if (d.ash && SEVEN.includes(g)) { const n = d.ash.bav[g].points[p.sign_index]; out.push({ k: n >= 5 ? "good" : n === 4 ? "mid" : "bad", b: hi ? `अपने ${n} बिंदु` : `${n} points of its own`, t: hi ? `${sn(p.sign_index, hi)} में, 8 में से। औसत 4।` : `In ${sn(p.sign_index, hi)}, out of 8. The average is 4.` }); }
  out.push({ k: "", b: hi ? "अवस्था" : "Avastha", t: [p.avastha.age, p.avastha.alertness, p.avastha.mood, p.avastha.activity].map(word).join(", ") + end(hi) });
  return out;
}
export const yogasBy = (d: YogaData, g: Graha): FoundYoga[] => d.found.filter((y) => !y.silent && makersOf(y).includes(g));
export function yogaNote(y: FoundYoga, d: YogaData, c: ChartData, at: string, hi: boolean): Line {
  const p = POWER[powerOf(y, d.planets)], now = speaksAt(y, c.dasha.maha, at);
  return { k: y.tone === "hard" ? "bad" : p.k === "bad" ? "mid" : p.k, b: yogaName(y, hi), t: (y.tone === "hard" ? (hi ? "कष्ट वाला योग" : "a difficult yoga") : hi ? p.hi : p.en.toLowerCase()) + (now ? (hi ? ", अभी बोल रहा है" : ", speaking now") : "") };
}
export function timeOf(c: ChartData, g: Graha, at: string, dob: string, hi: boolean): Line[] {
  const m = c.dasha.maha.find((x) => x.lord === g && x.end_time > dob), age = (iso: string) => Math.max(0, Math.floor((Date.parse(iso.slice(0, 10)) - Date.parse(dob)) / 31556952000)), out: Line[] = [];
  if (m) { const on = m.start_time <= at && at < m.end_time; out.push({ k: on ? "good" : "", b: hi ? (on ? "इसकी महादशा चल रही है" : "इसकी महादशा") : on ? "Its mahadasha is running" : "Its mahadasha", t: hi ? `${fmtDate(m.start_time < dob ? dob : m.start_time, hi)} से ${fmtDate(m.end_time, hi)}, आयु ${age(m.start_time)} से ${age(m.end_time)}।` : `${fmtDate(m.start_time < dob ? dob : m.start_time, hi)} to ${fmtDate(m.end_time, hi)}, age ${age(m.start_time)} to ${age(m.end_time)}.` }); }
  const next = c.dasha.maha.flatMap((x) => (x.antardashas ?? []).filter((a) => a.lord === g && a.end_time > at).map((a): { x: Period; a: Period } => ({ x, a }))).slice(0, 3);
  for (const { x, a } of next) out.push({ k: a.start_time <= at ? "good" : "", b: hi ? `${gn(x.lord, hi)} में ${gn(g, hi)}` : `${g} in ${x.lord}`, t: a.start_time <= at ? (hi ? `अभी चल रही है, ${upto(a.end_time, hi)}।` : `Running now, ${upto(a.end_time, hi)}.`) : hi ? `${fmtDate(a.start_time, hi)} से ${fmtDate(a.end_time, hi)}।` : `${fmtDate(a.start_time, hi)} to ${fmtDate(a.end_time, hi)}.` });
  return out;
}
const SLOW: Graha[] = ["Jupiter", "Saturn", "Rahu", "Ketu"];
/** The slow grahas over a sign of the birth chart today: standing in it, or looking at it. */
function press(c: ChartData, sky: GocharData, h: number, hi: boolean): Line {
  const on = GRAHAS.filter((x) => sky.planets[x].from_lagna === h), see = SLOW.filter((x) => !on.includes(x) && looksFrom(x, sky.planets[x].from_lagna).includes(h)), all = [...on, ...see].filter((x) => SLOW.includes(x) || x === "Mars"), good = all.filter((x) => x === "Jupiter").length, hard = all.filter((x) => x !== "Jupiter").length;
  return { k: good && !hard ? "good" : hard && !good ? "bad" : good ? "mid" : "", b: hi ? `आज भाव ${h} पर` : `Over house ${h} today`, t: hi ? `बैठे: ${on.length ? graha(on, hi) : none(hi)}। देखते हैं: ${see.length ? graha(see, hi) : none(hi)}।` : `In it: ${on.length ? graha(on, hi) : none(hi)}. Looking at it: ${see.length ? graha(see, hi) : none(hi)}.` };
}
export function skyOf(c: ChartData, g: Graha, sky: GocharData, hi: boolean): Line[] {
  const p = sky.planets[g], m = p.good ? (p.vedha_by.length ? "mid" : "good") : "bad";
  return [
    { k: m, b: hi ? `${gn(g, hi)} आज ${sn(p.sign_index, hi)} में${p.retrograde && g !== "Rahu" && g !== "Ketu" ? ", वक्री" : ""}` : `${g} is in ${sn(p.sign_index, hi)} today${p.retrograde && g !== "Rahu" && g !== "Ketu" ? ", retrograde" : ""}`, t: hi ? `${c.born ? "यहाँ" : "लग्न"} से भाव ${p.from_lagna}, चंद्र से भाव ${p.from_moon} (${p.good ? "शुभ" : "शुभ नहीं"}${p.good && p.vedha_by.length ? `, ${graha(p.vedha_by, hi)} का वेध` : ""})${p.leaves ? `, ${upto(p.leaves, hi)}` : ""}।` : `House ${p.from_lagna} from ${c.born ? "here" : "the lagna"}, ${p.from_moon} from the Moon (${p.good ? "good" : "not good"}${p.good && p.vedha_by.length ? `, vedha by ${graha(p.vedha_by, hi)}` : ""})${p.leaves ? `, ${upto(p.leaves, hi)}` : ""}.` },
    press(c, sky, c.planets[g].house, hi),
  ];
}

/* ── a house ── */
export function houseLines(c: ChartData, h: number, d: Known, hi: boolean): Line[] {
  const s = signOf(c, h), l = lordOf(c, h), st = d.yoga?.planets[l], on = inHouse(c, h), by = lookingAt(c, h), out: Line[] = [], real = c.born ? houseFrom(c.born.lagna.sign_index, s) : h;
  out.push({ k: "", b: sn(s, hi), t: (hi ? HOUSE_MEANING[h - 1].hi : HOUSE_MEANING[h - 1].en) + end(hi) + (c.born ? (hi ? ` जन्म लग्न से यह भाव ${real} है।` : ` From the birth lagna it is house ${real}.`) : "") }, ...badhakNote(c, h, hi));
  out.push({ k: st ? POWER[st.level].k : "", b: hi ? `स्वामी ${gn(l, hi)}${st ? `, ${POWER[st.level].hi}` : ""}` : `Lord ${l}${st ? `, ${POWER[st.level].en.toLowerCase()}` : ""}`, t: `${cap(seat(c, l, hi))}${st && st.why.length && !c.born ? `${hi ? "। " : "; "}${because(st, hi)}` : ""}${end(hi)}` });
  const tone = (x: Graha[]): Tone => (!x.length ? "" : x.every((g) => g === l || kindly(c, g)) ? "good" : x.some((g) => g === l || kindly(c, g)) ? "mid" : "bad");
  out.push({ k: tone(on), b: hi ? "बैठे ग्रह" : "Grahas in it", t: (on.length ? graha(on, hi) : cap(none(hi))) + end(hi) }, { k: tone(by), b: hi ? "दृष्टि डालते हैं" : "Looking at it", t: (by.length ? graha(by, hi) : cap(none(hi))) + end(hi) });
  if (d.ash) { const n = d.ash.sav[s]; out.push({ k: n >= 30 ? "good" : n >= 25 ? "mid" : "bad", b: hi ? `${n} बिंदु` : `${n} points`, t: hi ? "सर्वाष्टकवर्ग में। 28 औसत है।" : "In the sarvashtakavarga. 28 is the average." }); }
  if (d.bal) { const i = [...d.bal.bhava_bala].sort((a, b) => b.total_virupas - a.total_virupas).findIndex((x) => x.house === real) + 1, r = d.bal.bhava_bala[real - 1].total_rupas; out.push({ k: i <= 4 ? "good" : i <= 8 ? "mid" : "bad", b: hi ? `भाव बल में क्रम ${i}` : `${nth(i)} in Bhava bala`, t: hi ? `${r.toFixed(1)} रूप, बारह भावों में से।` : `${r.toFixed(1)} rupas, among the twelve houses.` }); }
  const go = and(GRAHAS.filter((g) => c.planets[g].chalit === h && c.planets[g].house !== h).map((g) => gn(g, hi)), hi), out_ = and(on.filter((g) => c.planets[g].chalit !== h).map((g) => gn(g, hi)), hi);
  if ((go || out_) && !c.born) out.push({ k: "", b: hi ? "चलित में" : "In the chalit", t: [go && (hi ? `यहाँ आता है: ${go}` : `Comes in: ${go}`), out_ && (hi ? `यहाँ से जाता है: ${out_}` : `${go ? "leaves" : "Leaves"}: ${out_}`)].filter(Boolean).join("; ") + end(hi) });
  if (d.sky) out.push(press(c, d.sky, h, hi));
  return out;
}
/** The questions a house answers. */
export const mattersOf = (h: number) => MATTERS.filter((m) => m.house === h || (h === 11 && m.id === "money") || (h === 6 && m.id === "work") || (h === 9 && m.id === "abroad"));
