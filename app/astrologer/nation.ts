/** Medini: what the twelve houses, the grahas and the officers of the year stand for when a chart is read for a country, and
 *  how each house stands. Pure functions, shared by the page and its glance lines. */
import { SIGNS, type ChartData, type Graha, type MediniMoment, type OfficerId, type Two } from "./data";
import { gn, graha, houseFrom, inHouse, KENDRA, kindly, lookingAt, looksFrom, lordOf, seat, TRIK, TRIKONA, type Line, type Tone } from "./read";
import { eclipseName, MASA } from "./words";

export const NATION: Two[] = [
  { hi: "जनता और देश की दशा", en: "The people, the state of the country" }, { hi: "ख़ज़ाना, बैंक, कर", en: "Treasury, banks, taxes" }, { hi: "पड़ोसी देश, संचार, रेल-सड़क", en: "Neighbours, media, transport" },
  { hi: "ज़मीन, फ़सल, मौसम, विपक्ष", en: "Land, crops, weather, the opposition" }, { hi: "शिक्षा, बच्चे, शेयर बाज़ार, कला", en: "Education, children, markets, arts" }, { hi: "सेना, जन स्वास्थ्य, क़र्ज़, कर्मचारी", en: "Army, public health, debts, workers" },
  { hi: "विदेश संबंध, समझौते", en: "Foreign relations, treaties" }, { hi: "अचानक घटनाएँ, नुक़सान", en: "Sudden events, losses" }, { hi: "न्याय, धर्म, उच्च शिक्षा", en: "Courts, religion, higher learning" },
  { hi: "सरकार और उसका मुखिया", en: "The government and its head" }, { hi: "संसद, मित्र देश, आमदनी", en: "Parliament, allies, income" }, { hi: "ख़र्च, विदेशी असर, गुप्त विरोध", en: "Expenses, foreign influence, hidden opposition" },
];
/** What each of the nine officers looks after, in the order of the almanacs. */
export const OFFICE: Record<OfficerId, Two & { of: Two }> = {
  king: { hi: "राजा", en: "King", of: { hi: "पूरा साल", en: "the whole year" } }, minister: { hi: "मंत्री", en: "Minister", of: { hi: "राज-काज, सलाह", en: "administration, counsel" } },
  general: { hi: "सेनापति", en: "General", of: { hi: "सेना, सुरक्षा", en: "army, security" } }, crops: { hi: "सस्येश", en: "Sasyesha", of: { hi: "ख़रीफ़ की फ़सल", en: "monsoon crops" } },
  grain: { hi: "धान्येश", en: "Dhanyesha", of: { hi: "रबी का अनाज", en: "winter grain" } }, prices: { hi: "अर्घेश", en: "Arghesha", of: { hi: "बाज़ार भाव", en: "market prices" } },
  clouds: { hi: "मेघेश", en: "Meghesha", of: { hi: "वर्षा", en: "rain" } }, juices: { hi: "रसेश", en: "Rasesha", of: { hi: "गन्ना, दूध, तेल, फल", en: "sugar, milk, oil, fruit" } },
  dry: { hi: "नीरसेश", en: "Nirasesha", of: { hi: "धातु, कपड़ा, सूखी चीज़ें", en: "metals, cloth, dry goods" } },
};
/** The gentle grahas are held to make a good officer, the hard ones a strict one. */
export const officerTone = (g: Graha): Tone => (["Moon", "Mercury", "Jupiter", "Venus"].includes(g) ? "good" : "bad");
export const STAND: Record<"good" | "mid" | "bad", Two> = { good: { hi: "सहारा", en: "Supported" }, mid: { hi: "मिला-जुला", en: "Mixed" }, bad: { hi: "सावधानी", en: "Needs care" } };

/** The word beside a house: a house of losses that stands well is held in check. */
export const standWord = (s: Stand): Two => (s.k === "good" && [8, 12].includes(s.house) ? { hi: "क़ाबू में", en: "Held in check" } : STAND[s.k]);

/** The Moon beside the Sun gives neither help nor harm: at every new Moon it would otherwise count as a benefic. */
const dim = (c: ChartData, g: Graha) => { if (g !== "Moon") return false; const a = (((lon(c, "Moon") - lon(c, "Sun")) % 360) + 360) % 360; return a < 72 || a > 288; };
const lon = (c: ChartData, g: Graha) => c.planets[g].sign_index * 30 + c.planets[g].degrees;

export interface Stand { house: number; k: "good" | "mid" | "bad"; /** what adds to it and what takes away */ why: string }
/** One house of a country's chart: its lord's dignity and place, those who sit in it, those who look at it. Each adds or takes
 *  one point (exalted or debilitated two); from one point up it is supported, below nought it needs care. */
export function stand(c: ChartData, h: number, hi: boolean): Stand {
  const g = lordOf(c, h), p = c.planets[g], at = p.house, high = p.is_exalted || p.is_own_sign || p.is_mool_trikona;
  const own = (x: Graha) => x === g, soft = (x: Graha) => kindly(c, x), counted = (l: Graha[]) => l.filter((x) => !own(x) && !dim(c, x));
  const sit = counted(inHouse(c, h)), look = counted(lookingAt(c, h)), kind = sit.filter(soft), hard = sit.filter((x) => !soft(x)), eye = look.filter(soft), glare = look.filter((x) => !soft(x)), pushes = [3, 6, 11].includes(h);
  const placed = at === h || KENDRA.includes(at) || TRIKONA.includes(at) || at === 11 ? 1 : TRIK.includes(at) ? -1 : 0;
  const sum = (p.is_exalted ? 2 : high ? 1 : p.is_debilitated ? -2 : 0) - (p.is_combust ? 1 : 0) + placed + (at !== h && looksFrom(g, at).includes(h) ? 1 : 0) + Math.sign(kind.length) - (pushes ? 0 : Math.sign(hard.length)) + Math.sign(eye.length) - Math.sign(glare.length);
  const state = [p.is_exalted ? ["उच्च", "exalted"] : p.is_debilitated ? ["नीच", "debilitated"] : high ? ["अपनी राशि में", "in its own sign"] : null, p.is_combust ? ["अस्त", "combust"] : null].flatMap((x) => (x ? [x[hi ? 0 : 1]] : []));
  const parts = [`${gn(g, hi)} ${seat(c, g, hi)}${state.length ? `, ${state.join(", ")}` : ""}`, ...(sit.length ? [hi ? `यहाँ ${graha(sit, hi)}` : `${graha(sit, hi)} here`] : []), ...(look.length ? [hi ? `दृष्टि ${graha(look, hi)} की` : `seen by ${graha(look, hi)}`] : [])];
  return { house: h, k: sum >= 1 ? "good" : sum < 0 ? "bad" : "mid", why: parts.join(hi ? "। " : "; ") };
}
export const stands = (c: ChartData, hi: boolean): Stand[] => Array.from({ length: 12 }, (_, i) => stand(c, i + 1, hi));

const say = (t: Two, hi: boolean) => (hi ? t.hi : t.en), sn = (s: number, hi: boolean) => say(SIGNS[s], hi);
/** The name of a moment: "मेष संक्रांति", "शनि मीन में", "Ashadha Purnima". */
export function momentName(m: MediniMoment, hi: boolean): string {
  const g = m.planet ? gn(m.planet, hi) : "", o = m.other ? gn(m.other, hi) : "", month = m.month === undefined ? "" : `${m.adhika ? (hi ? "अधिक " : "Adhika ") : ""}${say(MASA[m.month], hi)}`;
  switch (m.kind) {
    case "lunar_year": return hi ? "नव संवत्सर" : "Lunar new year";
    case "solar_year": return hi ? "मेष संक्रांति, सौर वर्ष" : "Aries sankranti, solar year";
    case "ardra": return hi ? "आर्द्रा प्रवेश" : "Sun enters Ardra";
    case "sankranti": return `${sn(m.sign_index!, hi)} ${hi ? "संक्रांति" : "sankranti"}`;
    case "new": return `${month} ${hi ? "अमावस्या" : "Amavasya"}`;
    case "full": return `${month} ${hi ? "पूर्णिमा" : "Purnima"}`;
    case "ingress": return hi ? `${g} ${m.back ? "वक्री होकर वापस " : ""}${sn(m.sign_index!, hi)} में` : `${g} ${m.back ? "goes back into" : "enters"} ${sn(m.sign_index!, hi)}`;
    case "station": return hi ? `${g} ${m.retro ? "वक्री" : "मार्गी"}` : `${g} turns ${m.retro ? "retrograde" : "direct"}`;
    case "meeting": return m.facing ? (hi ? `${g} और ${o} आमने-सामने` : `${g} opposite ${o}`) : hi ? `${g} और ${o} की युति` : `${g} joins ${o}`;
  }
}
/** What the chart of such a moment is read for. */
export const READ_FOR: Record<MediniMoment["kind"], Two> = {
  lunar_year: { hi: "चैत्र शुक्ल 1 की शुरुआत: पूरे संवत का फल", en: "The start of Chaitra Shukla 1: the whole samvat" }, solar_year: { hi: "सूर्य मेष में: पूरे सौर साल का फल", en: "The Sun enters Aries: the whole solar year" },
  ardra: { hi: "सूर्य आर्द्रा नक्षत्र में: वर्षा और खेती", en: "The Sun enters the star Ardra: rain and farming" }, sankranti: { hi: "अगली संक्रांति तक का महीना, बाज़ार भाव", en: "The month up to the next sankranti, and prices" },
  new: { hi: "अगली अमावस्या तक का महीना", en: "The month up to the next new Moon" }, full: { hi: "अमावस्या तक का पक्ष", en: "The fortnight up to the new Moon" },
  ingress: { hi: "जब तक यह ग्रह इस राशि में है", en: "As long as the graha stays in this sign" }, station: { hi: "चाल के अगले बदलाव तक", en: "Until it turns again" }, meeting: { hi: "दोनों के अगले ऐसे मिलन तक", en: "Until the two next meet like this" },
};
export const eclipsed = (m: MediniMoment, hi: boolean) => (m.eclipse ? eclipseName(m.kind === "full" ? "Moon" : "Sun", m.eclipse, hi) : "");
/** The house in which one chart's lagna falls when counted from another's. */
export const lagnaFrom = (base: ChartData, c: ChartData) => houseFrom(base.lagna.sign_index, c.lagna.sign_index);

/** The glance: the lagna, what stands well, what needs care. */
export function chartLines(c: ChartData, hi: boolean): Line[] {
  const all = stands(c, hi), first = all[0], list = (k: "good" | "bad") => all.filter((s) => s.k === k && s.house !== 1), name = (s: Stand) => `${say(NATION[s.house - 1], hi)} (${s.house})`, dot = hi ? "।" : ".";
  const good = list("good").filter((s) => ![8, 12].includes(s.house)), bad = list("bad");
  return [
    { k: first.k, b: hi ? `लग्न ${sn(c.lagna.sign_index, hi)}: जनता ${say(STAND[first.k], hi)}` : `Lagna ${sn(c.lagna.sign_index, hi)}: the people, ${say(STAND[first.k], hi).toLowerCase()}`, t: `${first.why}${dot}` },
    ...(good.length ? [{ k: "good" as const, b: hi ? "जहाँ सहारा है" : "What stands well", t: `${good.map(name).join("; ")}${dot}` }] : []),
    ...(bad.length ? [{ k: "bad" as const, b: hi ? "जहाँ सावधानी चाहिए" : "What needs care", t: `${bad.map(name).join("; ")}${dot}` }] : []),
  ];
}
