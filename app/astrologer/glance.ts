/** "एक नज़र में": what each tool shows for this chart, in three or four lines with the reason. Pure functions: the numbers come
 *  from the same answers the tool itself draws, so a line never says anything else than the table below it. */
import {
  fmtDate, mod12, running, RELATION, SIGN_LORD, TARA_WORD,
  type AshtakData, type BalData, type ChartData, type DashaBit, type DayData, type GocharData, type Graha, type JaiminiData, type KpData, type LkData, type MediniData, type MilanData, type Named,
  type EclipseData, type OtherDashaData, type Period, type PraveshData, type SkyFindData, type SkyMonthData, type SkyPart, type SpecialData, type StarMatchData, type Two, type VargaData, type VarshData, type YogaData,
} from "./data";
import {
  and, because, between, bhavFor, byStrength, cap, dashaAt, doubled, goodYogas, graha, gn, HIGH, houseFrom, inVarga, kpVerdict, looksFrom, makersOf, matter, POWER, powerOf, rules,
  gap, pct, seat, SEVEN, signOf, skyWord, sn, speaksAt, timesOf, TRIK, yogaName, type Line, type Tone,
} from "./read";

import { badhakKp, badhakLine } from "./badhak";
import { tripatakiLine } from "./chakras";
import type { Match } from "./MilanMany";
import { chartLines, NATION, officerTone } from "./nation";
import { mangalLine } from "./topics";
import type { Side } from "./Two";
import { DASHAS, eclipseName, NAKSHATRA, tithi, TOPIC, YOGINI } from "./words";

const say = (t: Two, hi: boolean) => (hi ? t.hi : t.en);
const end = (hi: boolean) => (hi ? "।" : ".");
const upto = (iso: string, hi: boolean) => (hi ? `${fmtDate(iso, hi)} तक` : `until ${fmtDate(iso, hi)}`);
const level = (d: YogaData, g: Graha, hi: boolean) => say(POWER[d.planets[g].level], hi).toLowerCase();
/** The reasons without the Shadbala, which the line gives as a number. */
const why = (d: YogaData, g: Graha, hi: boolean) => because({ ...d.planets[g], why: d.planets[g].why.filter((w) => w !== "bala" && w !== "low_bala") }, hi);
const yogas = (list: YogaData["found"], hi: boolean) => list.map((y) => `${yogaName(y, hi)} (${makersOf(y).map((g) => gn(g, hi)).join(", ")})`).join(", ");
/** The next time the makers of a good yoga run together, soonest first. */
function comes(d: YogaData, c: ChartData, at: string) {
  return goodYogas(d).filter((y) => powerOf(y, d.planets) !== "weak" && !speaksAt(y, c.dasha.maha, at))
    .flatMap((y) => timesOf(makersOf(y), c.dasha.maha).filter((t) => t.full && t.from > at).slice(0, 1).map((t) => ({ y, t }))).sort((a, b) => (a.t.from < b.t.from ? -1 : 1));
}

export function mainLines(c: ChartData, b: BalData, d: YogaData, at: string, hi: boolean): Line[] {
  const order = byStrength(b), top = order[0], low = order[6], P = (g: Graha) => b.shadbala[g].percent_strength;
  const bal = (g: Graha) => { const w = why(d, g, hi); return hi ? `${pct(P(g))}${w ? `, ${w}` : ""}। ${seat(c, g, hi)}।` : `${pct(P(g))}${w ? `, ${w}` : ""}. It sits ${seat(c, g, hi)}.`; };
  const out: Line[] = [
    { k: P(top) >= 100 && d.planets[top].level !== "weak" ? "good" : "mid", b: hi ? `षड्बल में सबसे बली ${gn(top, hi)}` : `Strongest by Shadbala: ${gn(top, hi)}`, t: bal(top) },
    { k: P(low) < 100 && d.planets[low].level !== "strong" ? "bad" : "mid", b: P(low) < 100 ? (hi ? `षड्बल में सबसे कमज़ोर ${gn(low, hi)}` : `Weakest by Shadbala: ${gn(low, hi)}`) : hi ? `षड्बल में सबसे नीचे ${gn(low, hi)}` : `Lowest by Shadbala: ${gn(low, hi)}`, t: `${bal(low)}${P(low) < 100 ? "" : hi ? " ज़रूरी बल इसका भी पूरा है।" : " Even so it has all the strength it needs."}` },
  ];
  const { maha, antar } = dashaAt(c, at);
  if (maha && antar) {
    const one = (g: Graha) => `${gn(g, hi)} ${seat(c, g, hi)} (${level(d, g, hi)})`, both = `${one(maha.lord)}${antar.lord !== maha.lord ? `; ${one(antar.lord)}` : ""}${end(hi)}`;
    out.push({ k: "", b: hi ? `अभी ${gn(maha.lord, hi)} महादशा, ${gn(antar.lord, hi)} अंतर्दशा` : `Now ${maha.lord} mahadasha, ${antar.lord} antardasha`, t: hi ? `${upto(antar.end_time, hi)}। ${both}` : `${cap(upto(antar.end_time, hi))}. ${both}` });
  }
  const now = goodYogas(d).filter((y) => speaksAt(y, c.dasha.maha, at)), best = goodYogas(d)[0];
  /* a yoga counted from the Moon says so: many astrologers count only from the lagna */
  const how = (y: YogaData["found"][number]) => { const f = y.hits.find((h) => h.form)?.form; return f ? ` ${say(f, hi)}${end(hi)}` : ""; };
  const made = (y: YogaData["found"][number]) => (hi ? `${graha(makersOf(y), hi)} से बना, ${say(POWER[powerOf(y, d.planets)], hi)}।` : `Made by ${graha(makersOf(y), hi)}, ${say(POWER[powerOf(y, d.planets)], hi).toLowerCase()}.`);
  if (now.length) out.push({ k: powerOf(now[0], d.planets) === "weak" ? "mid" : "good", b: hi ? `चल रही दशा का योग: ${yogaName(now[0], hi)}` : `Yoga of the running dasha: ${yogaName(now[0], hi)}`, t: `${made(now[0])}${how(now[0])} ${hi ? now[0].result_hi : now[0].result_en}` });
  else if (best) {
    const t = timesOf(makersOf(best), c.dasha.maha).filter((x) => x.from > at).sort((a, b) => (a.from < b.from ? -1 : 1))[0], lords = t?.lords.map((g) => gn(g, hi)).join(" – ");
    out.push({ k: powerOf(best, d.planets) === "weak" ? "mid" : "good", b: hi ? `सबसे आगे का योग: ${yogaName(best, hi)}` : `Leading yoga: ${yogaName(best, hi)}`, t: `${made(best)}${how(best)} ${t ? (hi ? `अगली बार ${fmtDate(t.from, hi)} से, ${lords} की दशा में।` : `It speaks next from ${fmtDate(t.from, hi)}, in the dasha of ${lords}.`) : hi ? best.result_hi : best.result_en}` });
  }
  out.push(mangalLine(c, hi));
  const snake = d.found.find((y) => y.id === "kala_sarpa");
  if (snake) out.push({ k: "mid", b: `${yogaName(snake, hi)} ${hi ? "योग" : "yoga"}`, t: `${hi ? snake.rule_hi : snake.rule_en} ${hi ? snake.result_hi : snake.result_en}` });
  out.push(badhakLine(c, at, hi));
  return out;
}

export function vargaLines(c: ChartData, hi: boolean): Line[] {
  const same = [...SEVEN, "Rahu" as Graha, "Ketu" as Graha].filter((g) => c.planets[g].is_vargottama), nav = c.vargas.D9.lagna, who = [...(c.lagna.sign_index === nav ? [hi ? "लग्न" : "the lagna"] : []), ...same.map((g) => gn(g, hi))];
  const V = (g: Graha) => c.vimshopaka[g].scores["16"], order = [...SEVEN].sort((a, b) => V(b) - V(a)), top = order[0], low = order[6], lord = SIGN_LORD[nav], at = inVarga(c, "D9", lord);
  const is = (h: "exalted" | "own" | "low") => SEVEN.filter((g) => inVarga(c, "D9", g).high === h), up = is("exalted"), own = is("own"), low9 = is("low");
  const part = (list: Graha[], w: Two) => (list.length ? [`${graha(list, hi)} ${say(w, hi)}`] : []);
  return [
    who.length ? { k: "good", b: hi ? `वर्गोत्तम: ${and(who, hi)}` : `Vargottama: ${and(who, hi)}`, t: hi ? "लग्न कुंडली और नवांश, दोनों में एक ही राशि। इनका फल टिकता है।" : "The same sign in the birth chart and the navamsha. What they give lasts." }
      : { k: "", b: hi ? "कोई ग्रह वर्गोत्तम नहीं" : "No vargottama graha", t: hi ? "लग्न कुंडली और नवांश में किसी की राशि एक नहीं है।" : "None has the same sign in the birth chart and the navamsha." },
    { k: at.k, b: hi ? `नवांश लग्न ${sn(nav, hi)}` : `Navamsha lagna ${sn(nav, hi)}`, t: hi ? `इसका स्वामी ${gn(lord, hi)} नवांश के भाव ${at.house} में${at.high ? `, ${say(HIGH[at.high], hi)}` : ""}। विवाह और भीतर का बल यहीं से देखें।` : `Its lord ${lord} is in house ${at.house} of the navamsha${at.high ? `, ${say(HIGH[at.high], hi)}` : ""}. Read marriage and inner strength from here.` },
    ...(up.length || own.length || low9.length ? [{ k: (!low9.length ? "good" : up.length || own.length ? "mid" : "bad") as Tone, b: hi ? "नवांश में ग्रह" : "Grahas in the navamsha", t: cap([...part(up, HIGH.exalted), ...part(own, HIGH.own), ...part(low9, HIGH.low)].join("; ")) + end(hi) }] : []),
    { k: V(top) >= 15 ? "good" : V(top) >= 10 ? "mid" : "bad", b: hi ? `सोलह वर्गों में सबसे ऊपर ${gn(top, hi)}` : `Best over sixteen vargas: ${gn(top, hi)}`, t: hi ? `विंशोपक ${V(top).toFixed(1)} / 20। सबसे नीचे ${gn(low, hi)}, ${V(low).toFixed(1)}।` : `Vimshopaka ${V(top).toFixed(1)} of 20. Lowest is ${gn(low, hi)} with ${V(low).toFixed(1)}.` },
  ];
}

/** The house each varga is opened for. */
const FOR: Record<number, number> = { 2: 2, 3: 3, 4: 4, 7: 5, 9: 7, 10: 10, 12: 9, 16: 4, 20: 5, 24: 4, 40: 4, 45: 9, 5: 5, 6: 6, 8: 8, 11: 11 };
/** One varga in depth: its lagna, the house it is opened for, the birth chart's lord of that house in it, and the running dasha. */
export function vargaDeepLines(d: VargaData, c: ChartData, info: Two & { id: string; forHi: string; forEn: string }, two: boolean, hi: boolean): Line[] {
  const P = d.planets, D = info.id.replace("D", "D-"), out: Line[] = [], n = FOR[d.varga], all = [...SEVEN, "Rahu" as Graha, "Ketu" as Graha];
  const reason = (g: Graha) => { const w = because(P[g], hi); return w ? `${hi ? "। " : "; "}${w}` : ""; };
  const stands = (g: Graha) => (two ? sn(P[g].sign_index, hi) + (hi ? " में" : "") : hi ? `भाव ${P[g].house} में, ${sn(P[g].sign_index, hi)}` : `house ${P[g].house}, ${sn(P[g].sign_index, hi)}`);
  const lord = SIGN_LORD[d.lagna.sign_index], tone = (g: Graha): Tone => (two ? "" : POWER[P[g].level].k);
  if (!two) out.push({ k: tone(lord), b: hi ? `${D} का लग्न ${sn(d.lagna.sign_index, hi)}, लग्नेश ${gn(lord, hi)} ${say(POWER[P[lord].level], hi)}` : `${D} lagna ${sn(d.lagna.sign_index, hi)}, its lord ${lord} is ${POWER[P[lord].level].en.toLowerCase()}`, t: cap(stands(lord)) + reason(lord) + end(hi) });
  if (n) {
    const born = SIGN_LORD[mod12(c.lagna.sign_index + n - 1)];
    out.push({ k: tone(born), b: hi ? `जन्म कुंडली के भाव ${n} का स्वामी ${gn(born, hi)}` : `${born}, lord of house ${n} of the birth chart`, t: hi ? `${stands(born)}${two ? "" : reason(born)}। ${info.forHi} के लिए सबसे पहले इसे देखें।` : `${cap(stands(born))}${two ? "" : reason(born)}. Look at it first for ${info.forEn.toLowerCase()}.` });
    if (!two && n !== 1) {
      const s = mod12(d.lagna.sign_index + n - 1), l = SIGN_LORD[s], inside = all.filter((g) => P[g].sign_index === s);
      out.push({ k: inside.length ? (inside.every((g) => P[g].level === "strong") ? "good" : inside.some((g) => P[g].level === "weak") ? "mid" : "") : "", b: hi ? `${D} के भाव ${n} में ${inside.length ? graha(inside, hi) : "कोई ग्रह नहीं"}` : inside.length ? `${graha(inside, hi)} in house ${n} of ${D}` : `House ${n} of ${D} is empty`, t: hi ? `इस भाव का स्वामी ${gn(l, hi)} ${stands(l)}, ${say(POWER[P[l].level], hi)}।` : `Its lord ${l} is in ${stands(l)}, ${POWER[P[l].level].en.toLowerCase()}.` });
    }
  }
  const same = all.filter((g) => P[g].same_sign);
  if (!two && same.length) out.push({ k: "good", b: hi ? `राशि कुंडली जैसी ही राशि में ${graha(same, hi)}` : `In the same sign as in the birth chart: ${graha(same, hi)}`, t: hi ? "जो बात जन्म कुंडली कहती है, यह वर्ग भी वही कहता है।" : "What the birth chart says of them, this varga says too." });
  const { maha, antar } = dashaAt(c, d.at);
  if (maha && antar && !two) { const both = [...new Set([maha.lord, antar.lord])]; out.push({ k: both.every((g) => tone(g) === "good") ? "good" : both.every((g) => tone(g) === "bad") ? "bad" : "mid", b: hi ? `चल रही दशा: ${gn(maha.lord, hi)}, ${gn(antar.lord, hi)}` : `Running dasha: ${maha.lord}, ${antar.lord}`, t: both.map((g) => `${gn(g, hi)} ${hi ? "" : "in "}${stands(g)} (${say(POWER[P[g].level], hi).toLowerCase()})`).join("; ") + end(hi) }); }
  return out;
}

/** Two charts together: where the lagnas and Moons fall in each other, who stands on whose lagna and Moon, and what is alike. */
export function twoLines(a: Side, b: Side, people: boolean, hi: boolean): Line[] {
  const A = a.c.vargas[a.v], B = b.c.vargas[b.v], all = [...SEVEN, "Rahu" as Graha, "Ketu" as Graha];
  const pair = (x: number, y: number) => [houseFrom(x, y), houseFrom(y, x)], [l1, l2] = pair(A.lagna, B.lagna), [m1, m2] = pair(A.planets.Moon, B.planets.Moon), hard = [2, 6, 8, 12].includes(m1), same = all.filter((g) => A.planets[g] === B.planets[g]);
  const on = (n: typeof A, sign: number) => all.filter((g) => n.planets[g] === sign);
  const meets = ([[a, A, b, B], [b, B, a, A]] as const).flatMap(([x, X, y, Y]) => ([["lagna", X.lagna], ["moon", X.planets.Moon]] as const).flatMap(([what, sign]) => { const w = on(Y, sign); return w.length ? [hi ? `${x.name} ${what === "lagna" ? "के लग्न" : "के चंद्र"} की राशि में ${y.name} के ${graha(w, true)}` : `${graha(w, false)} of ${y.name} in the sign of ${x.name}'s ${what === "lagna" ? "lagna" : "Moon"}`] : []; }));
  return [
    { k: "", b: hi ? `${b.name} का लग्न ${a.name} के भाव ${l1} में` : `${b.name}'s lagna in house ${l1} of ${a.name}`, t: hi ? `${sn(B.lagna, hi)} राशि। उल्टा देखें तो ${a.name} का लग्न ${b.name} के भाव ${l2} में।` : `The sign ${sn(B.lagna, hi)}. The other way, ${a.name}'s lagna is in house ${l2} of ${b.name}.` },
    ...(people ? [{ k: (hard ? "mid" : "good") as Tone, b: hi ? `चंद्र राशियाँ ${m1 === 1 ? "एक ही" : `${m1} और ${m2}`}` : m1 === 1 ? "The same Moon sign" : `Moon signs ${m1} and ${m2} from each other`, t: hi ? `${a.name}: ${sn(A.planets.Moon, hi)}, ${b.name}: ${sn(B.planets.Moon, hi)}। ${hard ? "इस दूरी में मन का मेल मेहनत माँगता है।" : "इस दूरी में मन आसानी से मिलता है।"}` : `${a.name}: ${sn(A.planets.Moon, hi)}, ${b.name}: ${sn(B.planets.Moon, hi)}. ${hard ? "At this distance the minds need some effort to meet." : "At this distance the minds meet easily."}` }] : []),
    meets.length ? { k: "", b: hi ? "लग्न और चंद्र पर" : "On the lagna and the Moon", t: meets.join("; ") + end(hi) } : { k: "", b: hi ? "लग्न और चंद्र पर कोई नहीं" : "None on the lagna or the Moon", t: hi ? "किसी का ग्रह दूसरे के लग्न या चंद्र की राशि में नहीं है।" : "No graha of one stands in the sign of the other's lagna or Moon." },
    { k: same.length && !people ? "good" : "", b: hi ? `दोनों में एक ही राशि: ${same.length ? graha(same, hi) : "कोई ग्रह नहीं"}` : `In the same sign in both: ${same.length ? graha(same, hi) : "no graha"}`, t: hi ? `नौ ग्रहों में से ${same.length || "किसी"} की राशि दोनों कुंडलियों में एक ${same.length ? "है" : "नहीं है"}।` : `${same.length ? `${same.length} of the nine grahas stand${same.length === 1 ? "s" : ""}` : "None of the nine grahas stands"} in one sign in both charts.` },
  ];
}

export function yogaLines(d: YogaData, c: ChartData, at: string, hi: boolean): Line[] {
  const good = goodYogas(d), strong = good.filter((y) => powerOf(y, d.planets) === "strong"), now = good.filter((y) => speaksAt(y, c.dasha.maha, at)), next = comes(d, c, at)[0], hard = d.found.filter((y) => (y.tone === "hard" || y.group === "hard") && !y.silent), { maha, antar } = dashaAt(c, at);
  const more = (n: number, most: number) => (n > most ? (hi ? " और दूसरे।" : " and more.") : end(hi));
  const out: Line[] = [strong.length ? { k: "good", b: hi ? `पूरे बली शुभ योग: ${strong.length}` : `Fully strong good yogas: ${strong.length}`, t: yogas(strong.slice(0, 3), hi) + more(strong.length, 3) }
    : { k: "mid", b: hi ? "कोई शुभ योग पूरा बली नहीं" : "No good yoga is fully strong", t: good.length ? (hi ? `ग्रहों से ${good.length} बने हैं, पर हर एक का कोई ग्रह मध्यम या कमज़ोर है।` : `Grahas make ${good.length}, but each has a middling or weak maker.`) : hi ? "ग्रहों से बनने वाला कोई शुभ योग नहीं मिला।" : "No good yoga made by grahas was found." }];
  if (now.length && maha && antar) out.push({ k: "good", b: hi ? "अभी बोल रहे हैं" : "Speaking now", t: hi ? `${yogas(now.slice(0, 3), hi)}। ${gn(maha.lord, hi)} महादशा में ${gn(antar.lord, hi)} अंतर्दशा ${upto(antar.end_time, hi)}।` : `${yogas(now.slice(0, 3), hi)}. ${antar.lord} antardasha of ${maha.lord}, ${upto(antar.end_time, hi)}.` });
  if (next) out.push({ k: "", b: hi ? `आगे: ${yogaName(next.y, hi)}` : `Next: ${yogaName(next.y, hi)}`, t: hi ? `${fmtDate(next.t.from, hi)} से, ${next.t.lords.length > 1 ? `${gn(next.t.lords[0], hi)} महादशा की ${gn(next.t.lords[1], hi)} अंतर्दशा में` : `${gn(next.t.lords[0], hi)} महादशा में`}।` : `From ${fmtDate(next.t.from, hi)}, in the ${next.t.lords.length > 1 ? `${next.t.lords[1]} antardasha of ${next.t.lords[0]}` : `mahadasha of ${next.t.lords[0]}`}.` });
  out.push(hard.length ? { k: hard.some((y) => y.tone === "hard") ? "bad" : "mid", b: hi ? `कष्ट वाले योग: ${hard.length}` : `Difficult yogas: ${hard.length}`, t: hard.slice(0, 4).map((y) => yogaName(y, hi)).join(", ") + more(hard.length, 4) } : { k: "good", b: hi ? "कोई कष्ट वाला योग नहीं" : "No difficult yoga", t: hi ? "जो जाँचे गए, उनमें से एक भी नहीं बना।" : "None of those checked is formed." });
  return out;
}

export function specialLines(d: SpecialData, c: ChartData, hi: boolean): Line[] {
  type Row = { b: Graha | "Lagna"; r: SpecialData["rows"]["Sun"] };
  const all: Row[] = (["Lagna", ...SEVEN, "Rahu", "Ketu"] as Array<Row["b"]>).map((b) => ({ b, r: d.rows[b] })), of = (f: (r: Row["r"]) => unknown) => all.filter((x) => f(x.r)).map((x) => (x.b === "Lagna" ? (hi ? "लग्न" : "the lagna") : gn(x.b, hi)));
  const { yogi, avayogi } = d.yogi, well = of((r) => r.pushkara_navamsha || r.pushkara_bhaga);
  const care = ([[of((r) => r.mrityu?.inside), "मृत्यु भाग में", "in mrityu bhaga"], [of((r) => r.gandanta !== null), "गंडांत में", "in gandanta"], [of((r) => r.marana), "मारण कारक स्थान में", "in marana karaka sthana"], [of((r) => r.combust), "अस्त", "combust"]] as Array<[string[], string, string]>)
    .flatMap(([list, h, e]) => (list.length ? [`${and(list, hi)} ${hi ? h : e}`] : []));
  const moon = d.rows.Moon.nakshatra;
  return [
    { k: "good", b: hi ? `योगी ${gn(yogi, hi)}` : `Yogi: ${gn(yogi, hi)}`, t: hi ? `${seat(c, yogi, hi)}। इसकी दशा धन और सफलता के लिए अच्छी मानी जाती है।` : `It sits ${seat(c, yogi, hi)}. Its dasha is held good for money and success.` },
    { k: "mid", b: hi ? `अवयोगी ${gn(avayogi, hi)}` : `Avayogi: ${gn(avayogi, hi)}`, t: hi ? `${seat(c, avayogi, hi)}। इसकी दशा में रुकावट का ध्यान रखें।` : `It sits ${seat(c, avayogi, hi)}. Look out for hindrance in its dasha.` },
    ...(well.length ? [{ k: "good" as Tone, b: hi ? "पुष्कर अंश में" : "In a pushkara part", t: `${cap(and(well, hi))}${hi ? "। यहाँ बैठा ग्रह सँभला रहता है।" : ". A graha here stays well kept."}` }] : []),
    care.length ? { k: "bad", b: hi ? "ध्यान देने वाले" : "To be watched", t: cap(care.join("; ")) + end(hi) } : { k: "good", b: hi ? "कोई ग्रह कठिन अंश में नहीं" : "No graha in a hard degree", t: hi ? "मृत्यु भाग, गंडांत, मारण स्थान और अस्त, चारों से सब बचे हैं।" : "None is in mrityu bhaga, gandanta or marana sthana, and none is combust." },
    ...(d.rows.Moon.gandmool ? [{ k: "mid" as Tone, b: hi ? "जन्म गंडमूल नक्षत्र में" : "Born in a gandmool star", t: hi ? `${moon.name_hi}, पद ${moon.pada}। परंपरा में इसकी शांति कराई जाती है।` : `${moon.name}, pada ${moon.pada}. By custom its shanti is held.` }] : []),
  ];
}

export function dashaLines(path: Period[], c: ChartData, d: YogaData, hi: boolean): Line[] {
  const [m, a] = path;
  if (!m) return [];
  const one = (p: Period, name: string): Line => { const s = d.planets[p.lord], w = because(s, hi); return { k: POWER[s.level].k, b: `${gn(p.lord, hi)} ${name}, ${level(d, p.lord, hi)}`, t: hi ? `${seat(c, p.lord, hi)}${w ? `। ${w}` : ""}। ${upto(p.end_time, hi)}।` : `${cap(seat(c, p.lord, hi))}${w ? `; ${w}` : ""}. ${cap(upto(p.end_time, hi))}.` }; };
  const out = [one(m, hi ? "महादशा" : "mahadasha")];
  if (!a) return out;
  if (a.lord !== m.lord) {
    out.push(one(a, hi ? "अंतर्दशा" : "antardasha"));
    const r = between(c, m.lord, a.lord), f = c.friendship[m.lord]?.[a.lord]?.compound, lo = Math.min(r.n, r.back), top = Math.max(r.n, r.back);
    out.push({ k: r.n === 1 ? "mid" : r.k, b: r.n === 1 ? (hi ? "दोनों एक ही राशि में" : "Both in one sign") : lo === top ? (hi ? "दोनों आमने-सामने" : "They face each other") : hi ? `एक-दूसरे से ${lo} और ${top} में` : `${lo} and ${top} from each other`,
      t: (r.n === 1 ? (hi ? "दोनों का फल मिलकर आता है" : "What they give comes together") : r.k === "good" ? (hi ? "एक-दूसरे का साथ देते हैं" : "They support each other") : hi ? "खिंचाव रहता है, बदलाव और ख़र्च का ध्यान रखें" : "There is a pull; mind changes and expense") + (f ? (hi ? `। मैत्री: ${say(RELATION[f], hi)}।` : `. Friendship: ${say(RELATION[f], hi).toLowerCase()}.`) : end(hi)) });
  }
  out.push({ k: "", b: hi ? "इस समय सामने आने वाले विषय" : "What comes forward in it", t: cap(bhavFor([...new Set([c.planets[a.lord].house, ...rules(c, a.lord)])].sort((x, y) => x - y), hi)) + end(hi) });
  return out;
}

export function gocharLines(d: GocharData, c: ChartData, hi: boolean): Line[] {
  const one = (g: "Jupiter" | "Saturn"): Line => {
    const r = d.planets[g], n = r.bav ?? 4, veil = r.good && r.vedha_by.length > 0;
    return { k: r.good ? (veil ? "mid" : "good") : n >= 5 ? "mid" : "bad", b: hi ? `${gn(g, hi)} भाव ${r.from_lagna} में` : `${g} in house ${r.from_lagna}`,
      t: (hi ? `${matter(r.from_lagna, hi)}। चंद्र से भाव ${r.from_moon}, ${r.good ? "शुभ" : "शुभ नहीं"}${veil ? `, पर ${graha(r.vedha_by, hi)} का वेध` : ""}। अपने ${n} बिंदु` : `${cap(matter(r.from_lagna, hi))}. House ${r.from_moon} from the Moon, ${r.good ? "good" : "not good"}${veil ? `, but with vedha by ${graha(r.vedha_by, hi)}` : ""}. ${n} points of its own`) + (r.leaves ? `, ${upto(r.leaves, hi)}` : "") + end(hi) };
  };
  const two = doubled(d), big = d.events.find((e) => e.kind === "sign" && ["Saturn", "Jupiter", "Rahu"].includes(e.planet)), h = big ? houseFrom(c.lagna.sign_index, big.sign_index) : 1;
  return [one("Jupiter"), one("Saturn"),
    { k: two.length ? "good" : "", b: hi ? "गुरु और शनि, दोनों का असर" : "Jupiter and Saturn together", t: two.length ? (hi ? `${bhavFor(two, hi)}। दशा साथ दे तो इन विषयों के बड़े काम इसी समय बनते हैं।` : `${cap(bhavFor(two, hi))}. With the dasha agreeing, big events in these matters come now.`) : hi ? "अभी कोई भाव ऐसा नहीं जिसे दोनों छू रहे हों।" : "No house is touched by both now." },
    ...(big ? [{ k: "" as Tone, b: hi ? "अगला बड़ा बदलाव" : "Next big change", t: hi ? `${fmtDate(big.at, hi)} को ${gn(big.planet, hi)} ${sn(big.sign_index, hi)} में, भाव ${h} (${matter(h, hi)})।` : `${big.planet} enters ${sn(big.sign_index, hi)} on ${fmtDate(big.at, hi)}, house ${h} (${matter(h, hi)}).` }] : [])];
}

const bit = (list: DashaBit[], at: string): DashaBit | undefined => list[running(list, at)];
export function otherLines(d: OtherDashaData, c: ChartData, at: string, hi: boolean): Line[] {
  const out: Line[] = [], y = bit(d.dashas.yogini.periods, at), sub = y && bit(y.antardashas ?? [], at), n = bit(d.dashas.narayana.periods, at), w = y?.lord && YOGINI[y.lord], s = sub?.lord && YOGINI[sub.lord];
  if (y && w) out.push({ k: w.good ? "good" : "bad", b: hi ? `योगिनी: ${w.hi}` : `Yogini: ${w.en}`, t: hi ? `${w.good ? "अच्छी" : "कठिन"} मानी जाती है, ${upto(y.end_time, hi)}।${s ? ` इसमें ${s.hi} की अंतर्दशा ${upto(sub!.end_time, hi)}।` : ""}` : `Held ${w.good ? "good" : "hard"}, ${upto(y.end_time, hi)}.${s ? ` In it the antardasha of ${s.en}, ${upto(sub!.end_time, hi)}.` : ""}` });
  if (n?.sign !== undefined) { const h = houseFrom(c.lagna.sign_index, n.sign); out.push({ k: "", b: hi ? `नारायण: ${sn(n.sign, hi)}, भाव ${h}` : `Narayana: ${sn(n.sign, hi)}, house ${h}`, t: hi ? `${matter(h, hi)} की बातें आगे, ${upto(n.end_time, hi)}।` : `Matters of ${matter(h, hi)} come forward, ${upto(n.end_time, hi)}.` }); }
  const ash = d.dashas.ashtottari, a = bit(ash.periods, at), more = DASHAS.filter((x) => x.group === 2 && d.dashas[x.id]?.applies);
  out.push(ash.applies ? { k: "good", b: hi ? "अष्टोत्तरी लागू है" : "Ashtottari applies", t: (hi ? "राहु लग्नेश से केंद्र या त्रिकोण में है।" : "Rahu is in a kendra or trikona from the lagna lord.") + (a?.lord ? (hi ? ` अभी ${gn(a.lord, hi)}, ${upto(a.end_time, hi)}।` : ` Now ${a.lord}, ${upto(a.end_time, hi)}.`) : "") }
    : { k: "", b: hi ? "अष्टोत्तरी की शर्त पूरी नहीं" : "Ashtottari does not apply", t: hi ? "राहु लग्नेश से केंद्र या त्रिकोण में नहीं, या लग्न में ही है।" : "Rahu is not in a kendra or trikona from the lagna lord, or is in the lagna itself." });
  out.push(more.length ? { k: "good", b: hi ? "शर्त पूरी करती हैं" : "Conditions met", t: hi ? `${and(more.map((x) => x.hi), hi)}। विंशोत्तरी के साथ मिलाकर देखें।` : `${and(more.map((x) => x.en), hi)}. Read ${more.length > 1 ? "them" : "it"} beside Vimshottari.` }
    : { k: "", b: hi ? "शर्त वाली कोई दशा नहीं" : "No conditional dasha applies", t: hi ? "आठ में से किसी की शर्त पूरी नहीं होती। विंशोत्तरी और योगिनी काफ़ी हैं।" : "The condition of none of the eight is met. Vimshottari and Yogini are enough." });
  return out;
}

const KIND: Graha[] = ["Jupiter", "Venus", "Mercury", "Moon"];
/** `refs`: the lagna, the Moon's and the Sun's sign; `y`, `m`: the year and month of life, from 0. */
export function sudarshanaLines(refs: number[], signs: Record<Graha, number>, y: number, m: number, hi: boolean): Line[] {
  const h = (y % 12) + 1, mh = ((y + m) % 12) + 1, from = hi ? ["लग्न", "चंद्र", "सूर्य"] : ["the lagna", "the Moon", "the Sun"], all = Object.keys(signs) as Graha[];
  const seen = refs.map((r) => { const s = mod12(r + h - 1); return all.filter((g) => signs[g] === s || looksFrom(g, signs[g] + 1).includes(s + 1)); });
  const tell = (good: boolean) => seen.flatMap((list, i) => { const x = list.filter((g) => KIND.includes(g) === good); return x.length ? [hi ? `${from[i]} से ${graha(x, hi)}` : `${graha(x, hi)} from ${from[i]}`] : []; }), good = tell(true), hard = tell(false);
  return [
    { k: "", b: hi ? `भाव ${h} का साल` : `A year of house ${h}`, t: hi ? `${matter(h, hi)}। महीना भाव ${mh} का: ${matter(mh, hi)}।` : `${cap(matter(h, hi))}. The month belongs to house ${mh}: ${matter(mh, hi)}.` },
    { k: good.length > 1 ? "good" : "mid", b: hi ? "साल को सहारा" : "Support of the year", t: good.length ? good.join("; ") + end(hi) + (good.length === 3 ? (hi ? " तीनों जगह से सहारा है।" : " There is support from all three.") : "") : hi ? "इस भाव पर किसी शुभ ग्रह का असर नहीं।" : "No benefic touches this house." },
    { k: hard.length > 1 ? "bad" : hard.length ? "mid" : "good", b: hi ? "साल पर दबाव" : "Pressure on the year", t: hard.length ? hard.join("; ") + end(hi) : hi ? "किसी पाप ग्रह का असर नहीं।" : "No malefic touches it." },
  ];
}

type Struck = Array<{ name: string; by: Graha[] }>;
export function sbcLines(hard: Struck, soft: Struck, latta: Graha[], hi: boolean): Line[] {
  const tell = (l: Struck) => l.map((x) => `${x.name} (${x.by.map((g) => gn(g, hi)).join(", ")})`).join("; ") + end(hi);
  return [
    { k: hard.length > 2 ? "bad" : hard.length ? "mid" : "good", b: hi ? `पाप वेध: 5 में से ${hard.length}` : `Malefics strike ${hard.length} of 5`, t: hard.length ? tell(hard) : hi ? "जन्म का कोई अंग पाप ग्रह के वेध में नहीं।" : "No birth point is struck by a malefic." },
    { k: soft.length ? "good" : "", b: hi ? `शुभ वेध: 5 में से ${soft.length}` : `Benefics strike ${soft.length} of 5`, t: soft.length ? tell(soft) : hi ? "अभी शुभ ग्रहों का सहारा नहीं।" : "No support from benefics now." },
    latta.length ? { k: "bad", b: hi ? "जन्म नक्षत्र पर लत्ता" : "Latta on the birth star", t: hi ? `${graha(latta, hi)} की। नया काम इस समय टालें।` : `By ${graha(latta, hi)}. Put off new work in this time.` }
      : { k: "good", b: hi ? "जन्म नक्षत्र पर लत्ता नहीं" : "No latta on the birth star", t: hi ? "किसी ग्रह की लात जन्म के तारे पर नहीं पड़ रही।" : "No graha's kick falls on the star of birth." },
  ];
}

const TAJ: Record<string, Two & { k: Tone }> = { very_strong: { hi: "अति बली", en: "very strong", k: "good" }, strong: { hi: "बली", en: "strong", k: "good" }, ordinary: { hi: "मध्यम", en: "ordinary", k: "mid" }, weak: { hi: "निर्बल", en: "weak", k: "bad" } };
export function varshLines(d: VarshData, today: string, hi: boolean): Line[] {
  const yl = d.year_lord, l = TAJ[d.bala[yl.planet].pancha.label], mh = d.muntha.house, far = houseFrom(d.natal_lagna, d.lagna.sign_index), best = [9, 10, 11].includes(mh), fine = [1, 2, 3, 5].includes(mh), day = today.slice(0, 10), now = d.mudda.find((p) => p.start_date <= day && day < p.end_date);
  return [
    { k: l.k, b: hi ? `वर्षेश ${gn(yl.planet, hi)}, ${l.hi}` : `Year lord ${yl.planet}, ${l.en}`, t: hi ? `बल ${yl.bala.toFixed(1)} / 20। वर्ष कुंडली के भाव ${yl.house} में: ${matter(yl.house, hi)}।` : `Strength ${yl.bala.toFixed(1)} of 20. In house ${yl.house} of the year chart: ${matter(yl.house, hi)}.` },
    { k: best || fine ? "good" : "mid", b: hi ? `मुंथा भाव ${mh} में` : `Muntha in house ${mh}`, t: `${cap(matter(mh, hi))}${end(hi)} ${best ? (hi ? "यह सबसे अच्छी जगहों में है।" : "One of its best places.") : fine ? (hi ? "अच्छी जगह है।" : "A good place.") : hi ? "यहाँ यह मेहनत ज़्यादा माँगती है।" : "Here it asks for more effort."}` },
    { k: TRIK.includes(far) ? "mid" : "", b: hi ? `वर्ष लग्न ${sn(d.lagna.sign_index, hi)}` : `Year lagna ${sn(d.lagna.sign_index, hi)}`, t: hi ? `जन्म लग्न से भाव ${far}: साल का ज़ोर ${matter(far, hi)} पर।` : `House ${far} from the birth lagna: the year leans on ${matter(far, hi)}.` },
    ...(now ? [{ k: "" as Tone, b: hi ? `अभी मुद्दा दशा ${gn(now.planet, hi)}` : `Mudda dasha now: ${now.planet}`, t: hi ? `${upto(now.end_date, hi)}। वर्ष कुंडली के भाव ${d.planets[now.planet].house} में: ${matter(d.planets[now.planet].house, hi)}।` : `${cap(upto(now.end_date, hi))}. In house ${d.planets[now.planet].house} of the year chart: ${matter(d.planets[now.planet].house, hi)}.` }] : []),
    tripatakiLine(d, today, hi),
  ];
}

export function balLines(b: BalData, c: ChartData, hi: boolean): Line[] {
  const order = byStrength(b), P = (g: Graha) => b.shadbala[g].percent_strength, low = order.filter((g) => P(g) < 100), houses = [...b.bhava_bala].sort((x, y) => y.total_virupas - x.total_virupas).map((h) => h.house);
  const gap = (g: Graha) => b.shadbala[g].ishta_phala - b.shadbala[g].kashta_phala, ranked = [...SEVEN].sort((x, y) => gap(y) - gap(x)), kind = ranked.filter((g) => gap(g) > 0), hard = ranked.filter((g) => gap(g) <= 0).reverse();
  return [
    { k: P(order[0]) >= 100 ? "good" : "mid", b: hi ? `सबसे बली ${gn(order[0], hi)}, ${pct(P(order[0]))}` : `Strongest: ${order[0]}, ${pct(P(order[0]))}`, t: hi ? `${seat(c, order[0], hi)}। इन भावों को यही सँभालता है।` : `${cap(seat(c, order[0], hi))}. It carries these houses.` },
    low.length ? { k: "bad", b: hi ? "जितना चाहिए, उससे कम" : "Below what is needed", t: and(low.map((g) => `${gn(g, hi)} (${pct(P(g))})`), hi) + end(hi) } : { k: "good", b: hi ? "सातों ग्रह पूरे बल के हैं" : "All seven have full strength", t: hi ? `सबसे कम ${gn(order[6], hi)}, ${pct(P(order[6]))}।` : `The least is ${order[6]}, ${pct(P(order[6]))}.` },
    { k: "", b: hi ? "बली और कमज़ोर भाव" : "Strong and weak houses", t: hi ? `बली: ${bhavFor(houses.slice(0, 3), hi)}। कमज़ोर: ${bhavFor(houses.slice(-3), hi)}।` : `Strong: ${bhavFor(houses.slice(0, 3), hi)}. Weak: ${bhavFor(houses.slice(-3), hi)}.` },
    { k: "", b: hi ? "अपनी दशा में" : "In their own dashas", t: [...(kind.length ? [hi ? `सुख ज़्यादा देते हैं: ${graha(kind, hi)}।` : `More comfort from ${graha(kind, hi)}.`] : []), ...(hard.length ? [hi ? `मेहनत ज़्यादा कराते हैं: ${graha(hard, hi)}।` : `More effort from ${graha(hard, hi)}.`] : [])].join(" ") },
  ];
}

export function ashtakLines(d: AshtakData, c: ChartData, hi: boolean): Line[] {
  const H = Array.from({ length: 12 }, (_, i) => ({ h: i + 1, v: d.sav[signOf(c, i + 1)] })), up = H.filter((x) => x.v >= 30).sort((a, b) => b.v - a.v), low = H.filter((x) => x.v < 25).sort((a, b) => a.v - b.v), v = (h: number) => H[h - 1].v;
  const tell = (l: typeof H) => l.slice(0, 4).map((x) => (hi ? `भाव ${x.h} में ${x.v} (${matter(x.h, hi)})` : `house ${x.h} with ${x.v} (${matter(x.h, hi)})`)).join(", ");
  return [
    { k: up.length ? "good" : "mid", b: hi ? "सहारा देने वाले भाव" : "Houses that support", t: up.length ? cap(tell(up)) + end(hi) : hi ? "किसी भाव में 30 बिंदु नहीं। बल सब में बराबर बँटा है।" : "No house has 30 points. The strength is spread evenly." },
    { k: low.length ? "bad" : "good", b: hi ? "मेहनत माँगने वाले भाव" : "Houses that ask for effort", t: low.length ? cap(tell(low)) + end(hi) : hi ? "कोई भाव 25 से नीचे नहीं।" : "No house is under 25." },
    { k: v(11) > v(12) ? "good" : "mid", b: hi ? `कमाई ${v(11)}, ख़र्च ${v(12)}` : `Gains ${v(11)}, expense ${v(12)}`, t: v(11) > v(12) ? (hi ? "ग्यारहवें में बारहवें से ज़्यादा: पैसा टिकता है।" : "More in the eleventh than in the twelfth: money stays.") : v(11) === v(12) ? (hi ? "दोनों बराबर: जितना आता है, उतना जाता है।" : "Equal: as much goes as comes.") : hi ? "बारहवें में ज़्यादा: ख़र्च पर नज़र रखनी होगी।" : "More in the twelfth: expense needs watching." },
    { k: v(11) > v(10) ? "good" : "", b: hi ? `काम ${v(10)}, फल ${v(11)}` : `Work ${v(10)}, reward ${v(11)}`, t: v(11) > v(10) ? (hi ? "ग्यारहवें में दसवें से ज़्यादा: मेहनत से ज़्यादा फल।" : "More in the eleventh than in the tenth: the reward is more than the work.") : v(11) === v(10) ? (hi ? "जितनी मेहनत, उतना फल।" : "The reward equals the work.") : hi ? "दसवें में ज़्यादा: फल के लिए मेहनत ज़्यादा लगती है।" : "More in the tenth: the reward takes more work." },
  ];
}

export function jaiminiLines(d: JaiminiData, at: string, hi: boolean): Line[] {
  const K = d.karakas["8"], ak = K[0].planet, am = K[1].planet, dk = K[K.length - 1].planet, H = (s: number) => houseFrom(d.lagna, s), all = Object.keys(d.signs) as Graha[], pada = (h: number) => d.padas.find((p) => p.of_house === h)!.sign_index;
  const one = d.signs[ak] === d.signs[am], sees = d.drishti[d.signs[ak]].includes(d.signs[am]), al = pada(1), ul = pada(12), gain = all.filter((g) => d.signs[g] === mod12(al + 10)), after = all.filter((g) => d.signs[g] === mod12(ul + 1)), now = d.chara.char_dasha.find((p) => p.start_time <= at && at < p.end_time);
  return [
    { k: one || sees ? "good" : "", b: hi ? `आत्मकारक ${gn(ak, hi)}, अमात्यकारक ${gn(am, hi)}` : `Atmakaraka ${ak}, Amatyakaraka ${am}`, t: one ? (hi ? "दोनों एक ही राशि में: स्वभाव और काम एक दिशा में चलते हैं।" : "Both in one sign: nature and work pull one way.") : sees ? (hi ? "दोनों की आपस में राशि दृष्टि है: काम में पहचान मिलती है।" : "They look at each other by rasi drishti: the work brings recognition.") : hi ? `दोनों में राशि दृष्टि नहीं। रुचि और काम कारकांश ${sn(d.karakamsha, hi)} से देखें।` : `No rasi drishti between them. Read the bent and the work from the karakamsha, ${sn(d.karakamsha, hi)}.` },
    { k: "", b: hi ? `दाराकारक ${gn(dk, hi)}, उपपद ${sn(ul, hi)}` : `Darakaraka ${dk}, Upapada ${sn(ul, hi)}`, t: hi ? `दाराकारक भाव ${H(d.signs[dk])} में, उपपद भाव ${H(ul)} में। उपपद से दूसरे में ${after.length ? graha(after, hi) : "कोई ग्रह नहीं"}।` : `The Darakaraka is in house ${H(d.signs[dk])}, the Upapada in house ${H(ul)}. In the 2nd from it: ${after.length ? graha(after, hi) : "no graha"}.` },
    { k: gain.length ? "good" : "", b: hi ? `आरूढ़ लग्न ${sn(al, hi)}` : `Arudha lagna ${sn(al, hi)}`, t: gain.length ? (hi ? `उससे ग्यारहवें में ${graha(gain, hi)}: कमाई के रास्ते खुलते हैं।` : `${graha(gain, hi)} in the 11th from it: ways of income open.`) : hi ? `उससे ग्यारहवें में कोई ग्रह नहीं। वहाँ के स्वामी ${gn(SIGN_LORD[mod12(al + 10)], hi)} को देखें।` : `No graha in the 11th from it. Look at its lord, ${gn(SIGN_LORD[mod12(al + 10)], hi)}.` },
    ...(now ? [{ k: "" as Tone, b: hi ? `चर दशा ${sn(now.sign_index, hi)}, भाव ${H(now.sign_index)}` : `Chara dasha ${sn(now.sign_index, hi)}, house ${H(now.sign_index)}`, t: hi ? `${matter(H(now.sign_index), hi)} की बातें आगे, ${upto(now.end_time, hi)}।` : `Matters of ${matter(H(now.sign_index), hi)} come forward, ${upto(now.end_time, hi)}.` }] : []),
  ];
}

/** `near`: minutes from the birth to the nearer edge of the lagna's sub. */
export function kpLines(d: KpData, near: number, hi: boolean): Line[] {
  const of = (k: string) => d.topics.filter((t) => kpVerdict(t).k === k).map((t) => say(TOPIC[t.id], hi)), yes = of("good"), mixed = of("mid"), no = of("bad"), n = Math.max(1, Math.ceil(near));
  return [
    { k: yes.length ? "good" : "mid", b: hi ? "वादा है" : "Promised", t: yes.length ? yes.join("; ") + end(hi) : hi ? "कोई विषय ऐसा नहीं जिसमें रुकावट भी न हो।" : "No matter that is free of hindrance." },
    ...(mixed.length ? [{ k: "mid" as Tone, b: hi ? "मिला-जुला" : "Mixed", t: mixed.join("; ") + (hi ? "। देर या शर्त के साथ।" : ". With delay or conditions.") }] : []),
    ...(no.length ? [{ k: "bad" as Tone, b: hi ? "वादा नहीं" : "Not promised", t: no.join("; ") + end(hi) }] : []),
    { k: near < 2 ? "bad" : near < 5 ? "mid" : "good", b: hi ? `लग्न का उप स्वामी ${gn(d.lagna_sub.sub, hi)}` : `Lagna sub lord: ${d.lagna_sub.sub}`, t: near < 5 ? (hi ? `जन्म समय इसकी सीमा से सिर्फ़ ${n} मिनट दूर है। पहले समय जाँचें।` : `The birth time is only ${n} min from its edge. Check the time first.`) : hi ? `जन्म समय इसकी सीमा से ${Math.floor(near)} मिनट भीतर है।` : `The birth time is ${Math.floor(near)} min inside its window.` },
    badhakKp(d, hi),
  ];
}

const DEBT: Record<string, Two> = {
  self: { hi: "स्वऋण", en: "of the self" }, father: { hi: "पितृ ऋण", en: "of the fathers" }, mother: { hi: "मातृ ऋण", en: "of the mother" }, wife: { hi: "स्त्री ऋण", en: "of the wife" }, relatives: { hi: "संबंधी ऋण", en: "of the relatives" },
  sister: { hi: "बहन-बेटी का ऋण", en: "of sister and daughter" }, cruelty: { hi: "ज़ालिमाना ऋण", en: "of cruelty" }, unborn: { hi: "अजन्मा ऋण", en: "of the unborn" }, divine: { hi: "दरगाही ऋण", en: "divine" },
};
export function lkLines(d: LkData, hi: boolean): Line[] {
  const all = Object.keys(d.planets) as Graha[], well = all.filter((g) => { const s = d.planets[g]; return (s.exalted || s.pakka || s.own) && !s.asleep && !s.debilitated; }), sleep = all.filter((g) => d.planets[g].asleep), h = (g: Graha) => (hi ? `${gn(g, hi)} (घर ${d.houses[g]})` : `${g} (house ${d.houses[g]})`);
  return [
    { k: well.length ? "good" : "", b: hi ? "अच्छी जगह बैठे" : "Well placed", t: well.length ? `${and(well.map(h), hi)}${hi ? "। पक्के, अपने या उच्च के घर में।" : ". In a pakka, own or exalted house."}` : hi ? "पक्के, अपने या उच्च के घर में कोई जागता हुआ ग्रह नहीं।" : "No waking graha in a pakka, own or exalted house." },
    { k: sleep.length ? "mid" : "good", b: hi ? "सोए हुए ग्रह" : "Sleeping grahas", t: sleep.length ? `${and(sleep.map((g) => (hi ? `${gn(g, hi)} (${d.planets[g].wakes_at} की उम्र पर जागता है)` : `${g} (wakes at ${d.planets[g].wakes_at})`)), hi)}${end(hi)}` : hi ? "कोई नहीं, सब असर दिखाते हैं।" : "None: all show their effect." },
    { k: d.debts.length ? "bad" : "good", b: d.debts.length ? (hi ? `ऋण: ${d.debts.length}` : `Debts: ${d.debts.length}`) : hi ? "कोई ऋण नहीं" : "No debt", t: d.debts.length ? `${cap(and(d.debts.map((x) => say(DEBT[x.id], hi)), hi))}${hi ? "। उपाय नीचे हैं।" : ". The remedies are below."}` : hi ? "नौ में से एक भी नहीं बनता।" : "None of the nine is formed." },
    { k: "", b: hi ? "अभी किसका उपाय" : "Whose remedy now", t: d.now.length ? `${and(d.now.map((n) => h(n.planet)), hi)}${hi ? "। वजह और उपाय नीचे हैं।" : ". The reason and the remedies are below."}` : hi ? "दशा और गोचर से कोई ग्रह अभी उपाय नहीं माँग रहा।" : "Neither dasha nor transit asks for one now." },
  ];
}

/** `koots`: id, Hindi and English name of the eight. */
export function milanLines(d: MilanData, koots: Array<[string, string, string]>, hi: boolean): Line[] {
  const A = d.full.ashtakoot, M = d.full.mangal_dosha, R = d.rajju, names = (f: (k: { score: number; max: number }) => boolean) => koots.filter(([k]) => f(A[k])).map(([, h, e]) => (hi ? h : e)), zero = names((k) => k.score === 0), full = names((k) => k.score === k.max);
  const m1 = M.person1.has_mangal_dosha, m2 = M.person2.has_mangal_dosha, gap = Math.abs(d.papa.person1.papa_score - d.papa.person2.papa_score);
  return [
    { k: A.total >= 25 ? "good" : A.total >= 18 ? "mid" : "bad", b: hi ? `36 में से ${A.total} गुण` : `${A.total} of 36 gunas`, t: `${A.total >= 25 ? (hi ? "अच्छा मेल।" : "A good match.") : A.total >= 18 ? (hi ? "माना जाता है, बाक़ी जाँच भी देखें।" : "Accepted; look at the other checks too.") : hi ? "18 से कम। बाक़ी जाँच के बिना हाँ न कहें।" : "Under 18. Do not say yes without the other checks."}${full.length ? (hi ? ` पूरे अंक: ${full.join(", ")}।` : ` Full marks: ${full.join(", ")}.`) : ""}` },
    zero.length ? { k: "bad", b: hi ? `शून्य अंक: ${zero.join(", ")}` : `Zero marks: ${zero.join(", ")}`, t: hi ? "इन्हीं पर बात करें: दोष लगता है या कटता है, दोनों कुंडलियों से देखें।" : "Talk about these: see from both charts whether the dosha holds or is cancelled." } : { k: "good", b: hi ? "किसी कूट में शून्य नहीं" : "No koota with zero", t: hi ? "आठों कूटों में कुछ न कुछ मिला है।" : "Each of the eight gives something." },
    M.mutual_cancellation ? { k: "good", b: hi ? "मंगल दोष आपस में कटता है" : "Mangal dosha cancels", t: hi ? "दोनों की कुंडली में है।" : "Both charts have it." } : m1 !== m2 ? { k: "bad", b: hi ? "मंगल दोष सिर्फ़ एक में" : "Mangal dosha in one only", t: hi ? `${m1 ? "वर" : "वधू"} की कुंडली में है, दूसरी में नहीं।` : `In the ${m1 ? "groom's" : "bride's"} chart, not in the other.` } : { k: "good", b: hi ? "मंगल दोष की चिंता नहीं" : "No worry of Mangal dosha", t: hi ? "दोनों में नहीं है, या अपनी जगह कट गया है।" : "Neither has it, or it is lifted where it stands." },
    { k: R.rajju_dosha || R.vedha_dosha ? "bad" : gap > 2 ? "mid" : "good", b: hi ? "रज्जु, वेध, पाप साम्य" : "Rajju, vedha, papa samya", t: `${R.rajju_dosha ? (hi ? "रज्जु एक ही है" : "The rajju is the same") : hi ? "रज्जु अलग" : "The rajju differs"}, ${R.vedha_dosha ? (hi ? "नक्षत्रों में वेध है" : "the stars have vedha") : hi ? "वेध नहीं" : "no vedha"}, ${hi ? `पाप अंक का अंतर ${gap}।` : `papa points differ by ${gap}.`}` },
  ];
}

/** `mine`: the open chart has a Mangal dosha; `girl`: it is the bride's. */
export function manyLines(list: Match[], mine: boolean, girl: boolean, hi: boolean): Line[] {
  const byGunas = [...list].sort((a, b) => b.r.ashtakoot.total - a.r.ashtakoot.total), of = (l: Match[]) => l.map((m) => `${m.c.name} (${m.r.ashtakoot.total})`).join(", "), names = (l: Match[]) => l.map((m) => m.c.name).join(", ");
  const clean = byGunas.filter((m) => !m.faults.length), low = byGunas.filter((m) => m.r.ashtakoot.total < 18), least = Math.min(...list.map((m) => m.faults.length)), mars = byGunas.filter((m) => m.r.mangal.has_mangal_dosha), without = byGunas.filter((m) => !m.r.mangal.has_mangal_dosha), who = girl ? (hi ? "वधू" : "The bride") : hi ? "वर" : "The groom";
  return [
    { k: byGunas[0].r.ashtakoot.total >= 25 ? "good" : byGunas[0].r.ashtakoot.total >= 18 ? "mid" : "bad", b: hi ? "सबसे ज़्यादा गुण" : "Most gunas", t: `${of(byGunas.slice(0, 3))}${end(hi)}` },
    clean.length ? { k: "good", b: hi ? `दोष नहीं मिला: ${clean.length}` : `No dosha found: ${clean.length}`, t: hi ? `${names(clean)}। नाड़ी, भकूट, गण, मंगल, रज्जु और वेध देखे गए।` : `${names(clean)}. Nadi, Bhakoot, Gana, Mangal, Rajju and Vedha were checked.` }
      : { k: "mid", b: hi ? "हर रिश्ते में कोई दोष है" : "Each has some dosha", t: hi ? `सबसे कम: ${byGunas.filter((m) => m.faults.length === least).slice(0, 3).map((m) => `${m.c.name} (${m.faults.join(", ")})`).join("; ")}।` : `Fewest: ${byGunas.filter((m) => m.faults.length === least).slice(0, 3).map((m) => `${m.c.name} (${m.faults.join(", ")})`).join("; ")}.` },
    ...(mine ? [{ k: (without.length ? (mars.length ? "mid" : "bad") : "good") as Tone, b: hi ? `${who} को मंगल दोष है` : `${who} has a Mangal dosha`, t: !mars.length ? (hi ? "इनमें से किसी में नहीं है।" : "None of these has it.") : !without.length ? (hi ? "इन सब में भी है, इसलिए आपस में कटता है।" : "All of these have it too, and it cancels.") : mars.length <= without.length ? (hi ? `इनमें भी है, वहाँ आपस में कटता है: ${names(mars)}।` : `So have these, and there it cancels: ${names(mars)}.`) : hi ? `${mars.length} में भी है, वहाँ आपस में कटता है। इनमें नहीं है: ${names(without)}।` : `${mars.length} have it too, and there it cancels. These do not: ${names(without)}.` }]
      : mars.length ? [{ k: "bad" as Tone, b: hi ? `मंगल दोष सिर्फ़ सामने वाले में: ${mars.length}` : `Mangal dosha on the other side only: ${mars.length}`, t: `${names(mars)}${end(hi)}` }] : []),
    ...(low.length ? [{ k: "bad" as Tone, b: hi ? `18 से कम गुण: ${low.length}` : `Under 18 gunas: ${low.length}`, t: `${of(low)}${end(hi)}` }] : []),
  ];
}

/** `who`: whose best stars are named, the open chart's side. */
export function starLines(d: StarMatchData, koots: Array<[string, string, string]>, who: "boy" | "girl", hi: boolean): Line[] {
  const A = d.ashtakoot, names = (f: (k: { score: number; max: number }) => boolean) => koots.filter(([k]) => f(A[k])).map(([, h, e]) => (hi ? h : e)), zero = names((k) => k.score === 0), full = names((k) => k.score === k.max);
  // a star counts by its best pada, and only where neither Nadi nor Bhakoot dosha stands
  const best = NAKSHATRA.map((n, s) => ({ n, v: Math.max(...d.with_all[who].slice(s * 4, s * 4 + 4).filter((x) => !x.nadi && !x.bhakoot).map((x) => x.total), 0) })).filter((x) => x.v >= 25).sort((a, b) => b.v - a.v).slice(0, 6);
  return [
    { k: A.total >= 25 ? "good" : A.total >= 18 ? "mid" : "bad", b: hi ? `36 में से ${A.total} गुण` : `${A.total} of 36 gunas`, t: `${A.total >= 25 ? (hi ? "अच्छा मेल।" : "A good match.") : A.total >= 18 ? (hi ? "माना जाता है।" : "Accepted.") : hi ? "18 से कम।" : "Under 18."}${full.length ? (hi ? ` पूरे अंक: ${full.join(", ")}।` : ` Full marks: ${full.join(", ")}.`) : ""}` },
    zero.length ? { k: "bad", b: hi ? `शून्य अंक: ${zero.join(", ")}` : `Zero marks: ${zero.join(", ")}`, t: hi ? "दोष कटता है या नहीं, यह पूरी कुंडली से ही तय होता है।" : "Whether the dosha is cancelled can be settled only from the whole charts." } : { k: "good", b: hi ? "किसी कूट में शून्य नहीं" : "No koota with zero", t: hi ? "आठों कूटों में कुछ न कुछ मिला है।" : "Each of the eight gives something." },
    { k: d.rajju.dosha || d.vedha ? "bad" : "good", b: hi ? "रज्जु और वेध" : "Rajju and vedha", t: `${d.rajju.dosha ? (hi ? "रज्जु एक ही है" : "The rajju is the same") : hi ? "रज्जु अलग" : "The rajju differs"}, ${d.vedha ? (hi ? "नक्षत्रों में वेध है।" : "the stars have vedha.") : hi ? "वेध नहीं।" : "no vedha."}` },
    ...(best.length ? [{ k: "" as Tone, b: hi ? `${who === "boy" ? "इस वर" : "इस वधू"} के लिए सबसे अच्छे नक्षत्र` : `Best stars for this ${who === "boy" ? "groom" : "bride"}`, t: `${best.map((x) => `${say(x.n, hi)} (${x.v})`).join(", ")}${end(hi)}` }] : []),
  ];
}

/* ── the moving sky ── */
/** `p`: the time the page shows at its head. */
export function skyfindLines(d: SkyFindData, planet: Graha, p: SkyPart, c: ChartData, back: boolean, hi: boolean): Line[] {
  const v = d.visits.find((x) => x.includes(p)) ?? d.visits[0], next = d.visits[d.visits.indexOf(v) + 1], days = v.map((x) => fmtDate(x.at, hi)), [m, a] = p.dasha;
  return [
    { k: "", b: hi ? `लग्न से भाव ${p.from_lagna}, चंद्र से ${p.from_moon}` : `House ${p.from_lagna} from the lagna, ${p.from_moon} from the Moon`, t: hi ? `${gn(planet, hi)} उस समय ${matter(p.from_lagna, hi)} के भाव में ${back ? "था" : "होगा"}।` : `${planet} ${back ? "was" : "is"} then in the house of ${matter(p.from_lagna, hi)}.` },
    ...(v.length > 1 ? [{ k: "mid" as Tone, b: hi ? `इसी फेरे में ${v.length} बार` : `${v.length} times in this round`, t: hi ? `वक्री चाल से: ${and(days, hi)}।` : `By retrograde motion: ${and(days, hi)}.` }] : []),
    ...(m && a ? [{ k: "" as Tone, b: hi ? `${back ? "तब" : "उस समय"} ${gn(m, hi)} महादशा, ${gn(a, hi)} अंतर्दशा` : `${m} mahadasha, ${a} antardasha then`, t: `${cap(m === a ? `${gn(m, hi)} ${seat(c, m, hi)}` : `${gn(m, hi)} ${seat(c, m, hi)}; ${gn(a, hi)} ${seat(c, a, hi)}`)}${end(hi)}` }] : []),
    ...(next ? [{ k: "" as Tone, b: back ? (hi ? "उससे पहले" : "Before that") : hi ? "उसके बाद" : "After that", t: hi ? `${fmtDate(next[0].at, hi)} को, यानी ${gap(p.at, next[0].at, hi)} ${back ? "पहले" : "बाद"}।` : `On ${fmtDate(next[0].at, hi)}, ${gap(p.at, next[0].at, hi)} ${back ? "earlier" : "later"}.` }] : []),
  ];
}

const HEAVY: Graha[] = ["Saturn", "Jupiter", "Rahu", "Ketu", "Mars"];
export function skymonthLines(d: SkyMonthData, hi: boolean): Line[] {
  const day = (x: string) => String(+x.slice(8, 10)), days = (l: typeof d.days) => and(l.map((x) => day(x.date)), hi), on = (e: SkyMonthData["events"][number]) => `${day(e.at)}: ${skyWord(e, hi)}`;
  const fine = d.days.filter((x) => x.chandra === "good" && TARA_WORD[x.tara].good), eighth = d.days.filter((x) => x.from_moon === 8), big = d.events.filter((e) => (HEAVY.includes(e.planet) && ["sign", "retro", "direct"].includes(e.kind)) || e.kind === "eclipse"), touch = d.events.filter((e) => e.kind === "birth" && HEAVY.includes(e.planet));
  return [
    { k: "good", b: hi ? "चंद्र और तारा, दोनों अच्छे" : "Moon and tara both good", t: fine.length ? `${hi ? "तारीख़" : "On the"} ${days(fine)}${end(hi)}` : hi ? "इस महीने कोई दिन नहीं।" : "No day this month." },
    ...(eighth.length ? [{ k: "bad" as Tone, b: hi ? "चंद्र आठवें में" : "Moon in the eighth", t: hi ? `तारीख़ ${days(eighth)}। नया काम टालते हैं।` : `On the ${days(eighth)}. New work is put off.` }] : []),
    { k: "", b: hi ? "बड़े बदलाव" : "Big changes", t: big.length ? `${big.map(on).join("; ")}${end(hi)}` : hi ? "धीमे ग्रहों में कोई राशि या चाल नहीं बदलता।" : "No slow graha changes its sign or its motion." },
    ...(touch.length ? [{ k: "mid" as Tone, b: hi ? "जन्म के ग्रहों पर धीमे ग्रह" : "Slow grahas on birth points", t: `${touch.map(on).join("; ")}${end(hi)}` }] : []),
  ];
}

export function eclipseLines(d: EclipseData, c: ChartData, city: string, now: string, hi: boolean): Line[] {
  const ahead = d.eclipses.filter((e) => e.at >= now), here = ahead.find((e) => e.visible), hit = (ahead.length ? ahead : d.eclipses).filter((e) => e.near.length), count = (k: "good" | "mid" | "bad") => d.eclipses.filter((e) => e.result === k).length;
  const on = (e: EclipseData["eclipses"][number]) => `${fmtDate(e.at, hi)} (${and(e.near.map((n) => (n.on === "Lagna" ? (hi ? "लग्न" : "lagna") : gn(n.on, hi))), hi)})`;
  return [
    here ? { k: "", b: hi ? `${city} में अगला ग्रहण` : `Next one seen in ${city}`, t: hi ? `${fmtDate(here.at, hi)}, ${eclipseName(here.of, here.type, hi)}, ${here.seen!.from.slice(11)} से ${here.seen!.to.slice(11)}।` : `${fmtDate(here.at, hi)}, ${eclipseName(here.of, here.type, hi).toLowerCase()}, ${here.seen!.from.slice(11)} to ${here.seen!.to.slice(11)}.` }
      : { k: "", b: hi ? `${city} में दिखने वाला` : `Seen in ${city}`, t: hi ? "इन सालों में आगे कोई नहीं।" : "None ahead in these years." },
    hit.length ? { k: "mid", b: hi ? "जन्म के ग्रह या लग्न को छूते हैं" : "Touching a birth graha or the lagna", t: `${hit.slice(0, 5).map(on).join("; ")}${hit.length > 5 ? (hi ? ` और ${hit.length - 5} बार` : ` and ${hit.length - 5} more`) : ""}${end(hi)}` } : { k: "good", b: hi ? "जन्म के किसी बिंदु पर नहीं" : "On no birth point", t: hi ? "आगे का कोई ग्रहण जन्म के ग्रह या लग्न के 5° के भीतर नहीं।" : "No eclipse ahead falls within 5° of a birth graha or the lagna." },
    { k: "", b: hi ? `${sn(d.moon_sign, hi)} राशि के लिए` : `For the birth sign ${sn(d.moon_sign, hi)}`, t: hi ? `इन ${d.eclipses.length} में से ${count("good")} शुभ, ${count("mid")} मध्यम, ${count("bad")} में सावधानी।` : `Of these ${d.eclipses.length}: ${count("good")} good, ${count("mid")} middling, ${count("bad")} with care.` },
  ];
}

export function praveshLines(d: PraveshData, hi: boolean): Line[] {
  const L = d.lagna.sign_index, far = houseFrom(d.natal_lagna, L), l = SIGN_LORD[L], h = d.planets[l].house, moon = d.planets.Moon.house;
  return [
    { k: TRIK.includes(far) ? "mid" : "", b: hi ? `लग्न ${sn(L, hi)}` : `Lagna ${sn(L, hi)}`, t: hi ? `जन्म लग्न से भाव ${far}: साल का ज़ोर ${matter(far, hi)} पर।` : `House ${far} from the birth lagna: the year leans on ${matter(far, hi)}.` },
    { k: TRIK.includes(h) ? "bad" : [1, 4, 5, 7, 9, 10, 11].includes(h) ? "good" : "mid", b: hi ? `लग्नेश ${gn(l, hi)} भाव ${h} में` : `Lagna lord ${l} in house ${h}`, t: `${cap(matter(h, hi))}${end(hi)}` },
    { k: [6, 8, 12].includes(moon) ? "mid" : "", b: hi ? `चंद्र भाव ${moon} में` : `Moon in house ${moon}`, t: hi ? `इस साल मन ${matter(moon, hi)} में लगा रहेगा।` : `The mind stays with ${matter(moon, hi)} this year.` },
    ...(d.lords ? [{ k: "" as Tone, b: hi ? "साल के मुख्य ग्रह" : "Main grahas of the year", t: d.lords.day === d.lords.hora ? (hi ? `वार और होरा, दोनों का स्वामी ${gn(d.lords.day, hi)}, भाव ${d.planets[d.lords.day].house} में।` : `${d.lords.day} rules both the weekday and the hora, in house ${d.planets[d.lords.day].house}.`) : hi ? `वार का स्वामी ${gn(d.lords.day, hi)} (भाव ${d.planets[d.lords.day].house}) और होरा का स्वामी ${gn(d.lords.hora, hi)} (भाव ${d.planets[d.lords.hora].house})।` : `${d.lords.day}, lord of the weekday (house ${d.planets[d.lords.day].house}), and ${d.lords.hora}, lord of the hora (house ${d.planets[d.lords.hora].house}).` }] : []),
  ];
}

/** One chart of Medini: how its houses stand, the king of the year, and the dasha that runs in it now. */
export function mediniLines(c: ChartData, year: MediniData | null, periods: DashaBit[] | null, now: string, hi: boolean): Line[] {
  const m = periods?.[running(periods, now)], a = m?.antardashas?.[running(m.antardashas, now)], g = m?.lord, sub = a?.lord, office = (id: "king" | "minister") => year!.officers.find((o) => o.id === id)!.lord;
  const place = (x: Graha) => `${gn(x, hi)} ${hi ? `भाव ${c.planets[x].house} में` : `in house ${c.planets[x].house}`} (${say(NATION[c.planets[x].house - 1], hi)})`;
  return [
    ...chartLines(c, hi),
    ...(year ? [{ k: (officerTone(office("king")) === "good" ? "good" : "mid") as Tone, b: hi ? `साल का राजा ${gn(office("king"), hi)}, मंत्री ${gn(office("minister"), hi)}` : `King of the year ${gn(office("king"), hi)}, minister ${gn(office("minister"), hi)}`,
      t: hi ? "सौम्य ग्रह साल को नरम रखते हैं, क्रूर ग्रह अनुशासन और खींचतान बढ़ाते हैं।" : "Gentle grahas keep a year mild, strict ones bring discipline and strain." }] : []),
    ...(g && sub ? [{ k: "" as Tone, b: hi ? `अभी ${gn(g, hi)}, ${gn(sub, hi)}` : `Now ${gn(g, hi)}, ${gn(sub, hi)}`, t: `${cap(upto(a!.end_time, hi))}: ${place(g)}${sub === g ? "" : `, ${place(sub)}`}${end(hi)}` }] : []),
  ];
}

/** `show` writes the time of a window, on the clock of the chosen city. */
export function panchangLines(d: DayData, c: ChartData, name: string, good: Array<Named & Two>, bad: Array<Named & Two>, show: (s: Named) => string, hi: boolean): Line[] {
  const moon = c.planets.Moon, star = Math.floor((moon.sign_index * 30 + moon.degrees) / (360 / 27)), t = TARA_WORD[Object.keys(TARA_WORD)[(d.nakshatra[0].index - star + 27) % 9]], n = houseFrom(moon.sign_index, d.moon_sign[0].index), first = d.tithi[0].index;
  const cb: Tone = [4, 8, 12].includes(n) ? "bad" : [1, 3, 6, 7, 10, 11].includes(n) ? "good" : "mid", tb: Tone = t.good === null ? "mid" : t.good ? "good" : "bad", w: Record<string, Two> = { good: { hi: "अच्छा", en: "good" }, bad: { hi: "टालें", en: "avoid" }, mid: { hi: "मध्यम", en: "middling" } };
  const list = (l: Array<Named & Two>) => l.map((x) => `${say(x, hi)} ${show(x)}`).join("; ") + end(hi), keep = (l: Array<Named & Two>, ids: string[]) => ids.flatMap((id) => l.filter((x) => x.id === id)), avoid = keep(bad, ["rahu", "bhadra", "varjyam"]).slice(0, 3), use = [...good.filter((x) => d.yogas.some((y) => y.id === x.id && y.start === x.start)), ...keep(good, ["abhijit", "amrit"])].slice(0, 3);
  return [
    { k: "", b: `${first < 15 ? (hi ? "शुक्ल" : "Shukla") : hi ? "कृष्ण" : "Krishna"} ${say(tithi(first), hi)}, ${say(NAKSHATRA[d.nakshatra[0].index], hi)}`, t: hi ? "सूर्योदय के समय की तिथि और नक्षत्र।" : "The tithi and nakshatra at sunrise." },
    { k: cb === "bad" || tb === "bad" ? "bad" : cb === "good" && tb === "good" ? "good" : "mid", b: hi ? `${name} के लिए` : `For ${name}`, t: hi ? `सूर्योदय पर तारा ${t.hi} (${w[tb].hi}), चंद्र जन्म राशि से भाव ${n} में (${w[cb].hi})।` : `At sunrise the tara is ${t.en} (${w[tb].en}) and the Moon is in house ${n} from the birth sign (${w[cb].en}).` },
    ...(use.length ? [{ k: "good" as Tone, b: hi ? "अच्छा समय" : "Good times", t: list(use) }] : []), ...(avoid.length ? [{ k: "bad" as Tone, b: hi ? "इन्हें टालें" : "Avoid", t: list(avoid) }] : []),
  ];
}
