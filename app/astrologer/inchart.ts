/** The last line of a word's card: what the word comes to in the open chart. Pure functions over the same answers the tools
 *  draw, so a card never says anything else than the tool. A word without an entry shows its meaning only. */
import {
  AVASTHA, degMin, fmtDate, GRAHAS, KARANA_HI, mod12, MURTI_WORD, running, SIGN_LORD, TARA_WORD, VARA_HI, VARGAS, YOGA_HI,
  type AshtakData, type BalData, type BalRow, type ChartData, type DashaBit, type GocharData, type Graha, type JaiminiData, type KpData, type LkData, type OtherDashaData, type PlanetRow,
  type SadeSatiData, type SbcData, type SpecialData, type SpecialRow, type VarshData, type YogaData,
} from "./data";
import {
  and, between, bhavFor, byStrength, pct, dashaAt, doubled, exchanges, goodYogas, graha, gn, HIGH, houseFrom, inVarga, kpVerdict, lookingAt, lordOf, makersOf, mangal, matter, ORD, seat, SEVEN, sn, yogaName,
} from "./read";
import { badhakLine } from "./badhak";
import { FORT_RING, tripatakiLine } from "./chakras";
import { DASHAS, NAKSHATRA, STAR28, tithi, TOPIC, YOGINI } from "./words";

/** `at`: now, on the birth's clock. */
export interface Open { c: ChartData; hi: boolean; at: string; dob: string }
/** Every answer a card, a summary or a question page can read, by its path on the server. */
export interface Answers {
  bal: BalData; yoga: YogaData; ashtak: AshtakData; gochar: GocharData; sadesati: SadeSatiData; jaimini: JaiminiData; kp: KpData; otherdasha: OtherDashaData; lalkitab: LkData; varsh: VarshData; special: SpecialData; sbc: SbcData;
}
export type Path = keyof Answers;
export interface Teller { /** the answer it reads, null = the chart itself */ path: Path | null; /** the tool that shows it in full */ tool: string; tell: (o: Open, d: unknown) => string }
const LIST = new Map<string, Teller>();
export const tellerOf = (id: string) => LIST.get(id);

const TOOL: Record<Path, string> = { bal: "shadbala", yoga: "yoga", ashtak: "ashtak", gochar: "gochar", sadesati: "sadesati", jaimini: "jaimini", kp: "kp", otherdasha: "otherdasha", lalkitab: "lalkitab", varsh: "varsh", special: "special", sbc: "sbc" };
function ask<P extends Path>(path: P, tells: Record<string, (o: Open, d: Answers[P]) => string>) {
  for (const [id, tell] of Object.entries(tells)) LIST.set(id, { path, tool: TOOL[path], tell: tell as Teller["tell"] });
}
function tell(tool: string, tells: Record<string, (o: Open) => string>) { for (const [id, f] of Object.entries(tells)) LIST.set(id, { path: null, tool, tell: f }); }

/* ── small pieces ── */
const who = (l: Graha[], hi: boolean) => (l.length ? graha(l, hi) : hi ? "कोई नहीं" : "none");
const f1 = (x: number) => x.toFixed(1);
const upto = (iso: string, hi: boolean) => (hi ? `${fmtDate(iso, hi)} तक` : `until ${fmtDate(iso, hi)}`);
const star = (n: { name: string; name_hi: string }, hi: boolean) => (hi ? n.name_hi : n.name);
/** "उच्च: गुरु। नीच: शनि।" Only the parts that hold someone. */
const parts = (list: Array<[string, string, Graha[]]>, hi: boolean, none: [string, string]) => list.filter(([, , g]) => g.length).map(([h, e, g]) => `${hi ? h : e}: ${graha(g, hi)}${hi ? "।" : "."}`).join(" ") || (hi ? none[0] : none[1]);
const flag = (c: ChartData, f: (p: PlanetRow, g: Graha) => boolean) => GRAHAS.filter((g) => f(c.planets[g], g));
const starIndex = (c: ChartData) => Math.floor((c.planets.Moon.sign_index * 30 + c.planets.Moon.degrees) / (360 / 27) + 1e-9);

/* ── the chart itself ── */
const points = (ids: string[]) => ({ c, hi }: Open) => c.points.filter((p) => ids.includes(p.id)).map((p) => (hi ? `${p.hi}: ${sn(p.sign_index, hi)}, भाव ${p.house}` : `${p.en}: ${sn(p.sign_index, hi)}, house ${p.house}`)).join(hi ? "। " : ". ") + (hi ? "।" : ".");
const avastha = (k: "age" | "alertness" | "mood" | "activity") => ({ c, hi }: Open) => {
  const seen = [...new Set(GRAHAS.map((g) => c.planets[g].avastha[k]))];
  return seen.map((a) => `${hi ? AVASTHA[a].hi : AVASTHA[a].en}: ${graha(GRAHAS.filter((g) => c.planets[g].avastha[k] === a), hi)}`).join("; ") + (hi ? "।" : ".");
};
/** A varga read for one house: its lagna and where that house's lord went. */
const variant = (id: string, h: number, nameHi: string, nameEn: string) => ({ c, hi }: Open) => {
  const g = lordOf(c, h), v = inVarga(c, id, g), up = v.high ? `, ${hi ? HIGH[v.high].hi : HIGH[v.high].en}` : "";
  return hi ? `इस वर्ग का लग्न ${sn(c.vargas[id].lagna, hi)}। ${nameHi} ${gn(g, hi)} यहाँ भाव ${v.house} में है${up}।` : `Its lagna is ${sn(c.vargas[id].lagna, hi)}. The ${nameEn}, ${g}, stands in its house ${v.house}${up}.`;
};
/** The lord of a limb of the birth panchang and where it sits. */
const limb = (c: ChartData, g: Graha | null, hi: boolean) => (g ? (hi ? `इसके स्वामी ${gn(g, hi)} ${seat(c, g, hi)}।` : `Its lord ${g} sits ${seat(c, g, hi)}.`) : hi ? "यह स्थिर करण है, इसका स्वामी कोई ग्रह नहीं।" : "It is a fixed karana, which no graha rules.");
tell("main", {
  lagna: ({ c, hi }) => { const l = lordOf(c, 1); return hi ? `${sn(c.lagna.sign_index, hi)} ${c.lagna.dms}। लग्नेश ${gn(l, hi)} ${seat(c, l, hi)}।` : `${sn(c.lagna.sign_index, hi)} ${c.lagna.dms}. Its lord ${l} sits ${seat(c, l, hi)}.`; },
  moonsign: ({ c, hi }) => { const m = c.planets.Moon, l = SIGN_LORD[m.sign_index]; return hi ? `${sn(m.sign_index, hi)}, भाव ${m.house} में। इस राशि का स्वामी ${gn(l, hi)} भाव ${c.planets[l].house} में है।` : `${sn(m.sign_index, hi)}, in house ${m.house}. The lord of this sign, ${gn(l, hi)}, is in house ${c.planets[l].house}.`; },
  nakshatra: ({ c, hi }) => { const m = c.planets.Moon.nakshatra, l = c.lagna.nakshatra; return hi ? `चंद्र ${star(m, hi)} के पद ${m.pada} में, लग्न ${star(l, hi)} के पद ${l.pada} में।` : `The Moon is in ${star(m, hi)}, pada ${m.pada}; the lagna in ${star(l, hi)}, pada ${l.pada}.`; },
  starlord: ({ c, hi }) => { const l = c.planets.Moon.nakshatra.lord, a = c.lagna.nakshatra.lord; return hi ? `चंद्र के नक्षत्र का स्वामी ${gn(l, hi)}, भाव ${c.planets[l].house} में। लग्न के नक्षत्र का स्वामी ${gn(a, hi)}, भाव ${c.planets[a].house} में।` : `The Moon's star lord is ${l}, in house ${c.planets[l].house}. The lagna's star lord is ${a}, in house ${c.planets[a].house}.`; },
  house: ({ c, hi }) => { const at = (l: number[]) => who(GRAHAS.filter((g) => l.includes(c.planets[g].house)), hi); return hi ? `केंद्र (1, 4, 7, 10) में: ${at([1, 4, 7, 10])}। 5 और 9 में: ${at([5, 9])}। 6, 8, 12 में: ${at([6, 8, 12])}।` : `In the kendras (1, 4, 7, 10): ${at([1, 4, 7, 10])}. In 5 and 9: ${at([5, 9])}. In 6, 8, 12: ${at([6, 8, 12])}.`; },
  lord: ({ c, hi }) => ([[1, "लग्नेश", "Lagna lord"], [7, "सप्तमेश", "7th lord"], [10, "दशमेश", "10th lord"]] as const).map(([h, n, e]) => { const g = lordOf(c, h); return hi ? `${n} ${gn(g, hi)} भाव ${c.planets[g].house} में` : `${e} ${g} in house ${c.planets[g].house}`; }).join(", ") + (hi ? "।" : "."),
  state: ({ c, hi }) => parts([["उच्च", "Exalted", flag(c, (p) => p.is_exalted)], ["अपनी राशि में", "In their own signs", flag(c, (p) => p.is_own_sign || p.is_mool_trikona)], ["नीच", "Debilitated", flag(c, (p) => p.is_debilitated)], ["अस्त", "Combust", flag(c, (p) => p.is_combust)], ["वक्री", "Retrograde", flag(c, (p, g) => p.retrograde && g !== "Rahu" && g !== "Ketu")], ["वर्गोत्तम", "Vargottama", flag(c, (p) => p.is_vargottama)]], hi, ["किसी ग्रह पर कोई ख़ास चिह्न नहीं।", "No graha carries a mark."]),
  exalted: ({ c, hi }) => parts([["उच्च", "Exalted", flag(c, (p) => p.is_exalted)], ["नीच", "Debilitated", flag(c, (p) => p.is_debilitated)]], hi, ["न कोई उच्च, न कोई नीच।", "None is exalted and none debilitated."]),
  moola: ({ c, hi }) => parts([["मूलत्रिकोण में", "In moolatrikona", flag(c, (p) => p.is_mool_trikona)], ["अपनी राशि में", "In their own signs", flag(c, (p) => p.is_own_sign && !p.is_mool_trikona)]], hi, ["कोई ग्रह मूलत्रिकोण या अपनी राशि में नहीं।", "No graha is in moolatrikona or in its own sign."]),
  retro: ({ c, hi }) => { const l = flag(c, (p, g) => p.retrograde && g !== "Rahu" && g !== "Ketu"); return l.length ? (hi ? `जन्म के समय वक्री: ${graha(l, hi)}।` : `Retrograde at birth: ${graha(l, hi)}.`) : hi ? "जन्म के समय कोई ग्रह वक्री नहीं था।" : "No graha was retrograde at birth."; },
  combust: ({ c, hi }) => { const l = flag(c, (p) => p.is_combust); return l.length ? (hi ? `अस्त: ${graha(l, hi)}।` : `Combust: ${graha(l, hi)}.`) : hi ? "कोई ग्रह अस्त नहीं।" : "No graha is combust."; },
  vargottama: ({ c, hi }) => { const l = [...(c.lagna.sign_index === c.vargas.D9.lagna ? [hi ? "लग्न" : "the lagna"] : []), ...flag(c, (p) => p.is_vargottama).map((g) => gn(g, hi))]; return l.length ? (hi ? `वर्गोत्तम: ${and(l, hi)}।` : `Vargottama: ${and(l, hi)}.`) : hi ? "कोई नहीं।" : "None."; },
  drishti: ({ c, hi }) => { const m = c.planets.Moon.house, on = (h: number) => who(lookingAt(c, h).filter((g) => h !== m || g !== "Moon"), hi); return hi ? `लग्न पर: ${on(1)}। सप्तम पर: ${on(7)}। चंद्र पर: ${on(m)}।` : `On the lagna: ${on(1)}. On the 7th: ${on(7)}. On the Moon: ${on(m)}.`; },
  chalit: ({ c, hi }) => { const l = flag(c, (p) => p.chalit !== p.house); return l.length ? l.map((g) => (hi ? `${gn(g, hi)} भाव ${c.planets[g].house} से ${c.planets[g].chalit} में` : `${gn(g, hi)} from house ${c.planets[g].house} to ${c.planets[g].chalit}`)).join(", ") + (hi ? "।" : ".") : hi ? "चलित में कोई ग्रह भाव नहीं बदलता।" : "No graha changes its house in the chalit."; },
  shar: ({ c, hi }) => { const g = [...SEVEN].sort((a, b) => Math.abs(c.planets[b].latitude) - Math.abs(c.planets[a].latitude))[0], x = c.planets[g].latitude; return hi ? `सबसे ज़्यादा ${gn(g, hi)} का: ${Math.abs(x).toFixed(2)}° ${x < 0 ? "दक्षिण" : "उत्तर"}।` : `The most is ${g}'s: ${Math.abs(x).toFixed(2)}° ${x < 0 ? "south" : "north"}.`; },
  speciallagna: points(["HL", "SL", "GL"]), upagraha: points(["Gulika", "Mandi", "Yamaghantaka"]),
  friendship: ({ c, hi }) => { const l = lordOf(c, 1), f = c.friendship[l] ?? {}, of = (...w: string[]) => (Object.keys(f) as Graha[]).filter((g) => w.includes(f[g]!.compound)); return hi ? `लग्नेश ${gn(l, hi)} के लिए मित्र: ${who(of("great_friend", "friend"), hi)}। शत्रु: ${who(of("great_enemy", "enemy"), hi)}।` : `For the lagna lord ${l}, friends: ${who(of("great_friend", "friend"), hi)}. Enemies: ${who(of("great_enemy", "enemy"), hi)}.`; },
  av_age: avastha("age"), av_alert: avastha("alertness"), av_mood: avastha("mood"), av_act: avastha("activity"),
  tithi: ({ c, hi }) => (hi ? `जन्म ${c.panchang.tithi.paksha === "Krishna" ? "कृष्ण" : "शुक्ल"} पक्ष की ${c.panchang.tithi.name_hi} को। ${limb(c, c.limb_lords.tithi, hi)}` : `Born on ${tithi(c.panchang.tithi.number - 1).en} of the ${c.panchang.tithi.paksha} paksha. ${limb(c, c.limb_lords.tithi, hi)}`),
  vara: ({ c, hi }) => (hi ? `जन्म ${VARA_HI[c.panchang.vara.name] ?? c.panchang.vara.name} को।` : `Born on a ${c.panchang.vara.name}.`),
  yoga27: ({ c, hi }) => (hi ? `जन्म ${YOGA_HI[c.panchang.yoga.name] ?? c.panchang.yoga.name} योग में। ${limb(c, c.limb_lords.yoga, hi)}` : `Born in ${c.panchang.yoga.name} yoga. ${limb(c, c.limb_lords.yoga, hi)}`),
  karana: ({ c, hi }) => (hi ? `जन्म ${KARANA_HI[c.panchang.karana.name] ?? c.panchang.karana.name} करण में। ${limb(c, c.limb_lords.karana, hi)}` : `Born in ${c.panchang.karana.name} karana. ${limb(c, c.limb_lords.karana, hi)}`),
  horalord: ({ c, hi }) => { const g = c.limb_lords.hora; return hi ? `जन्म ${gn(g, hi)} की होरा में, और ${gn(g, hi)} ${seat(c, g, hi)}।` : `Born in the hora of ${g}, and ${g} sits ${seat(c, g, hi)}.`; },
  masa: ({ c, hi }) => (hi ? `जन्म ${c.panchang.masa.adhika ? "अधिक " : ""}${c.panchang.masa.name_hi} के ${c.panchang.tithi.paksha === "Krishna" ? "कृष्ण" : "शुक्ल"} पक्ष में।` : `Born in the ${c.panchang.tithi.paksha} paksha of ${c.panchang.masa.adhika ? "Adhika " : ""}${c.panchang.masa.name}.`),
  ayanamsa: ({ c, hi }) => (hi ? `जन्म के दिन ${c.ayanamsa.toFixed(4)}°।` : `${c.ayanamsa.toFixed(4)}° on the day of birth.`),
  sunrise: ({ c, hi }) => (hi ? `जन्म की जगह उस दिन सूर्योदय ${c.panchang.sun_rise}, सूर्यास्त ${c.panchang.sun_set}।` : `At the birth place that day the Sun rose at ${c.panchang.sun_rise} and set at ${c.panchang.sun_set}.`),
  exchange: ({ c, hi }) => { const l = exchanges(c); return l.length ? l.map(([a, b]) => (hi ? `${graha([a, b], hi)}: भाव ${c.planets[a].house} और ${c.planets[b].house}` : `${graha([a, b], hi)}: houses ${c.planets[a].house} and ${c.planets[b].house}`)).join("; ") + (hi ? "।" : ".") : hi ? "किसी दो ग्रहों में परिवर्तन नहीं।" : "No two grahas are in exchange."; },
  mangal: ({ c, hi }) => {
    const m = mangal(c), where = hi ? `मंगल लग्न से भाव ${m.house} और चंद्र से भाव ${m.moon} में।` : `Mars is in house ${m.house} from the lagna and ${m.moon} from the Moon.`;
    if (!m.there) return `${where} ${hi ? "मंगल दोष नहीं है।" : "There is no Mangal dosha."}`;
    if (m.lifted) return `${where} ${hi ? `${sn(m.sign, hi)} में मंगल ${m.lifted === "own" ? "अपनी राशि का" : "उच्च का"} है, इसलिए दोष नहीं गिना जाता।` : `In ${sn(m.sign, hi)} Mars is ${m.lifted === "own" ? "in its own sign" : "exalted"}, so the dosha is not counted.`}`;
    return `${where} ${hi ? `${m.fromLagna && m.fromMoon ? "दोनों से" : m.fromLagna ? "लग्न से" : "चंद्र से"} मंगल दोष है${m.mild ? `, पर ${sn(c.lagna.sign_index, hi)} लग्न में हल्का माना जाता है` : ""}।` : `There is a Mangal dosha from ${m.fromLagna && m.fromMoon ? "both" : m.fromLagna ? "the lagna" : "the Moon"}${m.mild ? `, held mild for a ${sn(c.lagna.sign_index, hi)} lagna` : ""}.`}`;
  },
});
tell("varga", {
  varga: ({ c, hi }) => {
    const ids = VARGAS.filter((v) => !v.extra).map((v) => v.id), n = (g: Graha) => ids.filter((id) => { const h = inVarga(c, id, g).high; return h === "exalted" || h === "own"; }).length, order = [...SEVEN].sort((a, b) => n(b) - n(a)), say = (g: Graha) => (hi ? `${gn(g, hi)} ${n(g)} में` : `${g} in ${n(g)}`);
    return hi ? `सोलह वर्गों में से उच्च या अपनी राशि: ${order.slice(0, 2).map(say).join(", ")}, सबसे कम ${say(order[6])}।` : `Exalted or in its own sign, out of sixteen: ${order.slice(0, 2).map(say).join(", ")}, least ${say(order[6])}.`;
  },
  navamsha: ({ c, hi }) => { const n = c.vargas.D9.lagna, l = SIGN_LORD[n], v = inVarga(c, "D9", l), s = inVarga(c, "D9", "Venus"); return hi ? `नवांश लग्न ${sn(n, hi)}, स्वामी ${gn(l, hi)} नवांश के भाव ${v.house} में। शुक्र ${sn(s.sign, hi)} में, भाव ${s.house}।` : `The navamsha lagna is ${sn(n, hi)}; its lord ${l} is in house ${v.house} there. Venus is in ${sn(s.sign, hi)}, house ${s.house}.`; },
  hora2: ({ c, hi }) => {
    const p = c.vargas.D2.planets, at = (s: number) => GRAHAS.filter((g) => p[g] === s), l = lordOf(c, 2);
    if (GRAHAS.every((g) => p[g] === 3 || p[g] === 4)) return hi ? `सूर्य की होरा में: ${who(at(4), hi)}। चंद्र की होरा में: ${who(at(3), hi)}।` : `In the Sun's hora: ${who(at(4), hi)}. In the Moon's hora: ${who(at(3), hi)}.`;
    return hi ? `होरा लग्न ${sn(c.vargas.D2.lagna, hi)}। धन भाव का स्वामी ${gn(l, hi)} यहाँ ${sn(p[l], hi)} में।` : `The hora lagna is ${sn(c.vargas.D2.lagna, hi)}. The 2nd lord ${l} is in ${sn(p[l], hi)} here.`;
  },
  dashamsha: variant("D10", 10, "जन्म का दशमेश", "10th lord of the birth"), saptamsha: variant("D7", 5, "जन्म का पंचमेश", "5th lord of the birth"), chaturthamsha: variant("D4", 4, "जन्म का चतुर्थेश", "4th lord of the birth"),
  vimshopaka: ({ c, hi }) => { const V = (g: Graha) => c.vimshopaka[g].scores["16"], o = [...SEVEN].sort((a, b) => V(b) - V(a)); return hi ? `सबसे ऊपर ${gn(o[0], hi)} (${f1(V(o[0]))}) और ${gn(o[1], hi)} (${f1(V(o[1]))}), सबसे नीचे ${gn(o[6], hi)} (${f1(V(o[6]))})।` : `Highest ${o[0]} (${f1(V(o[0]))}) and ${o[1]} (${f1(V(o[1]))}), lowest ${o[6]} (${f1(V(o[6]))}).`; },
});

/* ── dasha ── */
const over = (hi: boolean) => (hi ? "120 साल की दशाएँ पूरी हो चुकी हैं।" : "The dashas of 120 years are over.");
tell("dasha", {
  vimshottari: ({ c, hi, at }) => { const { maha, antar, next } = dashaAt(c, at); return !maha || !antar ? over(hi) : hi ? `अभी ${gn(maha.lord, hi)} महादशा में ${gn(antar.lord, hi)} अंतर्दशा, ${upto(antar.end_time, hi)}।${next ? ` उसके बाद ${gn(next.lord, hi)}।` : ""}` : `Now the ${antar.lord} antardasha of ${maha.lord}, ${upto(antar.end_time, hi)}.${next ? ` Then ${next.lord}.` : ""}`; },
  mahadasha: ({ c, hi, at }) => { const { maha } = dashaAt(c, at); return !maha ? over(hi) : hi ? `अभी ${gn(maha.lord, hi)}, ${upto(maha.end_time, hi)}। ${gn(maha.lord, hi)} ${seat(c, maha.lord, hi)}।` : `Now ${maha.lord}, ${upto(maha.end_time, hi)}. It sits ${seat(c, maha.lord, hi)}.`; },
  antardasha: ({ c, hi, at }) => { const { maha, antar } = dashaAt(c, at); return !maha || !antar ? over(hi) : hi ? `अभी ${gn(antar.lord, hi)}, ${upto(antar.end_time, hi)}। ${gn(antar.lord, hi)} ${seat(c, antar.lord, hi)}।${antar.lord !== maha.lord ? ` महादशा स्वामी से ${ORD[between(c, maha.lord, antar.lord).n]} में।` : ""}` : `Now ${antar.lord}, ${upto(antar.end_time, hi)}. It sits ${seat(c, antar.lord, hi)}.${antar.lord !== maha.lord ? ` Counted from the mahadasha lord: ${between(c, maha.lord, antar.lord).n}.` : ""}`; },
  pratyantar: ({ c, hi, at }) => { const { maha, antar } = dashaAt(c, at); return !maha || !antar ? over(hi) : hi ? `अभी ${gn(maha.lord, hi)} में ${gn(antar.lord, hi)} की अंतर्दशा है; पहला प्रत्यंतर ${gn(antar.lord, hi)} का ही होता है।` : `The ${antar.lord} antardasha of ${maha.lord} runs now; its first pratyantar is ${antar.lord}'s own.`; },
  balance: ({ c, hi }) => { const b = c.dasha.balance; return hi ? `जन्म के समय ${gn(b.lord, hi)} की महादशा के ${b.years} साल, ${b.months} महीने, ${b.days} दिन बाक़ी थे।` : `At birth ${b.years} years, ${b.months} months and ${b.days} days of the ${b.lord} mahadasha were left.`; },
});

/* ── yogas ── */
ask("yoga", {
  yoga: ({ hi }, d) => { const good = d.found.filter((y) => y.tone === "good" && !y.silent).length, hard = d.found.filter((y) => y.tone === "hard" && !y.silent).length, top = goodYogas(d)[0]; return hi ? `${d.found.length + d.absent.length} में से शुभ ${good} और कष्ट वाले ${hard} बने हैं।${top ? ` सबसे आगे ${yogaName(top, hi)} (${graha(makersOf(top), hi)})।` : ""}` : `Of ${d.found.length + d.absent.length}, ${good} good and ${hard} difficult ones are formed.${top ? ` The leading one is ${yogaName(top, hi)} (${graha(makersOf(top), hi)}).` : ""}`; },
  neechabhanga: ({ c, hi }, d) => {
    const low = GRAHAS.filter((g) => c.planets[g].is_debilitated), y = d.found.find((x) => x.id === "neecha_bhanga"), saved = low.filter((g) => y && makersOf(y).includes(g));
    if (!low.length) return hi ? "कोई ग्रह नीच का नहीं, इसलिए नीच भंग का सवाल नहीं।" : "No graha is debilitated, so the question does not come up.";
    return saved.length ? (hi ? `नीच: ${graha(low, hi)}। नीच भंग मिलता है: ${graha(saved, hi)}।` : `Debilitated: ${graha(low, hi)}. The fall is cancelled for ${graha(saved, hi)}.`) : hi ? `नीच: ${graha(low, hi)}। नीच भंग नहीं बनता।` : `Debilitated: ${graha(low, hi)}. The fall is not cancelled.`;
  },
  kalasarpa: ({ c, hi }, d) => { const R = c.planets.Rahu.house, K = c.planets.Ketu.house, on = d.found.some((y) => y.id === "kala_sarpa"); return hi ? `राहु भाव ${R} में, केतु भाव ${K} में। ${on ? "सातों ग्रह इनके एक ओर हैं, योग बनता है।" : "ग्रह दोनों ओर हैं, योग नहीं बनता।"}` : `Rahu in house ${R}, Ketu in house ${K}. ${on ? "All seven grahas are on one side of them: the yoga is formed." : "Grahas are on both sides: the yoga is not formed."}`; },
});

/* ── strength ── */
/** The highest and the lowest of the seven, with everyone who shares the value. */
const most = (get: (r: BalRow) => number, digits = 1) => ({ hi }: Open, d: BalData) => {
  const v = (g: Graha) => get(d.shadbala[g]).toFixed(digits), o = SEVEN.map((g) => +v(g)), n = (x: number) => { const at = x.toFixed(digits); return `${graha(SEVEN.filter((g) => v(g) === at), hi)} (${at})`; }, top = Math.max(...o), low = Math.min(...o);
  return top === low ? (hi ? `सातों का बराबर, ${top.toFixed(digits)}।` : `The same for all seven, ${top.toFixed(digits)}.`) : hi ? `सबसे ज़्यादा ${n(top)}, सबसे कम ${n(low)}।` : `Most: ${n(top)}. Least: ${n(low)}.`;
};
const st = (k: string) => most((r) => r.sthana_parts[k]), kl = (k: string) => most((r) => r.kaal_parts[k]);
ask("bal", {
  shadbala: ({ hi }, d) => { const o = byStrength(d), n = (g: Graha) => `${gn(g, hi)} (${pct(d.shadbala[g].percent_strength)})`, low = o.filter((g) => d.shadbala[g].percent_strength < 100); return hi ? `सबसे बली ${n(o[0])}, सबसे कमज़ोर ${n(o[6])}। ${low.length ? `100% से कम: ${graha(low, hi)}।` : "सातों का बल पूरा है।"}` : `Strongest ${n(o[0])}, weakest ${n(o[6])}. ${low.length ? `Below 100%: ${graha(low, hi)}.` : "All seven have full strength."}`; },
  sthana: most((r) => r.sthana_bala), dig: most((r) => r.dig_bala), kaal: most((r) => r.kaal_bala), naisargika: most((r) => r.naisargika_bala), drik: most((r) => r.drik_bala), rupa: most((r) => r.total_rupas, 2),
  chesta: ({ hi }, d) => { const o = SEVEN.filter((g) => d.shadbala[g].chesta_counted).sort((a, b) => d.shadbala[b].chesta_bala - d.shadbala[a].chesta_bala), n = (g: Graha) => `${gn(g, hi)} (${f1(d.shadbala[g].chesta_bala)})`; return hi ? `सबसे ज़्यादा ${n(o[0])}, सबसे कम ${n(o[o.length - 1])}।` : `Most: ${n(o[0])}. Least: ${n(o[o.length - 1])}.`; },
  p_uchcha: st("uchcha"), p_sapta: st("saptavargaja"), p_oja: st("ojayugma"), p_kendra: st("kendradi"), p_drek: st("drekkana"), p_nat: kl("natonnata"), p_paksha: kl("paksha"), p_tri: kl("tribhaga"), p_ayana: kl("ayana"),
  sight: ({ c, hi }, d) => { const f = d.aspects.houses[0].from, l = GRAHAS.filter((g) => (f[g] ?? 0) >= 50).sort((a, b) => f[b]! - f[a]!), t = l.map((g) => `${gn(g, hi)} ${Math.round(f[g]!)}`).join(", "); return hi ? `लग्न (${sn(c.lagna.sign_index, hi)}) पर आधी से ज़्यादा दृष्टि: ${t || "किसी की नहीं"}।` : `More than half an aspect on the lagna (${sn(c.lagna.sign_index, hi)}): ${t || "none"}.`; },
  p_lords: ({ hi }, d) => { const l = d.lords, n = (k: string) => gn(l[k], hi); return hi ? `वर्ष का स्वामी ${n("year_lord")}, मास का ${n("month_lord")}, वार का ${n("weekday_lord")}, होरा का ${n("hora_lord")}।` : `Lord of the year ${n("year_lord")}, of the month ${n("month_lord")}, of the day ${n("weekday_lord")}, of the hora ${n("hora_lord")}.`; },
  ishta: ({ hi }, d) => { const S = d.shadbala, a = [...SEVEN].sort((x, y) => S[y].ishta_phala - S[x].ishta_phala)[0], b = [...SEVEN].sort((x, y) => S[y].kashta_phala - S[x].kashta_phala)[0]; return hi ? `सबसे ज़्यादा इष्ट ${gn(a, hi)} का (${f1(S[a].ishta_phala)}), सबसे ज़्यादा कष्ट ${gn(b, hi)} का (${f1(S[b].kashta_phala)})।` : `Most ishta: ${a} (${f1(S[a].ishta_phala)}). Most kashta: ${b} (${f1(S[b].kashta_phala)}).`; },
  bhavabala: ({ hi }, d) => { const h = [...d.bhava_bala].sort((a, b) => b.total_virupas - a.total_virupas).map((x) => x.house); return hi ? `सबसे बली ${bhavFor(h.slice(0, 2), hi)}। सबसे कमज़ोर ${bhavFor(h.slice(-2), hi)}।` : `Strongest ${bhavFor(h.slice(0, 2), hi)}. Weakest ${bhavFor(h.slice(-2), hi)}.`; },
});
ask("ashtak", {
  bindu: ({ c, hi }, d) => (hi ? "जहाँ बैठे हैं, वहाँ अपने बिंदु: " : "Their own points where they sit: ") + SEVEN.map((g) => `${gn(g, hi)} ${d.bav[g].points[c.planets[g].sign_index]}`).join(", ") + (hi ? "।" : "."),
  sav: ({ c, hi }, d) => { const h = d.sav.map((v, s) => ({ v, h: houseFrom(c.lagna.sign_index, s) })).sort((a, b) => b.v - a.v || a.h - b.h), n = (x: { v: number; h: number }) => (hi ? `भाव ${x.h} (${x.v})` : `house ${x.h} (${x.v})`); return hi ? `सबसे ज़्यादा ${n(h[0])} और ${n(h[1])}, सबसे कम ${n(h[11])} और ${n(h[10])}।` : `Most: ${n(h[0])} and ${n(h[1])}. Least: ${n(h[11])} and ${n(h[10])}.`; },
  pinda: ({ hi }, d) => { const v = (g: Graha) => d.bav[g].pinda.sodhya_pinda, o = [...SEVEN].sort((a, b) => v(b) - v(a)); return hi ? `सबसे ज़्यादा ${gn(o[0], hi)} (${v(o[0])}), सबसे कम ${gn(o[6], hi)} (${v(o[6])})।` : `Most: ${o[0]} (${v(o[0])}). Least: ${o[6]} (${v(o[6])}).`; },
  prastara: ({ c, hi }, d) => { const s = c.planets.Jupiter.sign_index, by = SEVEN.filter((g) => d.bav.Jupiter.givers[g][s]), l = d.bav.Jupiter.givers.Ascendant[s]; return hi ? `गुरु जहाँ बैठा है (${sn(s, hi)}), वहाँ उसे बिंदु देते हैं: ${and([...by.map((g) => gn(g, hi)), ...(l ? ["लग्न"] : [])], hi) || "कोई नहीं"}।` : `Where Jupiter sits (${sn(s, hi)}) it gets points from ${and([...by, ...(l ? ["the lagna"] : [])], hi) || "none"}.`; },
});

/* ── transits: the sky of this hour ── */
const slow = (hi: boolean, f: (g: Graha) => string) => (["Jupiter", "Saturn", "Rahu"] as Graha[]).map((g) => `${gn(g, hi)} ${f(g)}`).join(", ") + (hi ? "।" : ".");
ask("gochar", {
  gochar: ({ hi }, d) => (hi ? "आज लग्न से: " : "Today from the lagna: ") + slow(hi, (g) => (hi ? `भाव ${d.planets[g].from_lagna}` : `house ${d.planets[g].from_lagna}`)),
  frommoon: ({ hi }, d) => (hi ? `आज चंद्र राशि से शुभ जगह पर: ${who(GRAHAS.filter((g) => d.planets[g].good), hi)}।` : `In a good place from the Moon sign today: ${who(GRAHAS.filter((g) => d.planets[g].good), hi)}.`),
  vedha_g: ({ hi }, d) => { const l = GRAHAS.filter((g) => d.planets[g].good && d.planets[g].vedha_by.length); return l.length ? (hi ? `आज रुका हुआ शुभ फल: ${l.map((g) => `${gn(g, hi)} (${graha(d.planets[g].vedha_by, hi)} से)`).join(", ")}।` : `Good results held back today: ${l.map((g) => `${g} (by ${graha(d.planets[g].vedha_by, hi)})`).join(", ")}.`) : hi ? "आज किसी शुभ गोचर पर वेध नहीं।" : "No good transit is under a vedha today."; },
  murti: ({ hi }, d) => (hi ? "अभी: " : "Now: ") + slow(hi, (g) => { const m = d.planets[g].murti; return m ? (hi ? MURTI_WORD[m].hi : MURTI_WORD[m].en.toLowerCase()) : "–"; }),
  kakshya: ({ hi }, d) => (["Jupiter", "Saturn"] as Graha[]).map((g) => { const k = d.planets[g].kakshya!, l = k.lord === "Ascendant" ? (hi ? "लग्न" : "the lagna") : gn(k.lord, hi); return hi ? `${gn(g, hi)} आज ${l} की कक्षा में, बिंदु ${k.point ? "है" : "नहीं है"}` : `${g} is in the kakshya of ${l} today, ${k.point ? "with" : "without"} a point`; }).join(hi ? "। " : ". ") + (hi ? "।" : "."),
  doubletransit: ({ hi }, d) => { const l = doubled(d); return l.length ? (hi ? `आज गुरु और शनि दोनों का असर: ${bhavFor(l, hi)}।` : `Touched by both Jupiter and Saturn today: ${bhavFor(l, hi)}.`) : hi ? "आज कोई भाव ऐसा नहीं जिसे दोनों छू रहे हों।" : "No house is touched by both today."; },
  tarabala: ({ hi }, d) => { const t = TARA_WORD[d.planets.Moon.tara]; return !t ? "" : hi ? `आज का चंद्र जन्म नक्षत्र से ${t.hi} तारा में है: ${t.good === null ? "मध्यम" : t.good ? "अच्छा" : "अच्छा नहीं"}।` : `Today's Moon is in the ${t.en} tara from the birth star: ${t.good === null ? "middling" : t.good ? "good" : "not good"}.`; },
  chandrabala: ({ hi }, d) => { const m = d.planets.Moon; return hi ? `आज का चंद्र जन्म राशि से भाव ${m.from_moon} में है: ${m.good ? "बल मिलता है" : "बल नहीं मिलता"}।` : `Today's Moon is in house ${m.from_moon} from the birth sign: ${m.good ? "it gives strength" : "no strength from it"}.`; },
});
const spell = (kind: (n: string) => boolean, nameHi: string, nameEn: string) => ({ hi, at }: Open, d: SadeSatiData) => { const now = d.spells.find((s) => kind(s.name) && s.start <= at && at < s.end), next = d.spells.find((s) => kind(s.name) && s.start > at); return now ? (hi ? `अभी ${nameHi} चल रही है, ${upto(now.end, hi)}।` : `${nameEn} is running now, ${upto(now.end, hi)}.`) : (hi ? `अभी ${nameHi} नहीं है।` : `No ${nameEn} now.`) + (next ? (hi ? ` अगली ${fmtDate(next.start, hi)} से।` : ` The next begins on ${fmtDate(next.start, hi)}.`) : ""); };
ask("sadesati", { sadesati: spell((n) => n === "sadesati", "साढ़े साती", "Sade Sati"), dhaiya: spell((n) => n !== "sadesati", "ढैया", "Dhaiya") });

/* ── Jaimini, the other dashas ── */
ask("jaimini", {
  karaka: ({ hi }, d) => { const K = d.karakas["8"], n = (i: number) => (hi ? `${K[i].karaka_hi} ${gn(K[i].planet, hi)}` : `${K[i].karaka} ${K[i].planet}`); return `${n(0)}, ${n(1)}, ${n(K.length - 1)}${hi ? "।" : "."}`; },
  karakamsha: ({ hi }, d) => { const l = GRAHAS.filter((g) => d.navamsa[g] === d.karakamsha && g !== d.atmakaraka); return hi ? `${sn(d.karakamsha, hi)}। आत्मकारक ${gn(d.atmakaraka, hi)} के साथ वहाँ: ${who(l, hi)}।` : `${sn(d.karakamsha, hi)}. With the Atmakaraka ${d.atmakaraka} there: ${who(l, hi)}.`; },
  grahaarudha: ({ hi }, d) => { const at = (g: Graha) => d.graha_padas.filter((p) => p.graha === g).map((p) => sn(p.sign_index, hi)).join(hi ? " और " : " and "), l: Graha[] = ["Sun", "Moon", "Venus"]; return l.map((g) => (hi ? `${gn(g, hi)} का ${at(g)}` : `${g}: ${at(g)}`)).join(hi ? ", " : "; ") + (hi ? "।" : "."); },
  arudha: ({ hi }, d) => { const p = d.padas.find((x) => x.of_house === 1)!, l = GRAHAS.filter((g) => d.signs[g] === p.sign_index); return hi ? `आरूढ़ लग्न ${sn(p.sign_index, hi)}, भाव ${p.house} में। वहाँ बैठे ग्रह: ${who(l, hi)}।` : `The Arudha lagna is ${sn(p.sign_index, hi)}, house ${p.house}. Grahas there: ${who(l, hi)}.`; },
  upapada: ({ hi }, d) => { const p = d.padas.find((x) => x.of_house === 12)!, two = mod12(p.sign_index + 1), l = GRAHAS.filter((g) => d.signs[g] === two); return hi ? `${sn(p.sign_index, hi)}, भाव ${p.house} में। उससे दूसरी राशि ${sn(two, hi)}, वहाँ: ${who(l, hi)}।` : `${sn(p.sign_index, hi)}, house ${p.house}. The 2nd from it is ${sn(two, hi)}, holding ${who(l, hi)}.`; },
  argala: ({ hi }, d) => { const l = d.argala[d.lagna].filter((a) => a.by.length); return l.length ? (hi ? "लग्न पर अर्गला: " : "Argala on the lagna: ") + l.map((a) => (hi ? `भाव ${a.from} से ${graha(a.by, hi)}${a.stopped_by.length ? ` (रोक: ${graha(a.stopped_by, hi)})` : ""}` : `from house ${a.from} by ${graha(a.by, hi)}${a.stopped_by.length ? ` (opposed by ${graha(a.stopped_by, hi)})` : ""}`)).join("; ") + (hi ? "।" : ".") : hi ? "लग्न पर कोई अर्गला नहीं।" : "There is no argala on the lagna."; },
  rasidrishti: ({ hi }, d) => { const s = d.drishti[d.lagna], l = GRAHAS.filter((g) => s.includes(d.signs[g])); return hi ? `लग्न ${sn(d.lagna, hi)} को देखती राशियाँ: ${and(s.map((x) => sn(x, hi)), hi)}। वहाँ बैठे ग्रह: ${who(l, hi)}।` : `Signs that look at the lagna ${sn(d.lagna, hi)}: ${and(s.map((x) => sn(x, hi)), hi)}. Grahas in them: ${who(l, hi)}.`; },
  chara: ({ hi, at }, d) => { const p = d.chara.char_dasha.find((x) => x.start_time <= at && at < x.end_time); return !p ? "" : hi ? `अभी ${sn(p.sign_index, hi)} की, ${upto(p.end_time, hi)}। यह लग्न से भाव ${houseFrom(d.lagna, p.sign_index)} है।` : `Now ${sn(p.sign_index, hi)}, ${upto(p.end_time, hi)}. It is house ${houseFrom(d.lagna, p.sign_index)} from the lagna.`; },
});
const other = (id: string) => ({ hi, at }: Open, d: OtherDashaData) => {
  const x = d.dashas[id], p: DashaBit | undefined = x.periods[running(x.periods, at)], name = DASHAS.find((q) => q.id === id)!;
  if (x.applies === false) return hi ? `इस कुंडली में ${name.hi} की शर्त पूरी नहीं होती।` : `The condition of ${name.en} is not met in this chart.`;
  if (!p) return "";
  const lord = id === "yogini" && p.lord ? YOGINI[p.lord] : null, n = lord ? (hi ? lord.hi : lord.en) : p.lord ? gn(p.lord, hi) : sn(p.sign!, hi);
  return hi ? `अभी ${n} की दशा, ${upto(p.end_time, hi)}।` : `Now ${n}, ${upto(p.end_time, hi)}.`;
};
ask("otherdasha", { yogini: other("yogini"), ashtottari: other("ashtottari"), kalachakra: other("kalachakra"), narayana: other("narayana") });

/* ── KP ── */
ask("kp", {
  cusp: ({ hi }, d) => ([[1, "लग्न", "Lagna"], [7, "सप्तम", "7th"], [10, "दशम", "10th"]] as const).map(([h, n, e]) => `${hi ? n : e} ${sn(d.cusps[h - 1].sign_index, hi)} ${degMin(d.cusps[h - 1].longitude)}`).join(", ") + (hi ? "।" : "."),
  sublord: ({ hi }, d) => (hi ? "उप स्वामी: " : "Sub lords: ") + ([[1, "लग्न", "lagna"], [7, "सप्तम", "7th"], [10, "दशम", "10th"], [11, "लाभ", "11th"]] as const).map(([h, n, e]) => `${hi ? n : e} ${gn(d.cusps[h - 1].lords[2], hi)}`).join(", ") + (hi ? "।" : "."),
  significator: ({ hi }, d) => { const of = (h: number) => who([...new Set(d.houses[h - 1].flat())], hi); return hi ? `बली से शुरू करके, भाव 7: ${of(7)}। भाव 10: ${of(10)}।` : `Strongest first, house 7: ${of(7)}. House 10: ${of(10)}.`; },
  ruling: ({ hi }, d) => (hi ? `जन्म के शासक ग्रह: ${who([...new Set(d.ruling.rows.map((r) => r.planet))], hi)}।` : `Ruling planets of the birth: ${who([...new Set(d.ruling.rows.map((r) => r.planet))], hi)}.`),
  kppromise: ({ hi }, d) => { const of = (k: string) => d.topics.filter((t) => kpVerdict(t).k === k).map((t) => (hi ? TOPIC[t.id].hi : TOPIC[t.id].en)), list = (l: string[]) => l.join("; ") || (hi ? "कोई नहीं" : "none"); return hi ? `वादा है: ${list(of("good"))}। वादा नहीं: ${list(of("bad"))}।` : `Promised: ${list(of("good"))}. Not promised: ${list(of("bad"))}.`; },
});

/* ── Lal Kitab, the running year ── */
ask("lalkitab", {
  lk: ({ hi }, d) => GRAHAS.map((g) => `${gn(g, hi)} ${d.houses[g]}`).join(", ") + (hi ? "। (घर)" : ". (houses)"),
  lk_pakka: ({ hi }, d) => (hi ? `अपने पक्के घर में: ${who(GRAHAS.filter((g) => d.planets[g].pakka), hi)}।` : `In their pakka ghar: ${who(GRAHAS.filter((g) => d.planets[g].pakka), hi)}.`),
  lk_asleep: ({ hi }, d) => (hi ? `सोए ग्रह: ${who(GRAHAS.filter((g) => d.planets[g].asleep), hi)}।` : `Asleep: ${who(GRAHAS.filter((g) => d.planets[g].asleep), hi)}.`),
  lk_debt: ({ hi }, d) => (d.debts.length ? (hi ? `${d.debts.length === 1 ? "एक ऋण बनता है" : `${d.debts.length} ऋण बनते हैं`}। जिन ग्रहों पर असर है: ${graha([...new Set(d.debts.map((x) => x.harmed))], hi)}।` : `${d.debts.length === 1 ? "One is" : `${d.debts.length} are`} formed. Pressed by it: ${graha([...new Set(d.debts.map((x) => x.harmed))], hi)}.`) : hi ? "कोई ऋण नहीं बनता।" : "None is formed."),
  lk_cycle: ({ hi, at }, d) => { const day = at.slice(0, 10), p = d.cycle.find((x) => x.start <= day && day < x.end); return !p ? "" : hi ? `अभी ${gn(p.planet, hi)} का समय, ${upto(p.end, hi)}।` : `Now the time of ${p.planet}, ${upto(p.end, hi)}.`; },
  lk_gift: ({ hi }, d) => (d.charity.length ? (hi ? `इस कुंडली में ऐसी मनाही है (${d.charity.length}), लाल किताब के पेज पर लिखी है।` : `This chart has some (${d.charity.length}), written on the Lal Kitab page.`) : hi ? "इस कुंडली में ऐसी कोई मनाही नहीं।" : "This chart has none."),
});
const bala = (get: (b: VarshData["bala"][string]) => number, of: number) => ({ hi }: Open, d: VarshData) => { const l = SEVEN.filter((g) => d.bala[g]).sort((a, b) => get(d.bala[b]) - get(d.bala[a])), n = (g: Graha) => `${gn(g, hi)} (${+get(d.bala[g]).toFixed(1)})`; return hi ? `इस साल सबसे ऊपर ${n(l[0])}, सबसे नीचे ${n(l[l.length - 1])}, ${of} में से।` : `This year the highest is ${n(l[0])}, the lowest ${n(l[l.length - 1])}, out of ${of}.`; };
ask("varsh", {
  varsh: ({ hi }, d) => (hi ? `चल रहा साल ${fmtDate(d.at, hi)} से। वर्ष लग्न ${sn(d.lagna.sign_index, hi)}, वर्षेश ${gn(d.year_lord.planet, hi)}।` : `The running year began on ${fmtDate(d.at, hi)}. Year lagna ${sn(d.lagna.sign_index, hi)}, year lord ${d.year_lord.planet}.`),
  tripataki: ({ hi, at }, d) => tripatakiLine(d, at, hi).t,
  muntha: ({ hi }, d) => (hi ? `इस साल ${sn(d.muntha.sign_index, hi)} में, वर्ष कुंडली के भाव ${d.muntha.house} में (${matter(d.muntha.house, hi)})।` : `This year in ${sn(d.muntha.sign_index, hi)}, house ${d.muntha.house} of the year chart (${matter(d.muntha.house, hi)}).`),
  varshesha: ({ hi }, d) => (hi ? `इस साल ${gn(d.year_lord.planet, hi)}, बल ${f1(d.year_lord.bala)} / 20, वर्ष कुंडली के भाव ${d.year_lord.house} में।` : `This year ${d.year_lord.planet}, strength ${f1(d.year_lord.bala)} of 20, in house ${d.year_lord.house} of the year chart.`),
  pancha: bala((b) => b.pancha.total, 20), dwadasha: bala((b) => b.dwadasha, 12), harsha: bala((b) => b.harsha.total, 20),
  mudda: ({ hi, at }, d) => { const day = at.slice(0, 10), p = d.mudda.find((x) => x.start_date <= day && day < x.end_date); return !p ? "" : hi ? `अभी ${gn(p.planet, hi)} की, ${upto(p.end_date, hi)}।` : `Now ${p.planet}, ${upto(p.end_date, hi)}.`; },
});

/* ── special degrees and stars ── */
const ghati = (x: number, hi: boolean) => { const pala = Math.round(x * 60); return hi ? `${Math.floor(pala / 60)} घटी ${pala % 60} पल` : `${Math.floor(pala / 60)} ghati ${pala % 60} pala`; };
type Row = "Lagna" | Graha;
const those = (d: SpecialData, f: (r: SpecialRow) => unknown, hi: boolean) => (["Lagna", ...GRAHAS] as Row[]).filter((b) => f(d.rows[b])).map((b) => (b === "Lagna" ? (hi ? "लग्न" : "the lagna") : gn(b, hi)));
const found = (f: (r: SpecialRow) => unknown, hiNone: string, enNone: string) => ({ hi }: Open, d: SpecialData) => { const l = those(d, f, hi); return l.length ? (hi ? `इसमें: ${and(l, hi)}।` : `In it: ${and(l, hi)}.`) : hi ? hiNone : enNone; };
ask("special", {
  ishtakaal: ({ hi }, d) => `${ghati(d.ghatis, hi)}${hi ? "।" : "."}`,
  bhayat: ({ hi }, d) => (hi ? `भयात ${ghati(d.passed, hi)}, भभोग ${ghati(d.whole, hi)}।` : `Bhayat ${ghati(d.passed, hi)}, bhabhog ${ghati(d.whole, hi)}.`),
  mrityu: found((r) => r.mrityu?.inside, "कोई ग्रह इस अंश में नहीं।", "No graha is in this degree."), pushkara: found((r) => r.pushkara_bhaga || r.pushkara_navamsha, "कोई ग्रह पुष्कर में नहीं।", "No graha is in pushkara."), gandanta: found((r) => r.gandanta !== null, "कोई ग्रह गंडांत में नहीं।", "No graha is in gandanta."), marana: found((r) => r.marana, "कोई ग्रह अपने मारण स्थान में नहीं।", "No graha is in its marana sthana."),
  gandmool: ({ hi }, d) => { const m = d.rows.Moon, n = star(m.nakshatra, hi); return hi ? `जन्म नक्षत्र ${n}, पद ${m.nakshatra.pada}: गंडमूल ${m.gandmool ? "है" : "नहीं है"}।` : `The birth star is ${n}, pada ${m.nakshatra.pada}: ${m.gandmool ? "a gandmool star" : "not a gandmool star"}.`; },
  yogi: ({ c, hi }, d) => (hi ? `योगी ${gn(d.yogi.yogi, hi)} (भाव ${c.planets[d.yogi.yogi].house}), सहयोगी ${gn(d.yogi.sahayogi, hi)}, अवयोगी ${gn(d.yogi.avayogi, hi)} (भाव ${c.planets[d.yogi.avayogi].house})।` : `Yogi ${d.yogi.yogi} (house ${c.planets[d.yogi.yogi].house}), sahayogi ${d.yogi.sahayogi}, avayogi ${d.yogi.avayogi} (house ${c.planets[d.yogi.avayogi].house}).`),
  far: ({ hi }, d) => { const m = d.far.Moon, l = d.far.Lagna; return hi ? `चंद्र से 64वाँ नवांश ${sn(m.navamsha_64, hi)}, स्वामी ${gn(SIGN_LORD[m.navamsha_64], hi)}। लग्न से 22वाँ द्रेष्काण ${sn(l.drekkana_22, hi)}, स्वामी ${gn(SIGN_LORD[l.drekkana_22], hi)}।` : `The 64th navamsha from the Moon is ${sn(m.navamsha_64, hi)}, lord ${SIGN_LORD[m.navamsha_64]}. The 22nd drekkana from the lagna is ${sn(l.drekkana_22, hi)}, lord ${SIGN_LORD[l.drekkana_22]}.`; },
  war: ({ hi }, d) => (d.wars.length ? d.wars.map((w) => (hi ? `${graha(w.pair, hi)}, ${degMin(w.gap)} की दूरी पर` : `${graha(w.pair, hi)}, ${degMin(w.gap)} apart`)).join("; ") + (hi ? "।" : ".") : hi ? "कोई युद्ध नहीं।" : "There is none."),
  navatara: ({ hi }, d) => { const t = (n: number, w: string) => d.stars.taras[(d.stars.natal[w as Graha] - n + 27) % 9], good = GRAHAS.filter((g) => TARA_WORD[t(d.stars.moon, g)].good), hard = GRAHAS.filter((g) => TARA_WORD[t(d.stars.moon, g)].good === false); return hi ? `जन्म नक्षत्र ${NAKSHATRA[d.stars.moon].hi} से अच्छी तारा में: ${who(good, hi)}। कठिन तारा में: ${who(hard, hi)}।` : `From the birth star ${NAKSHATRA[d.stars.moon].en}, in good taras: ${who(good, hi)}. In hard ones: ${who(hard, hi)}.`; },
  sphuta: ({ hi }, d) => { const s = (k: string) => `${sn(d.sphutas[k].sign_index, hi)} ${degMin(d.sphutas[k].longitude)}`; return hi ? `बीज स्फुट ${s("beeja")}, क्षेत्र स्फुट ${s("kshetra")}, त्रिस्फुट ${s("tri")}।` : `Beeja sphuta ${s("beeja")}, kshetra sphuta ${s("kshetra")}, trisphuta ${s("tri")}.`; },
  saham: ({ hi }, d) => ([["Punya", "पुण्य", "Punya"], ["Vivaha", "विवाह", "Vivaha"], ["Karma", "कर्म", "Karma"]] as const).map(([id, n, e]) => { const s = d.sahams.find((x) => x.id === id)!; return hi ? `${n} सहम ${sn(s.sign_index, hi)}, भाव ${s.house}` : `${e} saham ${sn(s.sign_index, hi)}, house ${s.house}`; }).join("; ") + (hi ? "।" : "."),
});
const inFort = (who: "lord" | "guard", h: string, e: string) => ({ hi }: Open, d: SbcData) => { const g = d.fort[who], p = d.fort.planets[g]; return hi ? `${h} ${gn(g, hi)}। आज ${FORT_RING[p.ring].hi}।` : `${e} ${g}. Today: ${FORT_RING[p.ring].en.toLowerCase()}.`; };
ask("sbc", {
  kota: ({ hi }, d) => { const l = GRAHAS.filter((g) => ["stambha", "durgantara"].includes(d.fort.planets[g].ring)); return hi ? `आज किले के भीतर: ${who(l, hi)}।` : `Inside the fort today: ${who(l, hi)}.`; },
  kotaswami: inFort("lord", "इस कुंडली का कोट स्वामी", "The lord of this chart's fort is"), kotapala: inFort("guard", "इस कुंडली का कोट पाल", "The guard of this chart's fort is"),
  latta: ({ hi }, d) => { const l = GRAHAS.filter((g) => d.planets[g].latta === d.birth.star); return hi ? `आज जन्म नक्षत्र ${STAR28[d.birth.star].hi} पर लत्ता: ${who(l, hi)}।` : `Latta on the birth star ${STAR28[d.birth.star].en} today: ${who(l, hi)}.`; },
  sbc: ({ hi }, d) => { const l = GRAHAS.filter((g) => d.planets[g].star === d.birth.star); return hi ? `जन्म नक्षत्र ${STAR28[d.birth.star].hi}। आज उस पर बैठे ग्रह: ${who(l, hi)}।` : `The birth star is ${STAR28[d.birth.star].en}. Grahas on it today: ${who(l, hi)}.`; },
});
tell("special", { badhak: ({ c, hi, at }) => { const l = badhakLine(c, at, hi); return `${l.b}${hi ? "। " : ". "}${l.t}`; } });
tell("sudarshana", { sudarshana: ({ c, hi, at, dob }) => { const y = +at.slice(0, 4) - +dob.slice(0, 4) - (at.slice(5, 10) < dob.slice(5) ? 1 : 0), h = (((y % 12) + 12) % 12) + 1, on = (s: number) => who(GRAHAS.filter((g) => c.planets[g].sign_index === mod12(s + h - 1)), hi); return hi ? `अभी भाव ${h} का साल चल रहा है (${matter(h, hi)})। वहाँ बैठे ग्रह, लग्न से: ${on(c.lagna.sign_index)}; चंद्र से: ${on(c.planets.Moon.sign_index)}; सूर्य से: ${on(c.planets.Sun.sign_index)}।` : `A year of house ${h} is running (${matter(h, hi)}). Grahas there, from the lagna: ${on(c.lagna.sign_index)}; from the Moon: ${on(c.planets.Moon.sign_index)}; from the Sun: ${on(c.planets.Sun.sign_index)}.`; } });

/* ── words that no single birth chart holds: the day's, the couple's, the question's ── */
const same = (h: string, e: string) => ({ hi }: Open) => (hi ? h : e);
const daily = same("यह हर दिन और हर शहर में बदलता है। आज का समय पंचांग में देखें।", "This changes with the day and the city. See today's times in the Panchang.");
tell("panchang", {
  rahukaal: daily, choghadiya: daily, hora: daily,
  bhadra: ({ c, hi }) => (c.panchang.karana.name === "Vishti" ? (hi ? "जन्म भद्रा (विष्टि करण) में हुआ।" : "The birth was in Bhadra (Vishti karana).") : hi ? "जन्म के समय भद्रा नहीं थी।" : "There was no Bhadra at birth."),
  panchak: ({ c, hi }) => (starIndex(c) >= 22 && c.planets.Moon.sign_index >= 10 ? (hi ? "जन्म के समय चंद्र पंचक में था।" : "The Moon was in Panchak at birth.") : hi ? "जन्म के समय चंद्र पंचक में नहीं था।" : "The Moon was not in Panchak at birth."),
});
const NADI: Array<[string, string]> = [["आदि", "Adi"], ["मध्य", "Madhya"], ["अंत्य", "Antya"]], RAJJU: Array<[string, string]> = [["पाद", "feet"], ["कटि", "waist"], ["नाभि", "navel"], ["कंठ", "throat"], ["सिर", "head"]];
const pair = ({ c, hi }: Open) => (hi ? `यह दो कुंडलियों से बनता है। इस कुंडली में चंद्र ${sn(c.planets.Moon.sign_index, hi)} राशि और ${star(c.planets.Moon.nakshatra, hi)} नक्षत्र में है।` : `This is made of two charts. In this one the Moon is in ${sn(c.planets.Moon.sign_index, hi)}, in the star ${star(c.planets.Moon.nakshatra, hi)}.`);
tell("milan", {
  koota: pair, bhakoot: pair,
  nadi: ({ c, hi }) => { const n = NADI[[0, 1, 2, 2, 1, 0][starIndex(c) % 6]]; return hi ? `इस कुंडली की नाड़ी ${n[0]} है (नक्षत्र ${star(c.planets.Moon.nakshatra, hi)})।` : `This chart's nadi is ${n[1]} (star ${star(c.planets.Moon.nakshatra, hi)}).`; },
  rajju: ({ c, hi }) => { const n = RAJJU[[0, 1, 2, 3, 4, 3, 2, 1, 0][starIndex(c) % 9]]; return hi ? `इस कुंडली का रज्जु ${n[0]} है (नक्षत्र ${star(c.planets.Moon.nakshatra, hi)})।` : `This chart's rajju is the ${n[1]} (star ${star(c.planets.Moon.nakshatra, hi)}).`; },
  papasamya: ({ c, hi }) => { const l = (["Mars", "Saturn", "Rahu", "Sun", "Ketu"] as Graha[]).map((g) => (hi ? `${gn(g, hi)} भाव ${c.planets[g].house}` : `${g} house ${c.planets[g].house}`)).join(", "); return hi ? `इस कुंडली के पाप ग्रह: ${l}। अंक दूसरी कुंडली चुनने पर बनता है।` : `The malefics of this chart: ${l}. The number is made when the second chart is chosen.`; },
});
const asked = same("यह सवाल की घड़ी से देखा जाता है, जन्म कुंडली से नहीं।", "This is read from the moment of the question, not from the birth.");
tell("prashna", { prashna: asked, ithasala: asked, orb: asked });
tell("kp", { horary249: same("यह पूछने वाले के बताए अंक से बनता है, जन्म से नहीं।", "This comes from the number the person gives, not from the birth.") });
tell("muhurta", { cleanlagna: same("यह चुने हुए मुहूर्त की घड़ी से देखा जाता है।", "This is read from the moment chosen for the work.") });
tell("sbc", { vedha: same("आज जन्म के किस अंग पर किसका वेध है, सर्वतोभद्र चक्र में देखें।", "See in the Sarvatobhadra which birth points are struck today.") });
tell("events", {
  pravesh: ({ c, hi, at }) => { const { maha, antar } = dashaAt(c, at); return !maha || !antar ? over(hi) : hi ? `चल रही ${gn(antar.lord, hi)} अंतर्दशा ${fmtDate(antar.start_time, hi)} को शुरू हुई। उस पल की कुंडली घटनाओं वाले पेज पर खुलती है।` : `The running ${antar.lord} antardasha began on ${fmtDate(antar.start_time, hi)}. The chart of that moment opens on the events page.`; },
  kunda: same("जन्म समय की जाँच में देखें कि यह मेल खाता है या नहीं।", "See in the check of the birth time whether it agrees."),
});
