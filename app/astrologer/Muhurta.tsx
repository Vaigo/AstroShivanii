"use client";
/** Three steps on one page: the dates that suit the work and the person, the lagnas of the chosen day, and every check of one moment. */
import { useEffect, useRef, useState } from "react";
import type { Place } from "@/components/PlaceSearch";
import { birthOf, fmtDate, GRAHAS, TARA_WORD, type Client, type Graha, type MuhurtaCheck, type MuhurtaDates, type MuhurtaDay, type MuhurtaMoment, type MuhurtaRow, type Two } from "./data";
import { hour, LIMB, longDate, move, range } from "./Panchang";
import { City, nowIn, Strips, useHere } from "./Strips";
import { ChartCard, Csv, Failed, gname, names, PageHead, say, SendText, sname, StyleSwitch, Switch, Table, Tag, useTool, Wait, type Style, type ToolProps } from "./ui";
import { CHO, DAY_YOGA, VARA, WINDOW } from "./words";

const WORK: Record<string, Two> = {
  marriage: { hi: "विवाह", en: "Marriage" }, griha_pravesh: { hi: "गृह प्रवेश", en: "Entering a home" }, property_purchase: { hi: "घर, ज़मीन ख़रीदना", en: "Buying property" }, vehicle_purchase: { hi: "वाहन", en: "Vehicle" },
  business: { hi: "व्यापार शुरू करना", en: "Starting a business" }, travel: { hi: "यात्रा", en: "Journey" }, education: { hi: "पढ़ाई शुरू करना", en: "Beginning studies" }, naamkaran: { hi: "नामकरण", en: "Naming a child" },
};
const CLOSED: Record<string, Two> = { kharmas: { hi: "खरमास", en: "Kharmas" }, holashtak: { hi: "होलाष्टक", en: "Holashtak" }, adhika: { hi: "अधिक मास", en: "Adhika month" }, chaturmas: { hi: "चातुर्मास", en: "Chaturmas" } };
const VERDICT = { best: { hi: "उत्तम", en: "Best", k: "good" }, fair: { hi: "चलेगा", en: "Usable", k: "mid" }, bad: { hi: "न लें", en: "Avoid", k: "bad" } } as const;
const TARAS = Object.values(TARA_WORD), KIND: Two[] = [{ hi: "चर", en: "movable" }, { hi: "स्थिर", en: "fixed" }, { hi: "द्विस्वभाव", en: "dual" }];
const DIGNITY: Record<string, Two> = { exalted: { hi: "उच्च का", en: "exalted" }, own: { hi: "स्वराशि में", en: "in its own sign" }, moolatrikona: { hi: "मूलत्रिकोण में", en: "in moolatrikona" }, debilitated: { hi: "नीच का", en: "debilitated" } };
const PANCHAKA: Record<string, Two> = { mrityu: { hi: "मृत्यु", en: "Mrityu" }, agni: { hi: "अग्नि", en: "Agni" }, raja: { hi: "राज", en: "Raja" }, chora: { hi: "चोर", en: "Chora" }, roga: { hi: "रोग", en: "Roga" } };
const DOSHA: Record<string, Two> = {
  lata: { hi: "लत्ता", en: "Lata" }, pata: { hi: "पात", en: "Pata" }, yuti: { hi: "युति", en: "Yuti" }, vedha: { hi: "वेध", en: "Vedha" }, jamitra: { hi: "जामित्र", en: "Jamitra" }, baan: { hi: "बाण", en: "Baan" },
  ekargala: { hi: "एकार्गल", en: "Ekargala" }, upagraha: { hi: "उपग्रह", en: "Upagraha" }, krantisamya: { hi: "क्रांतिसाम्य", en: "Krantisamya" }, dagdha: { hi: "दग्धा तिथि", en: "Dagdha tithi" },
};
const GROUP: Record<string, Two> = { season: { hi: "मौसम और अस्त", en: "Season and combustion" }, limbs: { hi: "पंचांग", en: "Panchang" }, people: { hi: "जिनके लिए है", en: "The people" }, clock: { hi: "घड़ी", en: "The hour" }, lagna: { hi: "लग्न शुद्धि", en: "The lagna" }, doshas: { hi: "विवाह के दस दोष", en: "Ten doshas of a wedding" } };
/** The short name of a check, for the day's list. */
const SHORT: Record<string, Two> = {
  period: { hi: "वर्जित काल", en: "closed season" }, asta: { hi: "अस्त", en: "combustion" }, moon_strong: { hi: "चंद्र बली नहीं", en: "weak Moon" }, tithi: { hi: "तिथि", en: "tithi" }, weekday: { hi: "वार", en: "weekday" }, nakshatra: { hi: "नक्षत्र", en: "nakshatra" }, yoga: { hi: "योग", en: "yoga" }, karana: { hi: "करण", en: "karana" },
  tara: { hi: "तारा", en: "tara" }, chandra: { hi: "चंद्र बल", en: "chandra bala" }, dasha: { hi: "दशा", en: "dasha" }, window: { hi: "राहु काल आदि", en: "Rahu kaal etc." }, choghadiya: { hi: "चौघड़िया", en: "choghadiya" },
  kind: { hi: "लग्न का प्रकार", en: "kind of lagna" }, navamsha: { hi: "नवांश", en: "navamsha" }, aquarius: { hi: "कुंभ लग्न", en: "Aquarius lagna" }, eighth: { hi: "आठवाँ लग्न", en: "8th lagna" }, occupied: { hi: "भाव ख़ाली नहीं", en: "house not empty" }, moon_house: { hi: "चंद्र का भाव", en: "Moon's house" }, lord_house: { hi: "लग्नेश का भाव", en: "lagna lord's house" },
  graha_house: { hi: "ग्रह का भाव", en: "a graha's house" }, malefic_lagna: { hi: "लग्न में पाप ग्रह", en: "malefic in lagna" }, no_benefics: { hi: "केंद्र में शुभ ग्रह नहीं", en: "no benefic in kendra" }, lord_dignity: { hi: "लग्नेश नीच", en: "weak lagna lord" }, panchaka: { hi: "पंचक", en: "panchaka" }, karaka: { hi: "कारक ग्रह कमज़ोर", en: "weak karaka" }, ...DOSHA,
};

/** One check as a line, with the fact it rests on. */
function told(c: MuhurtaCheck, hi: boolean, who: string[]): string {
  const ok = c.level === "good", P = names(c.planets ?? [], hi), are = (c.planets?.length ?? 0) > 1 ? "हैं" : "है", me = who[c.person ?? 0] ?? "", g = c.planet && gname(c.planet, hi), h = c.house;
  const limb = (k: "tithi" | "nakshatra" | "yoga" | "karana") => say(LIMB[k].of(c.index!), hi);
  const T: Record<string, () => Two> = {
    period: () => (ok ? { hi: "कोई वर्जित काल नहीं", en: "No closed season" } : { hi: `${CLOSED[c.kind!]?.hi ?? "वर्जित काल"} चल रहा है`, en: `${CLOSED[c.kind!]?.en ?? "A closed season"} is running` }),
    asta: () => (ok ? { hi: "गुरु, शुक्र और चंद्र उदित हैं", en: "Jupiter, Venus and the Moon are visible" } : { hi: `${P} अस्त ${are}`, en: `${P} combust` }),
    moon_strong: () => (ok ? { hi: "चंद्र बली है", en: "The Moon is strong" } : { hi: "चंद्र बली नहीं: शुक्ल नवमी से कृष्ण षष्ठी तक चाहिए", en: "The Moon is not strong: Shukla 9 to Krishna 6 is wanted" }),
    tithi: () => ({ hi: limb("tithi") + (ok ? "" : c.index === 29 ? "" : ", रिक्ता तिथि"), en: limb("tithi") + (ok ? "" : c.index === 29 ? "" : ", a Rikta tithi") }),
    weekday: () => ({ hi: VARA[c.index!].hi + (ok ? "" : ", क्रूर वार"), en: VARA[c.index!].en + (ok ? "" : ", a harsh weekday") }),
    nakshatra: () => ({ hi: limb("nakshatra") + (ok ? "" : ", इस काम के नक्षत्रों में नहीं"), en: limb("nakshatra") + (ok ? "" : ", not among the stars for this work") }),
    yoga: () => ({ hi: `${limb("yoga")} योग${ok ? "" : ", अशुभ"}`, en: `${limb("yoga")} yoga${ok ? "" : ", inauspicious"}` }), karana: () => ({ hi: `${limb("karana")} करण${ok ? "" : ", अशुभ"}`, en: `${limb("karana")} karana${ok ? "" : ", inauspicious"}` }),
    tara: () => ({ hi: `${me}: ${TARAS[c.index!].hi} तारा`, en: `${me}: ${TARAS[c.index!].en} tara` }),
    chandra: () => ({ hi: `${me}: चंद्र जन्म राशि से ${h}${h === 8 ? ", चंद्राष्टम" : ""}`, en: `${me}: Moon ${h} from the birth Moon${h === 8 ? ", Chandrashtama" : ""}` }),
    dasha: () => (ok ? { hi: `${me}: दशा में रुकावट नहीं`, en: `${me}: no refusal from the dasha` } : { hi: `${me}: ${(c.lords ?? []).map((x) => gname(x, true)).join(", ")} का प्रत्यंतर, इसमें शुभ काम टाला जाता है`, en: `${me}: pratyantar of ${(c.lords ?? []).join(", ")}, in which such work is put off` }),
    window: () => (ok ? { hi: "राहु काल, यमगंड, गुलिक, दुर्मुहूर्त और वर्ज्य से बाहर", en: "Clear of Rahu kaal, Yamaganda, Gulika, Durmuhurta and Varjyam" } : { hi: `${WINDOW[c.name!].hi} में है`, en: `Inside ${WINDOW[c.name!].en}` }),
    choghadiya: () => ({ hi: `${CHO[c.name!].hi} चौघड़िया`, en: `${CHO[c.name!].en} choghadiya` }), helps: () => { const w = WINDOW[c.name!] ?? DAY_YOGA[c.name!]; return { hi: `${w.hi} साथ है`, en: `${w.en} helps` }; },
    kind: () => ({ hi: `${KIND[+c.kind!].hi} लग्न${c.kind === c.want ? "" : ok ? "" : `, इस काम में ${KIND[c.want!].hi} बेहतर`}`, en: `A ${KIND[+c.kind!].en} lagna${c.kind === c.want || ok ? "" : `; ${KIND[c.want!].en} is better for this work`}` }),
    navamsha: () => ({ hi: `नवांश ${sname(c.sign!, true)}${ok ? "" : ", विवाह में मिथुन, कन्या, तुला या धनु लेते हैं"}`, en: `Navamsha ${sname(c.sign!, false)}${ok ? "" : "; Gemini, Virgo, Libra or Sagittarius is taken for a wedding"}` }),
    aquarius: () => ({ hi: "कुंभ लग्न इस काम में टाला जाता है", en: "Aquarius lagna is avoided for this work" }),
    eighth: () => ({ hi: `${me} के जन्म ${c.whose === "moon" ? "चंद्र" : "लग्न"} से आठवीं राशि का लग्न`, en: `The lagna is the 8th sign from the birth ${c.whose === "moon" ? "Moon" : "lagna"} of ${me}` }), not_eighth: () => ({ hi: "जन्म लग्न या चंद्र से आठवाँ नहीं", en: "Not the 8th from a birth lagna or Moon" }),
    empty: () => ({ hi: `भाव ${h} ख़ाली है`, en: `House ${h} is empty` }), occupied: () => ({ hi: `भाव ${h} में ${P}, यह ख़ाली चाहिए`, en: `${P} in house ${h}, which should be empty` }),
    moon_house: () => ({ hi: `चंद्र भाव ${h} में`, en: `The Moon in house ${h}` }), lord_house: () => ({ hi: `लग्नेश ${g} भाव ${h} में`, en: `The lagna lord ${g} in house ${h}` }), graha_house: () => ({ hi: `${g} भाव ${h} में, इस काम में टाला जाता है`, en: `${g} in house ${h}, avoided for this work` }),
    malefic_lagna: () => ({ hi: `लग्न में ${P}`, en: `${P} in the lagna` }), benefics: () => ({ hi: `केंद्र या त्रिकोण में ${P}`, en: `${P} in a kendra or trikona` }), no_benefics: () => ({ hi: "केंद्र या त्रिकोण में कोई शुभ ग्रह नहीं", en: "No benefic in a kendra or trikona" }),
    malefics_placed: () => ({ hi: `${P} भाव 3, 6 या 11 में, ठीक जगह`, en: `${P} in 3, 6 or 11, the right place` }), lord_dignity: () => ({ hi: `लग्नेश ${g} ${DIGNITY[c.kind!].hi}`, en: `The lagna lord ${g} ${DIGNITY[c.kind!].en}` }),
    panchaka: () => (ok ? { hi: "पंचक दोष नहीं", en: "No panchaka dosha" } : { hi: `${PANCHAKA[c.kind!].hi} पंचक${c.heavy ? ", इस काम में भारी" : ""}`, en: `${PANCHAKA[c.kind!].en} panchaka${c.heavy ? ", heavy for this work" : ""}` }),
  };
  if (T[c.id]) return say(T[c.id](), hi);
  const d = say(DOSHA[c.id], hi); // the ten doshas
  return ok ? (hi ? `${d} नहीं` : `No ${d}`) : `${d}${P ? `: ${P}` : ""}${c.kind ? `: ${say(PANCHAKA[c.kind], hi)}` : ""}`;
}
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`, span = (days: number) => days / 30, lacks = (r: MuhurtaRow) => [...r.shut, ...r.weak];

export default function Muhurta({ client, clients, hi, style, setStyle }: ToolProps & { clients: Client[] }) {
  const [work, setWork] = useState("marriage");
  const [place, setPlace] = useHere();
  const [from, setFrom] = useState(() => nowIn(place.tzName).slice(0, 10));
  const [days, setDays] = useState("90");
  const [other, setOther] = useState("");
  const [skip, setSkip] = useState(false);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const second = work === "marriage" ? clients.find((c) => c.id === other && c.id !== client.id) : undefined;
  const people = [client, ...(second ? [second] : [])], births = { birth: birthOf(client), ...(second ? { birth2: birthOf(second) } : {}) };
  const where = { lat: place.lat, lon: place.lon }, to = new Date(Date.parse(`${from}T00:00Z`) + +days * 86400_000).toISOString().slice(0, 10);
  const { data: d, error, busy } = useTool<MuhurtaDates>("muhurta", { purpose: work, from_date: from, to_date: to, ...where, timezone: place.tzName, ...births, skip_dasha: skip });
  const rows = d ? [...d.dates, ...d.more] : [];
  const refused = d?.people.flatMap((p, i) => p.refused.map((r) => ({ ...r, i }))) ?? [];
  const down = useRef<HTMLDivElement>(null);
  const open = (x: string, t = "") => { setDay(x); setTime(t); requestAnimationFrame(() => down.current?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const restart = () => { setDay(""); setTime(""); };
  const ask = { purpose: work, ...births, skip_dasha: skip };
  /** The dates as a message for the family: the best first, each of the others with what is weak in it. */
  const good = rows.filter((r) => r.hours.length).slice(0, 8);
  const message = (list: MuhurtaRow[]) => [`*${say(WORK[work], hi)}: ${hi ? "मुहूर्त" : "muhurta"}*`, people.map((p) => p.name).join(hi ? " और " : " and "), "",
    ...list.map((r) => `• ${longDate(r.date, hi, { day: "numeric" })}, ${say(VARA[r.weekday], hi)}: ${r.hours.map((h) => `${range(h, r.date, hi)} (${sname(h.sign_index, hi)} ${hi ? "लग्न" : "lagna"})`).join(", ")}${lacks(r).length ? `, ${hi ? "कमी" : "weak"}: ${lacks(r).map((w) => say(SHORT[w], hi)).join(", ")}` : ""}`), "",
    hi ? `समय ${place.label.split(",")[0]} के हैं।` : `Times are for ${place.label.split(",")[0]}.`].join("\n");
  return (
    <section>
      <PageHead title={hi ? "मुहूर्त" : "Muhurta"} sub={hi ? "पहले तारीख़, फिर उस दिन का लग्न, फिर चुने हुए समय की पूरी जाँच।" : "First the date, then the lagna of that day, then a full check of the chosen moment."}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        {d && rows.length > 0 && <Csv hi={hi} name={`${client.name} ${say(WORK[work], hi)} ${hi ? "मुहूर्त" : "muhurta"}`} rows={() => [hi ? ["तारीख़", "वार", "तिथि", "नक्षत्र", "अंक / 100", "शुद्ध लग्न के समय", "कमी"] : ["Date", "Weekday", "Tithi", "Nakshatra", "Score / 100", "Clean lagna hours", "Weak"], ...rows.map((r) => [r.date, say(VARA[r.weekday], hi), say(LIMB.tithi.of(r.tithi), hi), say(LIMB.nakshatra.of(r.nakshatra), hi), r.score, r.hours.map((h) => `${range(h, r.date, hi)} ${sname(h.sign_index, hi)}`).join(", "), lacks(r).map((w) => say(SHORT[w], hi)).join(", ")])]} />}
        {good.length > 0 && <SendText hi={hi} text={message(good)} />}
      </PageHead>
      <div className="wb-chips wb-ask" role="group" aria-label={hi ? "किस काम का मुहूर्त" : "What the muhurta is for"}>{Object.entries(WORK).map(([id, t]) => <button key={id} type="button" aria-pressed={id === work} onClick={() => { setWork(id); restart(); }}>{say(t, hi)}</button>)}</div>
      <div className="wb-form">
        <div><small>{hi ? "किसके लिए" : "For"}</small><b>{client.name}</b></div>
        {work === "marriage" && <label><small>{hi ? "और साथ में" : "And with"}</small><select value={second ? other : ""} onChange={(e) => { setOther(e.target.value); restart(); }}><option value="">{hi ? "दूसरी कुंडली चुनें" : "Pick the second chart"}</option>{clients.filter((c) => c.id !== client.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
        <div><small>{hi ? "काम का शहर" : "City of the event"}</small><City place={place} set={(p: Place) => { setPlace(p); restart(); }} hi={hi} /></div>
        <label><small>{hi ? "कब से" : "From"}</small><input type="date" value={from} min="1801-01-01" max="2398-06-30" onChange={(e) => { if (e.target.value.length === 10) { setFrom(e.target.value); restart(); } }} /></label>
        <div><small>{hi ? "कितने महीने" : "How many months"}</small><Switch value={days} set={(v) => { setDays(v); restart(); }} label={hi ? "कितने महीने" : "How many months"} options={(["30", "60", "90"] as const).map((n) => [n, String(span(+n))])} /></div>
      </div>
      {error && <Failed error={error} hi={hi} />}
      {!d ? !error && <p className="wb-wait">{hi ? "हर दिन का लग्न और पंचांग देखा जा रहा है। इसमें कुछ सेकंड लगते हैं।" : "Looking at the lagna and the panchang of every day. This takes some seconds."}</p> : <div className={busy ? "wb-busy" : ""}>
        {(d.closed.length > 0 || refused.length > 0) && <div className="wb-shutline">
          {d.closed.map((c) => <p key={c.kind + c.from}><b>{say(CLOSED[c.kind] ?? { hi: c.kind, en: c.kind }, hi)}</b> {fmtDate(c.from, hi)} – {fmtDate(c.to, hi)}{hi ? ": इन दिनों यह काम नहीं होता।" : ": this work is not done in these days."}</p>)}
          {refused.map((r) => <p key={r.i + r.from}><b>{people[r.i]?.name}</b> {fmtDate(r.from, hi)} – {fmtDate(r.to, hi)}: {hi ? `${r.lords.map((g) => gname(g, true)).join(", ")} की दशा। ${skip ? "यह नियम अभी छोड़ा हुआ है।" : "इस दशा में शुभ काम टाला जाता है, इसलिए ये तारीख़ें हटाई हैं।"}` : `the dasha of ${r.lords.join(", ")}. ${skip ? "This rule is set aside now." : "Such work is put off in it, so these dates are left out."}`}</p>)}
          {refused.length > 0 && (skip || d.dates.length > 0) && <button type="button" className="wb-link" onClick={() => { setSkip(!skip); restart(); }}>{skip ? (hi ? "दशा का नियम फिर लगाएँ" : "Apply the dasha rule again") : hi ? "दशा का नियम छोड़कर तारीख़ें देखें" : "Show the dates without the dasha rule"}</button>}
        </div>}
        <div className="wb-pagehead wb-gap"><h2 className="wb-sub">{d.dates.length ? (hi ? (d.dates.length > 1 ? `${d.dates.length} तारीख़ें सबसे अच्छी हैं` : "सबसे अच्छी तारीख़") : d.dates.length > 1 ? `The ${d.dates.length} best dates` : "The best date") : hi ? "इस बीच कोई तारीख़ सारे नियमों पर खरी नहीं उतरी" : "No date in this stretch passes every rule"}</h2>
          <form className="wb-try" key={from + place.label} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); open(String(f.get("d")), String(f.get("t"))); }}><span>{hi ? "कोई और समय जाँचें" : "Check any other time"}</span><input type="date" name="d" defaultValue={from} min="1801-01-01" max="2398-12-30" required aria-label={hi ? "तारीख़" : "Date"} /><input type="time" name="t" defaultValue="11:00" required aria-label={hi ? "समय" : "Time"} /><button type="submit" className="wb-get">{hi ? "जाँचें" : "Check"}</button></form></div>
        {!d.dates.length && <div className="wb-none"><p>{refused.length && !skip ? (hi ? "इन महीनों में ऊपर लिखी दशा का नियम तारीख़ें रोक रहा है।" : "The dasha rule above holds back the dates of these months.") : hi ? "आगे के महीने देखें, या ऊपर कोई तारीख़ और समय लिखकर उसी की जाँच करें।" : "Look at later months, or write a date and time above and check just that."}</p>
          {refused.length > 0 && !skip && <button type="button" className="wb-new" onClick={() => setSkip(true)}>{hi ? "दशा का नियम छोड़कर तारीख़ें देखें" : "Show the dates without the dasha rule"}</button>}
          <button type="button" className={refused.length && !skip ? "wb-get" : "wb-new"} onClick={() => setFrom(to)}>{hi ? `${fmtDate(to, hi)} से आगे देखें` : `Look on from ${fmtDate(to, hi)}`}</button></div>}
        {[d.dates, d.more].map((list, i) => list.length > 0 && <div key={i}>
          {i > 0 && <div className="wb-gap"><h2 className="wb-sub">{d.dates.length ? (hi ? "इनके बाद की तारीख़ें" : "The next best dates") : hi ? "फिर भी देखने लायक़ तारीख़ें" : "Dates still worth a look"}</h2><p className="wb-hint">{hi ? "इनमें कोई कमी है या अंक कम हैं। कमी हर तारीख़ पर लिखी है।" : "Something is weak in these or the score is lower. Each date says what."}</p></div>}
          <div className="wb-dates">{list.map((r) => <DateCard key={r.date} {...{ r, hi, people }} on={day === r.date} press={() => open(r.date)} />)}</div></div>)}
      </div>}
      <div ref={down} className="wb-anchor">{day && <DayOf key={day + work + place.label + skip} {...{ day, time, setTime, hi, style, place, ask, people, work }} go={(n) => { setDay(move(day, "d", n)); setTime(""); }} />}</div>
    </section>
  );
}

function DateCard({ r, hi, people, on, press }: { r: MuhurtaRow; hi: boolean; people: Client[]; on: boolean; press: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={press}>
      <b>{longDate(r.date, hi, { day: "numeric", month: "short" })}</b><em>{Math.round(r.score)}<small>/100</small></em>
      <span>{say(VARA[r.weekday], hi)}, {say(LIMB.tithi.of(r.tithi), hi)}, {say(LIMB.nakshatra.of(r.nakshatra), hi)}</span>
      <span>{r.people.map((p, i) => `${people.length > 1 ? `${people[i]?.name}: ` : ""}${say(TARAS[p.tara], hi)} ${hi ? "तारा" : "tara"}`).join(", ")}</span>
      <span className={r.hours.length ? "when" : "when none"}>{r.hours.length ? r.hours.map((h) => <span key={h.start}>{range(h, r.date, hi)} <small>{sname(h.sign_index, hi)} {hi ? "लग्न" : "lagna"}</small></span>) : hi ? "इस दिन शुद्ध लग्न नहीं मिलता" : "No clean lagna on this day"}</span>
      {lacks(r).length > 0 && <i>{hi ? "कमी" : "Weak"}: {lacks(r).map((w) => say(SHORT[w], hi)).join(", ")}</i>}
    </button>
  );
}

type Ask = { purpose: string; skip_dasha: boolean; birth: ReturnType<typeof birthOf>; birth2?: ReturnType<typeof birthOf> };
interface DayProps { day: string; time: string; setTime: (t: string) => void; hi: boolean; style: Style; place: Place; ask: Ask; people: Client[]; work: string; go: (n: number) => void }
function DayOf({ day, time, setTime, hi, style, place, ask, people, work, go }: DayProps) {
  const where = { lat: place.lat, lon: place.lon, timezone: place.tzName };
  const { data: d, error } = useTool<MuhurtaDay>("muhurta/day", { dob: day, tob: "12:00", ...where, ...ask });
  const who = people.map((p) => p.name), moment = useRef<HTMLDivElement>(null);
  // `time` is "HH:MM" of this day, or a whole "2027-02-15T01:20" when the piece lies after midnight
  const at = time && (time.length > 5 ? time : `${day}T${time}`);
  useEffect(() => { if (at) moment.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [at]);
  if (!d) return <Wait error={error} hi={hi} />;
  const usable = d.pieces.filter((p) => p.verdict !== "bad" && p.minutes >= 5).sort((a, b) => a.warn.length - b.warn.length || b.minutes - a.minutes).slice(0, 10).sort((a, b) => (a.start < b.start ? -1 : 1));
  const least = Math.min(...usable.map((p) => p.warn.length)), pick = (iso: string) => setTime(iso.slice(0, 16));
  const ticks = Array.from({ length: 9 }, (_, i) => { const h = (Math.floor(+d.sunrise.slice(11, 13) / 3) + 1 + i) * 3; return new Date(Date.parse(`${day}T00:00Z`) + h * 3600_000).toISOString().slice(0, 16); }).filter((x) => x < d.next_sunrise).map((x) => ({ at: x, text: x.slice(11, 16) }));
  return (
    <>
      <div className="wb-pagehead wb-gap"><div><h2 className="wb-sub">{say(VARA[d.weekday], hi)}, {longDate(day, hi, { day: "numeric" })}: {say(WORK[work], hi)}</h2><p>{place.label.split(",")[0]}, {hi ? "सूर्योदय" : "sunrise"} {d.sunrise.slice(11, 16)}, {hi ? "सूर्यास्त" : "sunset"} {d.sunset.slice(11, 16)}</p></div>
        <span className="wb-step"><button type="button" aria-label={hi ? "पिछला दिन" : "Day before"} onClick={() => go(-1)}>‹</button><b>{hi ? "दिन" : "day"}</b><button type="button" aria-label={hi ? "अगला दिन" : "Day after"} onClick={() => go(1)}>›</button></span></div>
      {d.shut.length > 0 && <div className="wb-shutline bad"><p><b>{hi ? "यह दिन इन वजहों से नहीं लिया जाता:" : "This day is not taken, because:"}</b> {d.shut.map((c) => told(c, hi, who)).join("; ")}{hi ? "। " : ". "}{hi ? "नीचे के रंग इन वजहों को छोड़कर दिखाए हैं।" : "The colours below leave these reasons aside."}</p></div>}
      <Strips className="day muhurta" from={d.sunrise} to={d.next_sunrise} ticks={ticks} at={at || undefined} atText={at ? at.slice(11, 16) : undefined} rows={[
        { key: "m", name: hi ? "मुहूर्त" : "Muhurta", pieces: d.pieces.map((p) => ({ from: p.start, to: p.end, text: "", tone: VERDICT[p.verdict].k, title: `${say(VERDICT[p.verdict], hi)}, ${range(p, day, hi)}, ${sname(p.sign_index, hi)} ${hi ? "लग्न" : "lagna"}${[...p.bad, ...p.warn].length ? `: ${[...p.bad, ...p.warn].map((x) => say(SHORT[x], hi)).join(", ")}` : ""}`, press: () => pick(p.middle) })) },
        { key: "l", name: hi ? "लग्न" : "Lagna", pieces: d.lagnas.map((l) => ({ from: l.start, to: l.end, text: sname(l.sign_index, hi), title: `${sname(l.sign_index, hi)}: ${range(l, day, hi)}` })) }]} />
      <p className="wb-key legend wb-mkey">{(["best", "fair", "bad"] as const).map((k) => <span key={k}><i className={`mark ${VERDICT[k].k}`} aria-hidden="true" />{say(VERDICT[k], hi)}</span>)}<span>{hi ? "पट्टी पर कहीं भी दबाएँ, उसी समय की जाँच खुलेगी।" : "Press anywhere on the strip to check that moment."}</span></p>
      {usable.length > 0 ? <section className="wb-card wb-gap"><header><h2>{hi ? "इस दिन के सबसे अच्छे समय" : "The best hours of this day"}</h2></header>
        <Table className="wrap" head={hi ? ["समय", "लग्न", "मिनट", "ध्यान दें"] : ["Time", "Lagna", "Minutes", "Note"]} press={pick} on={usable.find((p) => at && p.start <= at && at < p.end)?.middle} rows={usable.map((p) => ({ key: p.middle, cells: [<span key="t" className="ink nw">{range(p, day, hi)}</span>, sname(p.sign_index, hi), p.minutes, <>{p.warn.length === least && <Tag k="good">{hi ? "सबसे साफ़" : "Cleanest"}</Tag>}{p.warn.length ? p.warn.map((x) => say(SHORT[x], hi)).join(", ") : hi ? "कोई कमी नहीं" : "nothing against it"}</>] }))} /></section>
        : <p className="wb-told idle wb-gap">{hi ? "इस दिन 5 मिनट से लंबा कोई ऐसा समय नहीं जिसमें रुकावट न हो।" : "This day has no stretch longer than 5 minutes without a refusal."}</p>}
      <div ref={moment} className="wb-anchor">{at && <Moment key={at} {...{ at, day, hi, style, place, ask, people }} set={setTime} />}</div>
    </>
  );
}

function Moment({ at, day, hi, style, place, ask, people, set }: Pick<DayProps, "day" | "hi" | "style" | "place" | "ask" | "people"> & { at: string; set: (t: string) => void }) {
  const { data: d, error } = useTool<MuhurtaMoment>("muhurta/check", { dob: at.slice(0, 10), tob: at.slice(11, 16), lat: place.lat, lon: place.lon, timezone: place.tzName, ...ask });
  const who = people.map((p) => p.name);
  if (!d) return <Wait error={error} hi={hi} />;
  const all = Object.values(d.groups).flat(), count = (l: string) => all.filter((c) => c.level === l).length, v = VERDICT[d.verdict], order = { bad: 0, warn: 1, good: 2 };
  const lines = count("good"), clean = d.groups.doshas?.filter((c) => c.level === "good").length;
  return (
    <>
      <div className={`wb-verdict ${v.k}`}><small>{hour(at, day, hi)}, {sname(d.lagna.sign_index, hi)} {d.lagna.dms} {hi ? "लग्न" : "lagna"}</small><b>{d.verdict === "bad" ? (hi ? "यह समय न लें" : "Do not take this time") : d.verdict === "fair" ? (hi ? "यह समय चलेगा" : "This time is usable") : hi ? "यह समय उत्तम है" : "This is a fine time"}</b>
        <span>{hi ? `${count("bad")} रुकावट, ${count("warn")} सावधानी, ${lines} बातें ठीक` : `${many(count("bad"), "refusal")}, ${many(count("warn"), "caution")}, ${lines} in order`}{clean !== undefined && (hi ? `। दस में से ${clean} रेखाएँ शुद्ध` : `; ${clean} of the ten lines are clean`)}</span>
        <label className="wb-shift"><small>{hi ? "समय बदलकर देखें" : "Shift the time"}</small><input type="time" value={at.slice(11, 16)} onChange={(e) => e.target.value && set(`${at.slice(0, 10)}T${e.target.value}`)} /></label></div>
      <div className="wb-split wb-moment">
        <ChartCard title={hi ? "मुहूर्त की कुंडली" : "The chart of the moment"} client={{ ...people[0], dob: at.slice(0, 10), tob: at.slice(11, 16), place: place.label }} hi={hi} lagna={d.lagna.sign_index} signs={Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].sign_index])) as Record<Graha, number>} retro={Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].retrograde]))} style={style} label={hi ? "मुहूर्त की कुंडली" : "The chart of the moment"}><p className="wb-hint in">{hi ? "लग्न का नवांश" : "Navamsha of the lagna"}: {sname(d.navamsha, hi)}</p></ChartCard>
        <div className="wb-checks">{Object.entries(d.groups).filter(([, l]) => l.length).map(([k, l]) => <section key={k} className="wb-card"><header><h2>{say(GROUP[k], hi)}</h2></header><ul className="wb-why">{[...l].sort((a, b) => order[a.level] - order[b.level]).map((c, i) => <li key={c.id + i} className={c.level === "warn" ? "mid" : c.level}>{told(c, hi, who)}</li>)}</ul></section>)}</div>
      </div>
      <p className="wb-hint"><Csv hi={hi} name={`${people[0].name} ${hi ? "मुहूर्त जाँच" : "muhurta check"} ${at.replace("T", " ").replace(":", ".")}`} rows={() => [hi ? ["भाग", "नतीजा", "बात"] : ["Part", "Result", "Check"], ...Object.entries(d.groups).flatMap(([k, l]) => l.map((c) => [say(GROUP[k], hi), c.level === "bad" ? (hi ? "रुकावट" : "Refused") : c.level === "warn" ? (hi ? "सावधानी" : "Caution") : hi ? "ठीक" : "In order", told(c, hi, who)]))]} /></p>
    </>
  );
}
