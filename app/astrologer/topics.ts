/** "सवाल से देखें": one matter of life read from the whole chart. The house, its lord, the karaka, the varga, KP, yogas, dasha
 *  and transit come from the same answers the tools draw; here they are only gathered and weighed. Pure functions. */
import { mod12, SIGN_LORD, type AshtakData, type BalData, type ChartData, type FoundYoga, type GocharData, type Graha, type KpData, type Two, type YogaData } from "./data";
import {
  because, between, bhav, both, cap, goodYogas, graha, gn, HIGH, houseFrom, inHouse, inVarga, kindly, kpVerdict, lookingAt, lordName, lordOf, looksFrom, main4, mangal, nth, ORD, POWER, seat,
  signOf, sn, span, touching, UPACHAYA, type Line, type Tone,
} from "./read";
import { badhakOn } from "./badhak";
import { TOPIC } from "./words";

export interface Matter extends Two {
  id: string; /** the house that decides, and those that help it */ house: number; help: number[]; karakas: Graha[]; karakaWhy: Partial<Record<Graha, Two>>;
  varga: string; kp: string[]; /** yogas that speak of it, by their own names or by a whole group */ yogas: string[]; groups: string[]; /** what is looked at, for the page's head */ sub: Two; find: string; /** no date is given before this age */ from: number;
}
export const MATTERS: Matter[] = [
  { id: "marriage", hi: "विवाह", en: "Marriage", house: 7, help: [2, 11], karakas: ["Venus", "Jupiter"], karakaWhy: { Venus: { hi: "विवाह का कारक", en: "karaka of marriage" }, Jupiter: { hi: "स्त्री की कुंडली में पति का कारक", en: "karaka of the husband in a woman's chart" } },
    varga: "D9", kp: ["marriage"], yogas: ["malavya", "hara", "shringataka", "bheri", "lakshmi", "gauri", "kemadruma"], groups: [], sub: { hi: "सातवाँ भाव, शुक्र और गुरु, नवांश, मंगल दोष", en: "The 7th house, Venus and Jupiter, the navamsha, Mangal dosha" }, from: 18, find: "shaadi vivah rishta jeevansathi pati patni spouse husband wife love" },
  { id: "work", hi: "काम और नौकरी", en: "Work", house: 10, help: [2, 6, 11], karakas: ["Sun", "Saturn"], karakaWhy: { Sun: { hi: "पद और अधिकार का कारक", en: "karaka of position and authority" }, Saturn: { hi: "नौकरी और मेहनत का कारक", en: "karaka of service and labour" } },
    varga: "D10", kp: ["job", "business"], yogas: ["adhi", "amala", "jaya", "kahala", "shiva", "vishnu", "ravi", "bharati", "gauri", "pushkala", "makuta", "budhaditya", "shrapit", "shakata"], groups: ["raja", "maha", "jaimini"], sub: { hi: "दसवाँ भाव, सूर्य और शनि, दशांश, नौकरी या व्यापार", en: "The 10th house, Sun and Saturn, the dashamsha, service or business" }, from: 16, find: "naukri career job business vyapar promotion rozgar kaam pad" },
  { id: "money", hi: "धन", en: "Money", house: 2, help: [11, 5, 9], karakas: ["Jupiter"], karakaWhy: { Jupiter: { hi: "धन का कारक", en: "karaka of wealth" } },
    varga: "D2", kp: ["money"], yogas: ["sunapha", "durudhara", "vidyut", "trilochana", "hari", "hara", "daridra", "shakata", "shakata_nabhasa"], groups: ["dhana"], sub: { hi: "दूसरा और ग्यारहवाँ भाव, गुरु, होरा, धन योग", en: "The 2nd and 11th houses, Jupiter, the hora, wealth yogas" }, from: 0, find: "paisa dhan wealth finance kamai income labh" },
  { id: "children", hi: "संतान", en: "Children", house: 5, help: [2, 11], karakas: ["Jupiter"], karakaWhy: { Jupiter: { hi: "संतान का कारक", en: "karaka of children" } },
    varga: "D7", kp: ["children"], yogas: ["fifth_ninth", "hari", "kulavardhana"], groups: [], sub: { hi: "पाँचवाँ भाव, गुरु, सप्तांश", en: "The 5th house, Jupiter, the saptamsha" }, from: 20, find: "santan bachche child baby putra beta beti" },
  { id: "home", hi: "घर और ज़मीन", en: "Home and land", house: 4, help: [11, 12], karakas: ["Mars", "Moon", "Venus"], karakaWhy: { Mars: { hi: "ज़मीन का कारक", en: "karaka of land" }, Moon: { hi: "घर के सुख का कारक", en: "karaka of comfort at home" }, Venus: { hi: "वाहन का कारक", en: "karaka of vehicles" } },
    varga: "D4", kp: ["property"], yogas: ["malavya", "shankha", "guru_mangala", "kedara", "ruchaka", "durudhara", "mala"], groups: [], sub: { hi: "चौथा भाव, मंगल, चंद्र और शुक्र, चतुर्थांश", en: "The 4th house, Mars, Moon and Venus, the chaturthamsha" }, from: 18, find: "ghar makan zameen property house flat vahan gaadi car plot" },
  { id: "abroad", hi: "विदेश", en: "Going abroad", house: 12, help: [9, 3, 7], karakas: ["Rahu"], karakaWhy: { Rahu: { hi: "विदेश का कारक", en: "karaka of foreign lands" } },
    varga: "D4", kp: ["abroad"], yogas: ["chatussagara", "bharati", "rajju", "vihaga", "indra", "chapa"], groups: [], sub: { hi: "बारहवाँ और नौवाँ भाव, राहु, चौथे भाव से दूरी", en: "The 12th and 9th houses, Rahu, distance from the 4th" }, from: 0, find: "videsh foreign visa settle yatra travel immigration" },
];
export const matterOf = (id: string) => MATTERS.find((m) => m.id === id);

export interface Need { bal: BalData; yoga: YogaData; ash: AshtakData; sky: GocharData; kp: KpData }
const end = (hi: boolean) => (hi ? "।" : ".");
const say = (t: Two, hi: boolean) => (hi ? t.hi : t.en);
/** Two or three verdicts as one: all good, all bad, or mixed. */
const blend = (ks: Tone[]): Tone => { const l = ks.filter(Boolean); return !l.length ? "" : l.every((k) => k === "good") ? "good" : l.every((k) => k === "bad") ? "bad" : "mid"; };

/* ── the reasons ── */
/** One graha that answers for the matter: how strong it is, why, where it sits. `home`: the house it should look after. */
function actorLine(c: ChartData, d: Need, g: Graha, name: string, home: number | null, hi: boolean): Line {
  const s = d.yoga.planets[g], w = because(s, hi), k = POWER[s.level].k, n = home ? houseFrom(signOf(c, home), c.planets[g].sign_index) : 0, away = [6, 8, 12].includes(n) && c.planets[g].house !== home;
  const far = away ? (hi ? `अपने भाव से ${ORD[n]} में बैठा है, इसलिए भाव को पूरा सहारा नहीं।` : `It sits ${nth(n)} from its own house, so the house lacks its full support.`) : "";
  return { k: away && k === "good" ? "mid" : k, b: hi ? `${name} ${gn(g, hi)}, ${say(POWER[s.level], hi)}` : `${cap(name)} ${gn(g, hi)}, ${POWER[s.level].en.toLowerCase()}`, t: `${cap(seat(c, g, hi))}${w ? `${hi ? "। " : "; "}${w}` : ""}${end(hi)}${far ? ` ${far}` : ""}` };
}
/** Those who sit in a house, or look at it: benefics and its own lord help, malefics press; in 3, 6, 10 and 11 they press forward. */
function weigh(c: ChartData, h: number, list: Graha[]) {
  const own = lordOf(c, h), good = list.filter((g) => g === own || kindly(c, g)), hard = list.filter((g) => !good.includes(g)), pushes = UPACHAYA.includes(h);
  return { good, hard, pushes, k: (!list.length ? "" : !hard.length ? "good" : pushes || good.length ? "mid" : "bad") as Tone };
}
function sitters(c: ChartData, h: number, hi: boolean, but?: Graha): Line {
  const l = inHouse(c, h).filter((g) => g !== but), w = weigh(c, h, l);
  if (!l.length) return { k: "", b: hi ? `भाव ${h} ख़ाली है` : `House ${h} is empty`, t: hi ? "इसका फल इसके स्वामी और दृष्टियों से पढ़ें। ख़ाली भाव दोष नहीं है।" : "Read it from its lord and the aspects. An empty house is not a fault." };
  const tells = [...(w.good.length ? [hi ? `${graha(w.good, hi)} से सहारा` : `support from ${graha(w.good, hi)}`] : []), ...(w.hard.length ? [w.pushes ? (hi ? `${graha(w.hard, hi)} से मेहनत के साथ बढ़त` : `${graha(w.hard, hi)} here: growth through effort`) : hi ? `${graha(w.hard, hi)} से दबाव` : `pressure from ${graha(w.hard, hi)}`] : [])];
  return { k: w.k, b: hi ? `भाव ${h} में ${graha(l, hi)}` : `${graha(l, hi)} in house ${h}`, t: cap(tells.join(", ")) + end(hi) };
}
function lookers(c: ChartData, h: number, hi: boolean): Line | null {
  const l = lookingAt(c, h), w = weigh(c, h, l);
  if (!l.length) return null;
  const k: Tone = !w.hard.length ? "good" : w.good.length ? "mid" : w.pushes ? "mid" : "bad";
  return { k, b: hi ? `भाव ${h} पर ${graha(l, hi)} की दृष्टि` : `${graha(l, hi)} ${l.length > 1 ? "look" : "looks"} at house ${h}`, t: w.good.length && w.hard.length ? (hi ? `सहारा: ${graha(w.good, hi)}; दबाव: ${graha(w.hard, hi)}।` : `Support: ${graha(w.good, hi)}; pressure: ${graha(w.hard, hi)}.`) : w.good.length ? (hi ? "इससे भाव को सहारा मिलता है।" : "This supports the house.") : w.pushes ? (hi ? "इससे मेहनत के साथ बढ़त मिलती है।" : "This brings growth through effort.") : hi ? "इससे भाव पर दबाव रहता है।" : "This puts the house under pressure." };
}
const savTone = (n: number): Tone => (n >= 30 ? "good" : n >= 25 ? "mid" : "bad");
function pointsLine(c: ChartData, d: Need, h: number, hi: boolean): Line {
  const n = d.ash.sav[signOf(c, h)], order = [...d.bal.bhava_bala].sort((a, b) => b.total_virupas - a.total_virupas).findIndex((x) => x.house === h) + 1;
  const rank: Tone = order <= 4 ? "good" : order <= 8 ? "mid" : "bad";
  return { k: blend([savTone(n), rank]), b: hi ? `भाव ${h}: ${n} बिंदु, भाव बल में क्रम ${order}` : `House ${h}: ${n} points, ${nth(order)} in Bhava bala`, t: hi ? "सर्वाष्टकवर्ग में 28 औसत है, 30 से ऊपर अच्छा। भाव बल का क्रम बारह भावों में से।" : "28 is the average in the sarvashtakavarga and above 30 is good. The rank is among the twelve houses." };
}
/** The lord of the house and the karaka in the matter's own varga. */
function vargaLine(c: ChartData, m: Matter, hi: boolean): Line {
  const L = lordOf(c, m.house), list = [...new Set([L, m.karakas[0]])], n = m.varga.replace("D", "D-");
  if (m.varga === "D2" && list.every((g) => [3, 4].includes(c.vargas.D2.planets[g]))) {
    const hora = (g: Graha) => (c.vargas.D2.planets[g] === 4 ? (hi ? "सूर्य की होरा में" : "in the Sun's hora") : hi ? "चंद्र की होरा में" : "in the Moon's hora");
    return { k: "", b: hi ? `होरा (${n}) में` : `In the hora (${n})`, t: list.map((g) => `${gn(g, hi)} ${hora(g)}`).join(", ") + (hi ? "। सूर्य की होरा अपनी मेहनत का धन, चंद्र की होरा सँजोया हुआ धन दिखाती है।" : ". The Sun's hora shows money earned by effort, the Moon's money kept and saved.") };
  }
  const v = list.map((g) => ({ g, ...inVarga(c, m.varga, g) }));
  const k = blend(v.map((x) => x.k));
  return { k, b: hi ? `${n} में ${k === "good" ? "अच्छी जगह" : k === "bad" ? "कमज़ोर जगह" : "मिली-जुली जगह"}` : `${k === "good" ? "Well placed" : k === "bad" ? "Poorly placed" : "Mixed placing"} in ${n}`, t: v.map((x) => (hi ? `${gn(x.g, hi)} भाव ${x.house} में${x.high ? `, ${HIGH[x.high].hi}` : ""}` : `${gn(x.g, hi)} in house ${x.house}${x.high ? `, ${HIGH[x.high].en}` : ""}`)).join("; ") + end(hi) };
}
function kpLine(d: Need, id: string, hi: boolean): Line {
  const t = d.kp.topics.find((x) => x.id === id)!, v = kpVerdict(t), name = say(TOPIC[id], hi);
  const gives = t.for.length ? (hi ? `साथ देने वाले ${bhav(t.for, hi)}` : `the helping ${bhav(t.for, hi)}`) : "", stops = t.against.length ? (hi ? `रोकने वाले ${bhav(t.against, hi)}` : `the hindering ${bhav(t.against, hi)}`) : "", tied = [gives, stops].filter(Boolean).join(hi ? " और " : " and ");
  return { k: v.k, b: hi ? `केपी, ${name}: ${v.hi}` : `KP, ${name.toLowerCase()}: ${v.en.toLowerCase()}`, t: hi ? tied ? `भाव ${t.cusp} का उप स्वामी ${gn(t.decider, hi)} ${tied} से जुड़ा है।` : `भाव ${t.cusp} का उप स्वामी ${gn(t.decider, hi)} इस विषय के किसी भाव से नहीं जुड़ता।` : `The sub lord of cusp ${t.cusp}, ${t.decider}, is tied to ${tied || "none of the houses of this matter"}.` };
}
/** The same house counted from the Moon. */
function moonLine(c: ChartData, d: Need, h: number, hi: boolean): Line {
  const s = mod12(c.planets.Moon.sign_index + h - 1), g = SIGN_LORD[s], here = houseFrom(c.lagna.sign_index, s), l = inHouse(c, here), w = weigh(c, here, l.filter((x) => x !== "Moon")), k = POWER[d.yoga.planets[g].level].k;
  return { k: blend([k, w.k === "" ? k : w.k]), b: hi ? `चंद्र से भाव ${h}: ${sn(s, hi)}` : `House ${h} from the Moon: ${sn(s, hi)}`, t: hi ? `स्वामी ${gn(g, hi)} ${say(POWER[d.yoga.planets[g].level], hi)}। वहाँ ${l.length ? graha(l, hi) : "कोई ग्रह नहीं"}।` : `Its lord ${g} is ${POWER[d.yoga.planets[g].level].en.toLowerCase()}. ${l.length ? `${graha(l, hi)} there.` : "No graha there."}` };
}
export function mangalLine(c: ChartData, hi: boolean): Line {
  const m = mangal(c), at = hi ? `मंगल लग्न से भाव ${m.house} में, चंद्र से भाव ${m.moon} में।` : `Mars is in house ${m.house} from the lagna and house ${m.moon} from the Moon.`;
  if (!m.there) return { k: "good", b: hi ? "मंगल दोष नहीं" : "No Mangal dosha", t: at };
  if (m.lifted) return { k: "good", b: hi ? "मंगल दोष है, पर कट गया" : "Mangal dosha, but cancelled", t: `${at} ${hi ? `${sn(m.sign, hi)} में वह ${m.lifted === "own" ? "अपनी राशि का" : "उच्च का"} है।` : `In ${sn(m.sign, hi)} it is ${m.lifted === "own" ? "in its own sign" : "exalted"}.`}` };
  return { k: "mid", b: hi ? `मंगल दोष है${m.mild ? ", हल्का" : ""}` : `Mangal dosha${m.mild ? ", mild" : " is there"}`, t: `${at} ${m.mild ? (hi ? `${sn(c.lagna.sign_index, hi)} लग्न में इसका असर कम माना जाता है। ` : `For a ${sn(c.lagna.sign_index, hi)} lagna it is held to be less. `) : ""}${hi ? "दूसरे की कुंडली में भी हो तो दोनों का दोष कट जाता है।" : "When the other chart has it too, the two cancel out."}` };
}
const TRADE: Partial<Record<Graha, Two>> = {
  Sun: { hi: "सरकार, प्रशासन, दवा", en: "government, administration, medicine" }, Moon: { hi: "जनता से जुड़ा काम, यात्रा, पानी और खाने की चीज़ें", en: "work with the public, travel, water and food" }, Mars: { hi: "मशीन, ज़मीन, पुलिस, सेना, खेल", en: "machines, land, police, army, sport" },
  Mercury: { hi: "हिसाब, लेखन, व्यापार, कंप्यूटर", en: "accounts, writing, trade, computers" }, Jupiter: { hi: "पढ़ाना, क़ानून, सलाह, बैंक", en: "teaching, law, counsel, banking" }, Venus: { hi: "कला, फ़ैशन, होटल, वाहन", en: "arts, fashion, hotels, vehicles" }, Saturn: { hi: "कारख़ाना, लोहा, तेल, खेती, मज़दूरों से जुड़ा काम", en: "factories, iron, oil, farming, work with labour" },
};

export function reasons(m: Matter, c: ChartData, d: Need, hi: boolean): Line[] {
  const h = m.house, L = lordOf(c, h), kar = m.karakas.map((g) => actorLine(c, d, g, hi ? "कारक" : "karaka", null, hi)).map((l, i) => ({ ...l, t: `${cap(say(m.karakaWhy[m.karakas[i]]!, hi))}${end(hi)} ${l.t}` }));
  if (m.id === "abroad") return abroad(m, c, d, hi, kar);
  const out: Array<Line | null> = [actorLine(c, d, L, lordName(h, hi), h, hi), sitters(c, h, hi), lookers(c, h, hi), badhakOn(c, h, hi), pointsLine(c, d, h, hi), ...kar, vargaLine(c, m, hi), moonLine(c, d, h, hi)];
  if (m.id === "marriage") {
    const a = lordOf(c, 1);
    if (a !== L) { const r = between(c, a, L), lo = Math.min(r.n, r.back), top = Math.max(r.n, r.back); out.push({ k: r.n === 1 ? "good" : r.k, b: hi ? `लग्नेश ${gn(a, hi)} और सप्तमेश ${gn(L, hi)}` : `Lagna lord ${a} and 7th lord ${L}`, t: r.n === 1 ? (hi ? "दोनों एक ही राशि में हैं, मन जुड़ने का संकेत।" : "Both in one sign, a sign of minds that meet.") : hi ? `एक-दूसरे से ${lo} और ${top} में: ${r.k === "good" ? "तालमेल बनता है" : "समझने में समय लगता है"}।` : `${lo} and ${top} from each other: ${r.k === "good" ? "they agree" : "understanding takes time"}.` }); }
    out.push(mangalLine(c, hi));
  }
  if (m.id === "work") { const s = c.vargas.D9.planets[L], g = SIGN_LORD[s]; out.push({ k: "", b: hi ? `काम का स्वभाव: ${gn(g, hi)}` : `Kind of work: ${g}`, t: hi ? `दशमेश ${gn(L, hi)} नवांश में ${sn(s, hi)} में है, उसका स्वामी ${gn(g, hi)}। इसके काम: ${TRADE[g]!.hi}।` : `The 10th lord ${L} is in ${sn(s, hi)} in the navamsha, whose lord is ${g}. Its fields: ${TRADE[g]!.en}.` }); }
  if (m.id === "money") {
    const e = lordOf(c, 11), a = d.ash.sav[signOf(c, 11)], b = d.ash.sav[signOf(c, 12)];
    if (e !== L) out.splice(1, 0, actorLine(c, d, e, lordName(11, hi), 11, hi));
    out.push({ k: a > b ? "good" : a === b ? "mid" : "bad", b: hi ? "लाभ और ख़र्च के बिंदु" : "Points of gain and expense", t: hi ? `भाव 11 में ${a}, भाव 12 में ${b}। ${a > b ? "कमाई ख़र्च से आगे रहती है।" : a === b ? "दोनों बराबर हैं।" : "ख़र्च पर नज़र रखें।"}` : `House 11 has ${a}, house 12 has ${b}. ${a > b ? "Income keeps ahead of expense." : a === b ? "The two are equal." : "Keep an eye on expense."}` });
  }
  if (m.id === "children") { const n = d.ash.bav.Jupiter.points[signOf(c, 5)]; out.push({ k: n >= 5 ? "good" : n === 4 ? "mid" : "bad", b: hi ? `गुरु के ${n} बिंदु भाव 5 में` : `${n} points of Jupiter in house 5`, t: hi ? "गुरु के अष्टकवर्ग से। 8 में से 4 औसत है।" : "From Jupiter's ashtakavarga. Four out of eight is the average." }); }
  out.push(...m.kp.map((id) => kpLine(d, id, hi)));
  return out.filter((x): x is Line => x !== null);
}
/** Living far away is read from who leaves home, not from the strength of one house. */
function abroad(m: Matter, c: ChartData, d: Need, hi: boolean, kar: Line[]): Line[] {
  const AWAY = [12, 9, 7, 3], out: Line[] = [];
  const goes = (h: number) => { const g = lordOf(c, h), at = c.planets[g].house, yes = AWAY.includes(at) || (h !== 1 && at === 1); return { k: (yes ? "good" : at === 4 ? "bad" : "mid") as Tone, b: hi ? `${lordName(h, hi)} ${gn(g, hi)} भाव ${at} में` : `${cap(lordName(h, hi))} ${g} in house ${at}`, t: yes ? (hi ? "बाहर जाने वाले भावों से जुड़ता है।" : "It joins the houses that lead away.") : at === 4 ? (hi ? "घर की ओर खींचता है।" : "It pulls towards home.") : hi ? "विदेश से सीधा संबंध नहीं।" : "No direct link with foreign lands." }; };
  const seen = new Set<Graha>();
  for (const h of [12, 9, 1]) if (!seen.has(lordOf(c, h))) { seen.add(lordOf(c, h)); out.push(goes(h)); }
  const R = c.planets.Rahu.house, ra = [1, 7, 9, 12].includes(R); out.push({ ...kar[0], k: ra ? "good" : "mid", b: hi ? `राहु भाव ${R} में` : `Rahu in house ${R}`, t: ra ? (hi ? "विदेश का कारक जाने वाले भाव में बैठा है।" : "The karaka of foreign lands sits in a house that leads away.") : hi ? "विदेश का कारक है, पर यहाँ से जाने का इशारा हल्का है।" : "It is the karaka of foreign lands, but from here the hint is light." });
  const g4 = lordOf(c, 4), at4 = c.planets[g4].house, hard4 = inHouse(c, 4).filter((g) => !kindly(c, g)), left = [12, 9, 8, 6, 3].includes(at4) || hard4.length > 0;
  out.push({ k: left ? "good" : "mid", b: hi ? "चौथा भाव, जन्म स्थान" : "The 4th house, the birth place", t: hi ? `चतुर्थेश ${gn(g4, hi)} भाव ${at4} में${hard4.length ? `, चौथे में ${graha(hard4, hi)}` : ""}। ${left ? "जन्म स्थान छूटने का योग दिखता है।" : "जन्म स्थान से लगाव बना रहता है।"}` : `Its lord ${g4} is in house ${at4}${hard4.length ? `, with ${graha(hard4, hi)} in the 4th` : ""}. ${left ? "It shows leaving the birth place." : "The tie with the birth place holds."}` });
  const kind = (s: number) => s % 3, name = (s: number) => (hi ? ["चर", "स्थिर", "द्विस्वभाव"] : ["movable", "fixed", "dual"])[kind(s)], a = c.lagna.sign_index, b = c.planets.Moon.sign_index, moves = [a, b].filter((s) => kind(s) === 0).length, stands = [a, b].filter((s) => kind(s) === 1).length;
  out.push({ k: moves > stands ? "good" : stands > moves ? "bad" : "mid", b: hi ? "लग्न और चंद्र की राशि" : "Signs of the lagna and the Moon", t: hi ? `लग्न ${sn(a, hi)} (${name(a)}), चंद्र ${sn(b, hi)} (${name(b)})। चर राशि घूमने वाली, स्थिर एक जगह रहने वाली है।` : `Lagna ${sn(a, hi)} (${name(a)}), Moon ${sn(b, hi)} (${name(b)}). A movable sign travels, a fixed one stays.` });
  const s12 = sitters(c, 12, hi, "Rahu"); if (inHouse(c, 12).some((g) => g !== "Rahu")) out.push({ ...s12, k: "good", t: hi ? "बारहवें में बैठा ग्रह अपनी दशा में दूर ले जाता है।" : "A graha in the 12th takes one far away in its dasha." });
  out.push({ ...vargaLine(c, { ...m, karakas: [lordOf(c, 4)] }, hi), k: "" }, ...m.kp.map((id) => kpLine(d, id, hi)));
  return out;
}

/* ── who answers for it, and when ── */
export interface Actor { g: Graha; /** how closely it is tied to the matter: 3 the most */ w: number; why: string }
/** Every graha tied to the matter, the closest first. A node speaks for the lord of its sign too. */
export function actors(m: Matter, c: ChartData, d: Need, hi: boolean): Actor[] {
  const map = new Map<Graha, { w: number; why: string[] }>(), add = (g: Graha, w: number, why: string) => { const x = map.get(g) ?? { w: 0, why: [] }; if (!x.why.includes(why)) x.why.push(why); map.set(g, { w: Math.max(x.w, w), why: x.why }); };
  add(lordOf(c, m.house), 3, lordName(m.house, hi));
  for (const g of inHouse(c, m.house)) add(g, 3, hi ? `भाव ${m.house} में बैठा` : `in house ${m.house}`);
  for (const g of m.karakas) add(g, 2, say(m.karakaWhy[g]!, hi));
  for (const h of m.help) add(lordOf(c, h), 2, lordName(h, hi));
  for (const id of m.kp) for (const g of main4(d.kp.topics.find((t) => t.id === id)!)) add(g, 2, hi ? "केपी कार्येश" : "KP significator");
  for (const g of lookingAt(c, m.house)) add(g, 1, hi ? `भाव ${m.house} पर दृष्टि` : `looks at house ${m.house}`);
  for (const n of ["Rahu", "Ketu"] as Graha[]) { const l = SIGN_LORD[c.planets[n].sign_index], x = map.get(l); if (x && x.w >= 2) add(n, x.w === 3 ? 2 : 1, hi ? `${gn(l, hi)} की राशि में` : `in the sign of ${l}`); }
  return [...map].map(([g, x]) => ({ g, w: x.w, why: x.why.join(", ") })).sort((a, b) => b.w - a.w);
}
export interface When { maha: Graha; antar: Graha; from: string; to: string; k: "good" | "mid"; now: boolean }
/** The antardashas ahead whose lords are tied to the matter: both of them (good), or closely the antardasha's alone (mid). */
export function whens(m: Matter, list: Actor[], c: ChartData, dob: string, now: string, most = 7, years = 25): When[] {
  const w = (g: Graha) => list.find((a) => a.g === g)?.w ?? 0, grown = `${+dob.slice(0, 4) + m.from}${dob.slice(4)}`, at = now > grown ? now : grown, last = `${+at.slice(0, 4) + years}${at.slice(4)}`;
  return c.dasha.maha.flatMap((M) => (M.antardashas ?? []).flatMap((a) => {
    if (a.end_time <= at || a.start_time > last || w(a.lord) < 2) return [];
    const k = w(M.lord) >= 2 && Math.max(w(M.lord), w(a.lord)) === 3 ? "good" : w(a.lord) === 3 ? "mid" : null;
    return k ? [{ maha: M.lord, antar: a.lord, from: a.start_time < at ? at : a.start_time, to: a.end_time, k: k as When["k"], now: a.start_time <= now }] : [];
  })).slice(0, most);
}

/* ── the sky over it ── */
export function skyLines(m: Matter, c: ChartData, d: Need, hi: boolean): Line[] {
  const h = m.house, now = d.sky.at, tell = (l: Array<{ from: string; to: string | null }>) => l.map((s) => span(s, now, hi)).join(hi ? "; " : "; ");
  const J = touching(d.sky, "Jupiter", h), S = touching(d.sky, "Saturn", h), two = both(J, S), on = (l: typeof J) => l.length > 0 && l[0].from <= now;
  const one = (g: "Jupiter" | "Saturn", l: typeof J): Line => { const at = d.sky.planets[g].from_lagna, sits = at === h, sees = looksFrom(g, at).includes(h); return { k: on(l) ? "good" : "", b: hi ? `${gn(g, hi)} अभी भाव ${at} में` : `${g} now in house ${at}`, t: l.length ? (hi ? `भाव ${h} को ${sits ? "छू रहा है" : sees ? "देख रहा है" : "आगे छुएगा"}: ${tell(l)}।` : `It ${sits ? "is in" : sees ? "looks at" : "will touch"} house ${h}: ${tell(l)}.`) : hi ? `अगले बारह महीनों में भाव ${h} को नहीं छूता।` : `It does not touch house ${h} in the next twelve months.` }; };
  const here = (Object.keys(d.sky.planets) as Graha[]).filter((g) => d.sky.planets[g].from_lagna === h && g !== "Jupiter" && g !== "Saturn");
  return [one("Jupiter", J), one("Saturn", S),
    { k: two.length ? "good" : "mid", b: hi ? "गुरु और शनि साथ" : "Jupiter and Saturn together", t: two.length ? (hi ? `दोनों का असर: ${tell(two)}। दशा भी साथ दे तो काम इसी समय बनता है।` : `Both touch it: ${tell(two)}. When the dasha agrees too, things happen in this time.`) : hi ? "अगले बारह महीनों में दोनों एक साथ इस भाव को नहीं छूते।" : "In the next twelve months they do not touch this house together." },
    ...(here.length ? [{ k: "" as Tone, b: hi ? `आज भाव ${h} में` : `In house ${h} today`, t: graha(here, hi) + end(hi) }] : [])];
}

/* ── its yogas ── */
export function yogasOf(m: Matter, d: YogaData): FoundYoga[] {
  const good = goodYogas(d), rank = new Map(good.map((y, i) => [y.id, i]));
  return d.found.filter((y) => !y.silent && (m.yogas.includes(y.id) || m.groups.includes(y.group))).sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99));
}

/** The first card: the balance of the reasons, the time and the sky, in a line each. */
export function topicLines(m: Matter, c: ChartData, d: Need, list: Line[], times: When[], hi: boolean): Line[] {
  const of = (k: Tone) => list.filter((l) => l.k === k), good = of("good"), bad = of("bad"), mid = of("mid"), names = (l: Line[]) => l.slice(0, 3).map((x) => x.b).join("; ") + (l.length > 3 ? (hi ? " और दूसरे" : " and more") : "") + end(hi);
  const next = times.find((t) => t.k === "good") ?? times[0], J = touching(d.sky, "Jupiter", m.house), S = touching(d.sky, "Saturn", m.house), two = both(J, S)[0];
  return [
    { k: good.length > bad.length ? "good" : good.length === bad.length ? "mid" : "bad", b: hi ? `साथ में ${good.length}, मिला-जुला ${mid.length}, ध्यान देने वाले ${bad.length}` : `${good.length} for it, ${mid.length} mixed, ${bad.length} to watch`, t: hi ? "नीचे हर वजह अलग लिखी है। गिनती मदद है, फ़ैसला आपका।" : "Each reason is written out below. The count is a help; the judgement is yours." },
    ...(good.length ? [{ k: "good" as Tone, b: hi ? "सबसे बड़ा सहारा" : "Main support", t: names(good) }] : []),
    ...(bad.length ? [{ k: "bad" as Tone, b: hi ? "ध्यान दें" : "Watch", t: names(bad) }] : []),
    next ? { k: next.k, b: next.now ? (hi ? "समय अभी चल रहा है" : "The time is running now") : hi ? "अगला अच्छा समय" : "Next good time", t: hi ? `${gn(next.maha, hi)} में ${gn(next.antar, hi)}, ${span(next, d.sky.at, hi)}।${two ? ` गुरु और शनि भी साथ: ${span(two, d.sky.at, hi)}।` : ""}` : `${next.antar} in ${next.maha}, ${span(next, d.sky.at, hi)}.${two ? ` Jupiter and Saturn too: ${span(two, d.sky.at, hi)}.` : ""}` }
      : { k: "mid", b: hi ? "दशा" : "Dasha", t: hi ? "आगे की दशाओं में इस विषय से जुड़ा स्वामी नहीं मिला।" : "No lord tied to this matter was found in the dashas ahead." },
  ];
}
