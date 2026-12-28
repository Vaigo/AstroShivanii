/** The fort (Kota chakra) and the Tripataki: the words for what the server counts. Pure, shared by the pages and their glance lines. */
import { fmtDate, GRAHAS, type FortPlace, type FortRing, type Graha, type SbcData, type Two, type VarshData } from "./data";
import { gn, graha, sn, type Line, type Tone } from "./read";

export const HARD: Graha[] = ["Sun", "Mars", "Saturn", "Rahu", "Ketu"];
export const isHard = (g: Graha) => HARD.includes(g);

export const FORT_RING: Record<FortRing, Two & { short: Two }> = {
  bahya: { hi: "बाहर (बाह्य)", en: "Outer field", short: { hi: "बाहर", en: "Field" } }, prakara: { hi: "दीवार (प्राकार)", en: "Wall", short: { hi: "दीवार", en: "Wall" } },
  durgantara: { hi: "भीतर (दुर्गांतर)", en: "Inner court", short: { hi: "भीतर", en: "Court" } }, stambha: { hi: "स्तंभ", en: "Pillar", short: { hi: "स्तंभ", en: "Pillar" } },
};
export const FORT_WAY = { in: { hi: "भीतर की ओर", en: "Inwards" }, out: { hi: "बाहर की ओर", en: "Outwards" }, on: { hi: "स्तंभ पर", en: "On the pillar" } };
export const within = (p: FortPlace) => p.ring === "stambha" || p.ring === "durgantara";

/** What one graha means for the fort: a malefic inside presses, a benefic inside holds; the way it goes says where that leads. */
export function fortSays(g: Graha, p: FortPlace): Two & { k: Tone } {
  const at = within(p);
  if (isHard(g)) return at ? (p.way === "out" ? { k: "mid", hi: "दबाव निकल रहा है", en: "Pressure leaving" } : { k: "bad", hi: "भीतर दबाव", en: "Pressure inside" })
    : p.way === "in" ? { k: "mid", hi: "दबाव पास आ रहा है", en: "Pressure coming near" } : { k: "good", hi: "दूर जा रहा है", en: "Going away" };
  return at ? (p.way === "out" ? { k: "mid", hi: "सहारा निकल रहा है", en: "Support leaving" } : { k: "good", hi: "भीतर सहारा", en: "Support inside" })
    : p.way === "in" ? { k: "good", hi: "सहारा पास आ रहा है", en: "Support coming near" } : { k: "", hi: "सहारा दूर है", en: "Support is far" };
}

/** The whole fort: malefics going in while benefics come out is the breaking of the fort, the other way round its holding. */
export function fortTide(d: SbcData): { k: Tone; hardIn: Graha[]; hardOut: Graha[]; softIn: Graha[]; softOut: Graha[] } {
  const go = (hard: boolean, way: "in" | "out") => GRAHAS.filter((g) => isHard(g) === hard && d.fort.planets[g].way === way);
  const hardIn = go(true, "in"), hardOut = go(true, "out"), softIn = go(false, "in"), softOut = go(false, "out"), press = hardIn.length - hardOut.length, hold = softIn.length - softOut.length;
  return { k: press > 0 && hold < 0 ? "bad" : press < 0 && hold > 0 ? "good" : "mid", hardIn, hardOut, softIn, softOut };
}

const list = (l: Graha[], hi: boolean) => (l.length ? graha(l, hi) : hi ? "कोई नहीं" : "none");
export function fortLines(d: SbcData, hi: boolean): Line[] {
  const f = d.fort, t = fortTide(d), lord = f.planets[f.lord], guard = f.planets[f.guard], bad = GRAHAS.filter((g) => isHard(g) && within(f.planets[g])), good = GRAHAS.filter((g) => !isHard(g) && within(f.planets[g]));
  const ring = (p: FortPlace) => (hi ? FORT_RING[p.ring].hi : FORT_RING[p.ring].en.toLowerCase());
  return [
    t.k === "bad" ? { k: "bad", b: hi ? "किले पर दबाव बढ़ रहा है" : "Pressure on the fort is rising", t: hi ? "ज़्यादातर पाप ग्रह भीतर की ओर हैं और शुभ ग्रह बाहर की ओर। विवाद या मुक़दमे में इन दिनों जल्दी न करें।" : "Most malefics go inwards and most benefics outwards. Do not hurry a dispute or a court matter in these days." }
      : t.k === "good" ? { k: "good", b: hi ? "किला सँभल रहा है" : "The fort is holding", t: hi ? "ज़्यादातर शुभ ग्रह भीतर की ओर हैं और पाप ग्रह बाहर की ओर। अटका विवाद सुलझाने का सहारा मिलता है।" : "Most benefics go inwards and most malefics outwards. It helps to settle a dispute that is stuck." }
      : { k: "mid", b: hi ? "मिली-जुली चाल" : "A mixed movement", t: hi ? `भीतर की ओर पाप ग्रह: ${list(t.hardIn, hi)}; शुभ ग्रह: ${list(t.softIn, hi)}।` : `Going inwards, malefics: ${list(t.hardIn, hi)}; benefics: ${list(t.softIn, hi)}.` },
    { k: within(lord) ? "good" : lord.ring === "prakara" ? "mid" : "bad", b: hi ? `कोट स्वामी ${gn(f.lord, hi)}: ${ring(lord)}` : `Fort lord ${f.lord}: ${ring(lord)}`, t: within(lord) ? (hi ? "स्वामी भीतर हो तो किला अपने हाथ में रहता है।" : "With its lord inside, the fort stays in one's own hands.") : lord.ring === "prakara" ? (hi ? "स्वामी दीवार पर है, पकड़ आधी है।" : "The lord is on the wall: half a hold.") : hi ? "स्वामी किले से बाहर है, पकड़ ढीली रहती है।" : "The lord is outside the fort: the hold is loose." },
    { k: guard.ring === "bahya" ? "good" : guard.ring === "prakara" ? "mid" : "bad", b: hi ? `कोट पाल ${gn(f.guard, hi)}: ${ring(guard)}` : `Fort guard ${f.guard}: ${ring(guard)}`, t: guard.ring === "bahya" ? (hi ? "पाल बाहर रहकर रखवाली करता है, यही उसकी सही जगह है।" : "The guard keeps watch from outside, which is its right place.") : guard.ring === "prakara" ? (hi ? "पाल दीवार पर है, रखवाली चल रही है।" : "The guard is on the wall and still keeps watch.") : hi ? "पाल भीतर आ गया है, बाहर रखवाली कम है।" : "The guard has come inside, and the outside is less watched." },
    { k: bad.length > good.length ? "bad" : good.length > bad.length ? "good" : "mid", b: hi ? `भीतर: पाप ${bad.length}, शुभ ${good.length}` : `Inside: ${bad.length} malefic, ${good.length} benefic`, t: hi ? `पाप ग्रह: ${list(bad, hi)}; शुभ ग्रह: ${list(good, hi)}।` : `Malefics: ${list(bad, hi)}; benefics: ${list(good, hi)}.` },
  ];
}

/* ── Tripataki ── */
export type Flagged = "Moon" | "Lagna";
export function vedhaSays(by: Graha[]): Two & { k: Tone } {
  const bad = by.some(isHard), good = by.some((g) => !isHard(g));
  return bad && good ? { k: "mid", hi: "मिला-जुला वेध", en: "Mixed" } : bad ? { k: "bad", hi: "पाप वेध", en: "By malefics" } : good ? { k: "good", hi: "शुभ वेध", en: "By benefics" } : { k: "", hi: "वेध नहीं", en: "Not struck" };
}
/** When a graha's strike shows: its own part of the year's Mudda dasha. */
export const muddaOf = (d: VarshData, g: Graha) => d.mudda.filter((p) => p.planet === g);
export function tripatakiLine(d: VarshData, today: string, hi: boolean): Line {
  const by = d.tripataki.strikes.Moon, w = vedhaSays(by), s = sn(d.tripataki.signs.Moon, hi);
  const day = today.slice(0, 10), next = by.filter(isHard).flatMap((g) => muddaOf(d, g).map((p) => ({ g, p }))).filter((x) => x.p.end_date > day).sort((a, b) => a.p.start_date.localeCompare(b.p.start_date))[0];
  return { k: w.k, b: hi ? `त्रिपताकी: चंद्र पर ${w.hi}` : `Tripataki: the Moon ${by.length ? `struck, ${w.en.toLowerCase()}` : "not struck"}`,
    t: !by.length ? (hi ? `चंद्र चलकर ${s} में आया है, वहाँ किसी का वेध नहीं।` : `The Moon has walked to ${s}, where no graha strikes it.`)
      : (hi ? `चंद्र चलकर ${s} में आया है। वेध: ${graha(by, hi)}।` : `The Moon has walked to ${s}. Struck by ${graha(by, hi)}.`) + (next ? (hi ? ` ${gn(next.g, hi)} की मुद्दा दशा ${fmtDate(next.p.start_date, hi)} से ${fmtDate(next.p.end_date, hi)} तक।` : ` Mudda dasha of ${next.g}: ${fmtDate(next.p.start_date, hi)} to ${fmtDate(next.p.end_date, hi)}.`) : "") };
}
