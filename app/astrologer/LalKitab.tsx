"use client";
/** The Lal Kitab chart: the lagna is house 1 and only houses count. Birth chart or the chart of any year of life. */
import { useState } from "react";
import type { Pick as Chosen } from "./Chart";
import { birthOf, fmtDate, GRAHA, GRAHAS, HERE_TZ, nowAt, type Graha, type LkChart, type LkData, type LkPeriod, type LkState, type LkYear, type Two } from "./data";
import { Word } from "./Term";
import { lkLines } from "./glance";
import { ChartCard, Csv, Dot, Failed, G, Glance, gname, Life, names, PageHead, say, Switch, Table, Tag, todayYear, useTool, Wait, type ToolProps } from "./ui";

type Tone = "good" | "bad" | "mid" | "";
const STATE: Array<{ id: keyof LkState; k: Tone } & Two> = [
  { id: "exalted", k: "good", hi: "उच्च", en: "Exalted" }, { id: "debilitated", k: "bad", hi: "नीच", en: "Debilitated" }, { id: "pakka", k: "good", hi: "पक्का घर", en: "Pakka ghar" }, { id: "own", k: "good", hi: "अपना घर", en: "Own house" },
  { id: "firm", k: "good", hi: "क़ायम", en: "Firm" }, { id: "kind", k: "good", hi: "धर्मी", en: "Dharmi" }, { id: "asleep", k: "mid", hi: "सोया हुआ", en: "Asleep" },
];
/** Exalted, pakka and own may all hold at once: the strongest is told, then how it stands. */
export const statesOf = (s: LkState) => { const place = STATE.slice(0, 4).filter((x) => s[x.id]).slice(0, 1); return [...place, ...STATE.slice(4).filter((x) => s[x.id])]; };
const ACTS: Record<string, Two> = {
  jupiter: { hi: "गुरु", en: "Jupiter" }, sun: { hi: "सूर्य", en: "the Sun" }, moon: { hi: "चंद्र", en: "the Moon" }, mars_good: { hi: "नेक मंगल", en: "a good Mars" }, mars_bad: { hi: "बद मंगल", en: "a bad Mars" }, mercury: { hi: "बुध", en: "Mercury" },
  saturn_ketu: { hi: "केतु स्वभाव का शनि", en: "a Saturn of Ketu's nature" }, saturn_rahu: { hi: "राहु स्वभाव का शनि", en: "a Saturn of Rahu's nature" }, rahu_high: { hi: "उच्च का राहु", en: "an exalted Rahu" }, ketu_high: { hi: "उच्च का केतु", en: "an exalted Ketu" }, ketu_low: { hi: "नीच का केतु", en: "a debilitated Ketu" },
};
const TEVA: Record<string, Two & { tellHi: (p: string) => string; tellEn: (p: string) => string }> = {
  blind: { hi: "अंधा टेवा", en: "Blind teva", tellHi: (p) => `दसवें घर में आपस के शत्रु साथ हैं (${p})। दसवाँ घर, यानी काम-काज, कमज़ोर माना जाता है।`, tellEn: (p) => `Enemies stand together in house 10 (${p}). The tenth house, the work, is taken as weak.` },
  half_blind: { hi: "रतांध टेवा", en: "Half-blind teva", tellHi: () => "सूर्य चौथे और शनि सातवें घर में है।", tellEn: () => "The Sun is in house 4 and Saturn in house 7." },
  pious: { hi: "धर्मी टेवा", en: "Pious teva", tellHi: (p) => `${p} की बैठक ऐसी है कि राहु-केतु और शनि नुक़सान करना छोड़ देते हैं।`, tellEn: (p) => `${p} stand so that Rahu, Ketu and Saturn give up doing harm.` },
  minor: { hi: "नाबालिग़ टेवा", en: "Minor teva", tellHi: (p) => `केंद्र के घर ${p ? `में सिर्फ़ ${p}` : "ख़ाली"} हैं। 12 साल की उम्र तक भाग्य पक्का नहीं माना जाता।`, tellEn: (p) => `The kendra houses ${p ? `hold only ${p}` : "are empty"}. Until the age of 12 fortune is not taken as settled.` },
};
const DEBT: Record<string, Two & { doHi: string; doEn: string; river?: true }> = {
  self: { hi: "स्वऋण", en: "Debt of the self", doHi: "परिवार के सब लोग मिलकर एक हवन कराएँ।", doEn: "The whole family holds one havan together." },
  father: { hi: "पितृ ऋण", en: "Debt of the fathers", doHi: "परिवार का हर सदस्य बराबर राशि दे और उसी दिन मंदिर में चढ़ाएँ।", doEn: "Every member gives an equal sum, offered in a temple the same day." },
  mother: { hi: "मातृ ऋण", en: "Debt of the mother", doHi: "हर सदस्य बराबर वज़न की चाँदी दे, एक ही दिन।", doEn: "Every member gives silver of equal weight, on one day.", river: true },
  wife: { hi: "स्त्री ऋण", en: "Debt of the wife", doHi: "सबके बराबर हिस्से से एक ही दिन में 100 गायों को चारा दें।", doEn: "From equal shares, feed 100 cows in one day." },
  relatives: { hi: "संबंधी ऋण", en: "Debt of the relatives", doHi: "परिवार से बराबर राशि जमा करके किसी के इलाज या दवा के लिए दें।", doEn: "Collect equal shares and give them for someone's treatment or medicine." },
  sister: { hi: "बहन-बेटी का ऋण", en: "Debt of sister and daughter", doHi: "हर सदस्य एक पीली कौड़ी दे, सब एक ही दिन।", doEn: "Every member gives one yellow cowrie, all on one day.", river: true },
  cruelty: { hi: "ज़ालिमाना ऋण", en: "Debt of cruelty", doHi: "सबके बराबर हिस्से से एक दिन में 100 मज़दूरों को भोजन कराएँ, या 100 जगह मछलियों को दाना दें।", doEn: "From equal shares, feed 100 labourers in one day, or feed fish at 100 places." },
  unborn: { hi: "अजन्मा ऋण", en: "Debt of the unborn", doHi: "हर सदस्य एक नारियल दे, सब एक ही दिन।", doEn: "Every member gives one coconut, all on one day.", river: true },
  divine: { hi: "दरगाही ऋण", en: "Divine debt", doHi: "सबके बराबर हिस्से से एक दिन में 100 कुत्तों को भोजन दें।", doEn: "From equal shares, feed 100 dogs in one day." },
};
const GIFT: Record<string, Two> = {
  water: { hi: "पानी या दूध दान में न दें, प्याऊ न लगवाएँ", en: "No gift of water or milk, and no free drinking-water stand" }, inn: { hi: "मुफ़्त धर्मशाला या सराय न बनवाएँ", en: "Do not build a free rest house" }, copper: { hi: "ताँबा या ताँबे का सिक्का दान न दें", en: "No gift of copper or copper coins" },
  temple: { hi: "अपने ख़र्च से मंदिर न बनवाएँ", en: "Do not build a temple at your own cost" }, study: { hi: "पढ़ाई का ख़र्च दान में न उठाएँ", en: "Do not take up someone's school fees as a gift" }, school: { hi: "मुफ़्त पाठशाला न खोलें", en: "Do not open a free school" }, clothes: { hi: "कपड़े दान में न दें", en: "No gift of clothes" },
};
/** Texts of the remedies carry ISO dates. */
export const dates = (s: string, hi: boolean) => s.replace(/\d{4}-\d\d-\d\d/g, (d) => fmtDate(d, hi));
export const houseSigns = (d: LkChart) => Object.fromEntries(GRAHAS.map((g) => [g, d.houses[g] - 1])) as Record<Graha, number>;

/** What the chart owes, what not to give away and what marks it, each as a list: on the screen and in the report. */
export const Debts = ({ b, hi }: { b: LkData; hi: boolean }) => (
  <ul className="wb-why">
    {b.debts.map((x) => <li key={x.id} className="mid"><b>{say(DEBT[x.id], hi)}</b> {hi ? `${gname(x.harmed, true)} के घर में ${names(x.by, true)}।` : `${names(x.by, false)} in a house of ${x.harmed}.`} {hi ? DEBT[x.id].doHi : DEBT[x.id].doEn}</li>)}
    {!b.debts.length && <li className="good">{hi ? "नौ में से कोई ऋण नहीं बनता।" : "None of the nine debts is formed."}</li>}</ul>);
export const debtNote = (b: LkData, hi: boolean) => `${hi ? "ऋण के उपाय में ख़ून के रिश्ते के सब लोग बराबर हिस्सा देते हैं।" : "In the remedy of a debt all blood relatives give an equal share."}${b.debts.some((x) => DEBT[x.id].river) ? (hi ? " किताब में इसे नदी में बहाना लिखा है। नदी साफ़ रहे, इसलिए हम दान लिखते हैं।" : " The book has it put in a river. To keep the river clean we write it as a gift.") : ""}`;
export const Gifts = ({ b, hi }: { b: LkData; hi: boolean }) => (
  <ul className="wb-why">{b.charity.map((c) => <li key={c.id} className="bad">{c.id === "exalted" ? (hi ? `${names(c.planets, true)} उच्च के घर में ${c.planets.length > 1 ? "हैं" : "है"}, ${c.planets.length > 1 ? "इनकी" : "इसकी"} चीज़ें दान या मुफ़्त में न दें।` : `${names(c.planets, false)} ${c.planets.length > 1 ? "are" : "is"} in an exalted house: do not give away ${c.planets.length > 1 ? "their" : "its"} things.`) : `${say(GIFT[c.id], hi)} (${names(c.planets, hi)}).`}</li>)}</ul>);
export const Marks = ({ d, hi }: { d: LkChart; hi: boolean }) => (
  <ul className="wb-why">
    {[...new Set(d.teva.map((t) => t.id))].map((id) => { const who = d.teva.filter((t) => t.id === id).map((t) => names(t.planets, hi)).join(", "); return <li key={id} className={id === "pious" ? "good" : "mid"}><b>{say(TEVA[id], hi)}</b> {hi ? TEVA[id].tellHi(who) : TEVA[id].tellEn(who)}</li>; })}
    {d.acting.map((a) => <li key={a.as + a.house} className=""><b>{hi ? "बनावटी ग्रह" : "Made-up graha"}</b> {hi ? `घर ${a.house} में ${names(a.planets, true)} मिलकर ${ACTS[a.as].hi} जैसा काम करते हैं।` : `${names(a.planets, false)} in house ${a.house} together act as ${ACTS[a.as].en}.`}</li>)}
    {d.companions.length > 0 && <li className=""><b>{hi ? "साथी ग्रह" : "Companions"}</b> {d.companions.map((c) => c.planets.map((x) => gname(x, hi)).join(hi ? "-" : " and ")).join(", ")}{hi ? "। ये एक-दूसरे के घर में बैठे हैं, इसलिए साथ निभाते हैं।" : ". They sit in each other's houses and stand by each other."}</li>}
    {d.sleeping_houses.length > 0 && <li className="mid"><b>{hi ? "सोए हुए घर" : "Sleeping houses"}</b> {d.sleeping_houses.map((s) => `${s.house} (${gname(s.wake, hi)})`).join(", ")}{hi ? "। इनमें न कोई ग्रह है, न किसी की दृष्टि। साथ लिखे ग्रह के उपाय से घर जागता है।" : ". No graha is in them or looks at them. The remedy of the graha beside it wakes the house."}</li>}
    {!d.teva.length && !d.acting.length && !d.companions.length && !d.sleeping_houses.length && <li className="good">{hi ? "कोई ख़ास बनावट नहीं है।" : "Nothing special is formed."}</li>}</ul>);

export default function LalKitab({ client, hi }: ToolProps) {
  const [mode, setMode] = useState<"birth" | "year">("birth");
  const birth = useTool<LkData>("lalkitab", birthOf(client)), b = birth.data;
  const [asked, setYear] = useState<number | null>(null), year = asked ?? b?.running_year ?? 1;
  const one = useTool<LkYear>("lalkitab/year", mode === "year" && b ? { ...birthOf(client), year } : null);
  const [g, setG] = useState<Graha>("Sun");
  if (!b) return <section><PageHead title={hi ? "लाल किताब" : "Lal Kitab"} /><Wait error={birth.error} hi={hi} /></section>;
  const d: LkChart | null = mode === "birth" ? b : one.data, y = mode === "year" ? one.data : null;
  const title = mode === "birth" ? (hi ? "जन्म की लाल किताब कुंडली" : "Lal Kitab birth chart") : hi ? `वर्ष कुंडली, ${year}वाँ साल` : `Year chart, year ${year}`;
  return (
    <section>
      <PageHead term="lk" title={hi ? "लाल किताब" : "Lal Kitab"} sub={hi ? "लग्न हमेशा पहला घर है। राशियाँ नहीं, सिर्फ़ घर देखे जाते हैं।" : "The lagna is always house 1. Signs are left aside; only the houses count."}>
        <Switch value={mode} set={setMode} label={hi ? "कौन सी कुंडली" : "Which chart"} options={[["birth", hi ? "जन्म कुंडली" : "Birth chart"], ["year", hi ? "वर्ष कुंडली" : "Year chart"]]} />
        {d && <Csv hi={hi} name={`${client.name} ${title}`} rows={() => sheet(d, mode === "birth" ? b : null, hi)} />}
      </PageHead>
      {mode === "birth" && <Glance hi={hi} lines={lkLines(b, hi)} />}
      {mode === "year" && <div className="wb-clock"><span className="wb-step big"><button type="button" aria-label={hi ? "पिछला साल" : "Year before"} disabled={year <= 1} onClick={() => setYear(year - 1)}>‹</button><b>{hi ? `${year}वाँ साल` : `Year ${year}`} {y && y.year === year && <small>{fmtDate(y.start, hi)} – {fmtDate(y.end, hi)}</small>}</b><button type="button" aria-label={hi ? "अगला साल" : "Year after"} disabled={year >= 120} onClick={() => setYear(year + 1)}>›</button></span>
        {year !== b.running_year && <button type="button" className="wb-link" onClick={() => setYear(null)}>{hi ? `चल रहा साल (${b.running_year}वाँ)` : `The running year (${b.running_year})`}</button>}</div>}
      {mode === "year" && one.error && d && <Failed error={one.error} hi={hi} />}
      {!d ? <Wait error={one.error} hi={hi} /> : <div className={one.busy && mode === "year" ? "wb-busy" : ""}>
        <div className="wb-split">
          <ChartCard title={title} client={client} hi={hi} lagna={0} signs={houseSigns(d)} style="north" pick={{ graha: g }} onPick={(p: Chosen) => p && "graha" in p && setG(p.graha)} lit={d.planets[g].looks.map((l) => l.house)} label={title}>
            <p className="wb-hint in">{hi ? "कोई ग्रह दबाएँ: उसका घर और जिन घरों को वह देखता है, रंग जाएँगे।" : "Press a graha: its house and the houses it looks at are coloured."}</p></ChartCard>
          <Reading {...{ d, g, setG, hi }} born={mode === "year" ? b.houses[g] : null} />
        </div>
        <section className="wb-card wb-gap"><header><h2>{hi ? "नौ ग्रह एक साथ" : "The nine grahas together"}</h2></header>
          <Table className="wrap lk9" press={(k) => setG(k as Graha)} on={g} head={hi ? ["ग्रह", "घर", "स्थिति", "साथ में", "देखता है", "जागने की उम्र"] : ["Graha", "House", "State", "With", "Looks at", "Wakes at age"]} rows={GRAHAS.map((x) => { const s = d.planets[x]; return { key: x, cells: [<G key="g" g={x} hi={hi} />, s.house, statesOf(s).map((t) => <Tag key={t.id} k={t.k}>{say(t, hi)}</Tag>), names(s.with, hi) || "–", s.looks.map((l) => `${l.house} (${l.percent}%)`).join(", ") || "–", s.wakes_at] }; })} /></section>
        <div className="wb-split even wb-gap">
          {mode === "birth" && <div className="wb-stack">
            <section className="wb-card"><header><h2><Word>{hi ? "ऋण" : "Debts"}</Word></h2></header><Debts {...{ b, hi }} />
            {b.debts.length > 0 && <p className="wb-hint in">{debtNote(b, hi)}</p>}</section>
            {b.charity.length > 0 && <section className="wb-card"><header><h2><Word>{hi ? "दान में सावधानी" : "Care with gifts"}</Word></h2></header><Gifts {...{ b, hi }} /></section>}
          </div>}
          <section className="wb-card"><header><h2>{hi ? "इस कुंडली की ख़ास बातें" : "What marks this chart"}</h2></header><Marks {...{ d, hi }} /></section>
        </div>
        {mode === "birth" && <Now {...{ b, hi }} />}
        {mode === "birth" && <Cycle rows={b.cycle} hi={hi} />}
      </div>}
    </section>
  );
}

/** What one graha gives in its house, what to do and what to leave. */
function Reading({ d, g, setG, hi, born }: { d: LkChart; g: Graha; setG: (g: Graha) => void; hi: boolean; born: number | null }) {
  const s = d.planets[g], r = d.readings[g];
  return (
    <section className="wb-card wb-topics wb-lk">
      <div className="wb-chips">{GRAHAS.map((x) => <button key={x} type="button" aria-pressed={x === g} onClick={() => setG(x)}><Dot g={x} />{gname(x, hi)}<small>{d.houses[x]}</small></button>)}</div>
      <div className="told" aria-live="polite">
        <h3><Dot g={g} />{gname(g, hi)}, {hi ? `घर ${s.house}` : `house ${s.house}`} {statesOf(s).map((t) => <Tag key={t.id} k={t.k}>{say(t, hi)}</Tag>)}</h3>
        {born !== null && <p className="wb-born">{hi ? `जन्म में घर ${born}, इस साल घर ${s.house}।` : `House ${born} at birth, house ${s.house} this year.`}</p>}
        <p className="read">{say(r, hi)}</p>
        <h4>{hi ? "उपाय" : "Remedies"}</h4>
        <ul className="wb-why">{r.remedies.map((x) => <li key={x.en} className="good">{say(x, hi)}</li>)}{r.avoid && <li className="bad">{say(r.avoid, hi)}</li>}</ul>
        {s.seen_by.length > 0 && <p><small>{hi ? "इसे देखते हैं" : "Seen by"}</small>{s.seen_by.map((x) => <span key={x.planet} className="wb-g in">{gname(x.planet, hi)} {x.percent}%</span>)}</p>}
      </div>
    </section>
  );
}

function Now({ b, hi }: { b: LkData; hi: boolean }) {
  return (
    <>
      <h2 className="wb-sub">{hi ? "अभी किस ग्रह का उपाय करें" : "Whose remedy is needed now"}</h2>
      {!b.now.length && <p className="wb-told idle">{hi ? "अभी दशा और गोचर से कोई ग्रह उपाय नहीं माँग रहा।" : "Neither the dasha nor the transits ask for a remedy now."}</p>}
      <div className="wb-split even">{b.now.map((n) => <section key={n.planet} className="wb-card"><header><h2><Dot g={n.planet} />{gname(n.planet, hi)}, {hi ? `घर ${n.house}` : `house ${n.house}`}</h2></header>
        <p className="wb-hint in">{dates(hi ? n.reason_hi : n.reason, hi)}</p><ul className="wb-why">{b.readings[n.planet].remedies.map((x) => <li key={x.en} className="good">{say(x, hi)}</li>)}</ul></section>)}</div>
    </>
  );
}

/** The thirty-five years as one ribbon, the round that is running now first on the screen. */
function Cycle({ rows, hi }: { rows: LkPeriod[]; hi: boolean }) {
  const today = nowAt(HERE_TZ()).slice(0, 10), now = rows.find((r) => r.start <= today && today < r.end) ?? rows[rows.length - 1];
  const [round, setRound] = useState(now.round), list = rows.filter((r) => r.round === round);
  const t0 = Date.parse(list[0].start), span = Date.parse(list[list.length - 1].end) - t0, x = ((Date.parse(today) - t0) / span) * 100;
  const third = now.start <= today && today < now.end ? Math.min(2, Math.floor((3 * (Date.parse(today) - Date.parse(now.start))) / (Date.parse(now.end) - Date.parse(now.start)))) : null;
  return (
    <>
      <div className="wb-pagehead wb-gap"><div><h2 className="wb-sub"><Word>{hi ? "35 साल का चक्र" : "The 35-year cycle"}</Word></h2>{third !== null && <p>{hi ? `अभी ${gname(now.planet, true)} का समय, उसका ${["पहला", "दूसरा", "तीसरा"][third]} हिस्सा ${gname(now.parts[third], true)} का है।` : `Now the time of ${now.planet}; its ${["first", "second", "third"][third]} part belongs to ${now.parts[third]}.`}</p>}</div>
        <Switch value={String(round)} set={(v) => setRound(+v)} label={hi ? "कौन सा चक्र" : "Which round"} options={["1", "2", "3"].map((n) => [n, hi ? `चक्र ${n}` : `Round ${n}`])} /></div>
      <Life hi={hi} className=" wb-cycle" x={x} text={todayYear(today, hi)} list={list.map((r) => {
        const w = ((Date.parse(r.end) - Date.parse(r.start)) / span) * 100;
        return { key: r.start, name: gname(r.planet, hi), short: hi ? GRAHA[r.planet].shortHi : GRAHA[r.planet].shortEn, color: GRAHA[r.planet].color, w, cls: w < 7 ? "short" : "mid", small: w >= 4 && `${r.from_age}–${r.to_age}`,
          when: hi ? `उम्र ${r.from_age}–${r.to_age}` : `age ${r.from_age}–${r.to_age}`, said: `${gname(r.planet, hi)} ${fmtDate(r.start, hi)} – ${fmtDate(r.end, hi)}`, on: r === now, now: r === now && r.start <= today && today < r.end };
      })} />
      <section className="wb-card"><Table head={hi ? ["ग्रह", "उम्र", "कब से", "कब तक", "तीन हिस्से"] : ["Graha", "Age", "From", "To", "Three parts"]} on={now.round === round ? now.start : null} rows={list.map((r) => ({ key: r.start, cells: [<G key="g" g={r.planet} hi={hi} />, `${r.from_age} – ${r.to_age}`, fmtDate(r.start, hi), fmtDate(r.end, hi), r.parts.map((p) => gname(p, hi)).join(", ")] }))} />
        <p className="wb-hint in">{hi ? "यह आम चक्र है, जो सबके लिए जन्म से शनि के साथ शुरू होता है।" : "This is the common cycle, which starts with Saturn at birth for everyone."}</p></section>
    </>
  );
}

function sheet(d: LkChart, b: LkData | null, hi: boolean) {
  return [
    hi ? ["ग्रह", "घर", "स्थिति", "साथ में", "फल", "उपाय", "न करें"] : ["Graha", "House", "State", "With", "Reading", "Remedies", "Avoid"],
    ...GRAHAS.map((g) => { const s = d.planets[g], r = d.readings[g]; return [gname(g, hi), s.house, statesOf(s).map((t) => say(t, hi)).join(", "), names(s.with, hi), say(r, hi), r.remedies.map((x) => say(x, hi)).join(" "), r.avoid ? say(r.avoid, hi) : ""]; }), [],
    ...(b ? [[hi ? "ऋण" : "Debts", ...(b.debts.length ? b.debts.map((x) => `${say(DEBT[x.id], hi)}: ${hi ? DEBT[x.id].doHi : DEBT[x.id].doEn}`) : [hi ? "कोई नहीं" : "None"])], [],
      hi ? ["35 साल का चक्र", "उम्र", "कब से", "कब तक"] : ["35-year cycle", "Age", "From", "To"], ...b.cycle.map((r) => [gname(r.planet, hi), `${r.from_age} – ${r.to_age}`, r.start, r.end])] : []),
  ];
}
