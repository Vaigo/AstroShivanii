/** The badhak house and its lord, by the rule of the Prashna Marga: the 11th house for a movable lagna, the 9th for a fixed one,
 *  the 7th for a dual one. Pure functions; every page that names the badhak reads it here. Only delay and hindrance are told
 *  from it, never illness or the length of life. */
import { fmtDate, mod12, SIGN_LORD, type ChartData, type Graha, type KpData, type Two } from "./data";
import { dashaAt, graha, gn, inHouse, KENDRA, lordName, lordOf, looksFrom, rules, timesOf, TRIKONA, type Line } from "./read";

const HOUSE = [11, 9, 7];
const KIND: Two[] = [{ hi: "चर", en: "movable" }, { hi: "स्थिर", en: "fixed" }, { hi: "द्विस्वभाव", en: "dual" }];
export interface Badhak { house: number; sign: number; lord: Graha; /** of the sign it is counted from */ kind: Two }
/** Counted from the lagna's sign, the Moon's, or any other. */
export function badhakOf(base: number): Badhak {
  const house = HOUSE[base % 3], sign = mod12(base + house - 1);
  return { house, sign, lord: SIGN_LORD[sign], kind: KIND[base % 3] };
}
/** Lord of a kendra and a trikona at once: it then gives results too, after the hindrance (Taurus, Leo and Aquarius lagnas). */
const helps = (c: ChartData, g: Graha) => { const r = rules(c, g); return r.some((h) => h !== 1 && KENDRA.includes(h)) && r.some((h) => TRIKONA.includes(h)); };
const alsoHelps = (hi: boolean) => (hi ? " यही इस लग्न का योगकारक भी है, इसलिए रुकावट के बाद फल भी देता है।" : " It is this lagna's yogakaraka too, so after the hindrance it also gives results.");

/** The badhak house, where its lord sits, and when it speaks. */
export function badhakLine(c: ChartData, at: string, hi: boolean): Line {
  const { house, lord: g } = badhakOf(c.lagna.sign_index), seat = c.planets[g].house, on = inHouse(c, house).filter((x) => x !== g), both = helps(c, g);
  const { maha, antar } = dashaAt(c, at), now = maha?.lord === g ? maha : antar?.lord === g ? antar : null, next = timesOf([g], c.dasha.maha).filter((t) => t.from > at).sort((a, b) => (a.from < b.from ? -1 : 1))[0];
  const place = hi ? `वह भाव ${seat} में है${on.length ? `, और भाव ${house} में ${graha(on, hi)}` : ""}।` : `It sits in house ${seat}${on.length ? `, with ${graha(on, hi)} in house ${house}` : ""}.`;
  const when = now ? (hi ? ` अभी इसकी ${now === maha ? "महादशा" : "अंतर्दशा"} चल रही है, ${fmtDate(now.end_time, hi)} तक: देरी और अड़चन का ध्यान रखें।` : ` Its ${now === maha ? "mahadasha" : "antardasha"} is running until ${fmtDate(now.end_time, hi)}: watch for delay and hindrance.`)
    : next ? (hi ? ` इसकी अगली ${next.full ? "महादशा" : "अंतर्दशा"} ${fmtDate(next.from, hi)} से।` : ` Its next ${next.full ? "mahadasha" : "antardasha"} begins on ${fmtDate(next.from, hi)}.`) : "";
  return { k: now && !both ? "bad" : "mid", b: hi ? `बाधक भाव ${house}, बाधकेश ${gn(g, hi)}` : `Badhak house ${house}, its lord ${g}`, t: place + when + (both ? alsoHelps(hi) : "") };
}

/** For the card of a graha or a house: said only of the badhakesh and of the badhak house themselves. */
export function badhakNote(c: ChartData, of: Graha | number, hi: boolean): Line[] {
  const b = badhakOf(c.lagna.sign_index);
  if (of === b.house) return [{ k: "mid", b: hi ? "बाधक भाव" : "Badhak house", t: hi ? `${b.kind.hi} लग्न में भाव ${b.house} से काम की रुकावट और देरी देखी जाती है।` : `For a ${b.kind.en} lagna, hindrance and delay are read from house ${b.house}.` }];
  if (of === b.lord) return [{ k: "mid", b: hi ? "बाधकेश" : "Badhakesh", t: (hi ? `बाधक भाव ${b.house} का स्वामी। अपनी दशा में देरी और अड़चन दिखा सकता है।` : `Lord of the badhak house ${b.house}. It can show delay and hindrance in its dasha.`) + (helps(c, b.lord) ? alsoHelps(hi) : "") }];
  return [];
}

/** How the badhak touches the house a question is asked of. Nothing when the two have no tie. */
export function badhakOn(c: ChartData, h: number, hi: boolean): Line | null {
  const b = badhakOf(c.lagna.sign_index), g = b.lord, L = lordOf(c, h), at = c.planets[g].house, name = gn(g, hi), tail = helps(c, g) ? alsoHelps(hi) : "";
  const late = hi ? "काम बनने में देर या अड़चन आ सकती है।" : "The matter can meet delay or hindrance.";
  const line = (hindi: string, en: string, t = late): Line => ({ k: "mid", b: hi ? hindi : en, t: t + tail });
  if (h === b.house) return line(`भाव ${h} ही बाधक भाव है`, `House ${h} is itself the badhak house`, hi ? `${b.kind.hi} लग्न में ऐसा होता है। ${late}` : `It is so for a ${b.kind.en} lagna. ${late}`);
  if (L === g) return line(`${lordName(h, hi)} ${name} बाधकेश भी है`, `The ${lordName(h, hi)} ${name} is the badhakesh too`, hi ? "फल रुकावट पार करके मिलता है।" : "The result comes after a hindrance is crossed.");
  if (at === h) return line(`बाधकेश ${name} भाव ${h} में`, `The badhakesh ${name} in house ${h}`);
  if (looksFrom(g, at).includes(h)) return line(`भाव ${h} पर बाधकेश ${name} की दृष्टि`, `The badhakesh ${name} looks at house ${h}`);
  if (c.planets[L].house === at) return line(`${lordName(h, hi)} ${gn(L, hi)} के साथ बाधकेश ${name}`, `The badhakesh ${name} with the ${lordName(h, hi)} ${gn(L, hi)}`);
  return null;
}

/** KP: the badhak house from the sign on the first cusp, and its strongest significators. */
export function badhakKp(d: Pick<KpData, "cusps" | "houses">, hi: boolean): Line {
  const { house } = badhakOf(d.cusps[0].sign_index), by = [...new Set(d.houses[house - 1].flat())].slice(0, 4);
  return { k: "mid", b: hi ? `बाधक भाव ${house}` : `Badhak house ${house}`, t: hi ? `सबसे बली कार्येश ${graha(by, hi)}। ${by.length > 1 ? "इनकी" : "इसकी"} दशा में देरी और अड़चन का ध्यान रखें।` : `Its strongest significator${by.length > 1 ? "s" : ""}: ${graha(by, hi)}. Watch for delay and hindrance in ${by.length > 1 ? "their dashas" : "its dasha"}.` };
}
