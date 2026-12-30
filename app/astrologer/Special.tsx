"use client";
/** Special degrees and stars of a birth: ishta kaal, mrityu bhaga, pushkara, gandanta, yogi, the taras, sphutas, sahams. */
import { useState } from "react";
import { birthOf, degMin, GRAHAS, HERE_TZ, nowAt, SIGN_LORD, TARA_WORD, type Body, type ChartData, type Client, type Graha, type SahamRow, type SpecialData, type SpecialRow } from "./data";
import { timeOf } from "./about";
import { badhakOf } from "./badhak";
import { Term, Word } from "./Term";
import { specialLines } from "./glance";
import { inHouse, houseFrom } from "./read";
import { Csv, Dot, G, Glance, gname, PageHead, Reasons, say, sname, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { COUNTED, NAKSHATRA, SAHAM, SPHUTA, STAR28, to28 } from "./words";

const BODIES: Body[] = ["Lagna", ...GRAHAS, "Mandi", "Gulika"];
const bodyName = (b: Body, hi: boolean) => (b === "Lagna" ? (hi ? "लग्न" : "Lagna") : b === "Mandi" ? (hi ? "मांदी" : "Mandi") : b === "Gulika" ? (hi ? "गुलिक" : "Gulika") : gname(b, hi));
const Name = ({ b, hi }: { b: Body; hi: boolean }) => (b === "Lagna" ? <span className="wb-g"><i className="wb-dot lag" />{bodyName(b, hi)}</span> : b === "Mandi" || b === "Gulika" ? <span className="wb-g"><i className="wb-dot sq" style={{ background: "#8a7f74" }} />{bodyName(b, hi)}</span> : <G g={b} hi={hi} />);
/** 12.57 ghatis as "12 घटी 34 पल". */
export const ghati = (x: number, hi: boolean) => { const pala = Math.round(x * 60); return `${Math.floor(pala / 60)} ${hi ? "घटी" : "ghati"} ${pala % 60} ${hi ? "पल" : "pala"}`; };
export const inside = (list: Graha[], hi: boolean) => (list.length ? list.map((g) => <span key={g} className="wb-g in"><Dot g={g} />{gname(g, hi)}</span>) : "–");

function marks(b: Body, r: SpecialRow, hi: boolean): Array<[string, "good" | "bad" | "mid" | ""]> {
  const out: Array<[string, "good" | "bad" | "mid" | ""]> = [];
  if (r.pushkara_bhaga) out.push([hi ? "पुष्कर भाग" : "Pushkara bhaga", "good"]);
  if (r.pushkara_navamsha) out.push([hi ? "पुष्कर नवांश" : "Pushkara navamsha", "good"]);
  if (r.gandanta !== null) out.push([hi ? `गंडांत, संधि से ${degMin(r.gandanta)}` : `Gandanta, ${degMin(r.gandanta)} from the junction`, "bad"]);
  if (r.gandmool && b === "Moon") out.push([hi ? "गंडमूल नक्षत्र" : "Gandmool star", "mid"]);
  if (r.marana) out.push([hi ? `मारण कारक स्थान (भाव ${r.house})` : `Marana karaka sthana (house ${r.house})`, "bad"]);
  if (r.combust) out.push([hi ? "अस्त" : "Combust", "bad"]);
  if (r.retrograde && b !== "Rahu" && b !== "Ketu") out.push([hi ? "वक्री" : "Retrograde", ""]);
  return out;
}

/** The sahams with what each is read for. */
export function Sahams({ list, hi }: { list: SahamRow[]; hi: boolean }) {
  return <div className="wb-card wb-sahams">{list.map((s) => <p key={s.id}><b>{say(SAHAM[s.id], hi)}<small>{say(SAHAM[s.id].why, hi)}</small></b><span>{sname(s.sign_index, hi)} {degMin(s.longitude)}<small>{hi ? `भाव ${s.house}` : `house ${s.house}`}</small></span></p>)}</div>;
}

export default function Special({ client, chart, hi }: ToolProps & { chart: ChartData }) {
  const tz = HERE_TZ(), [at] = useState(() => nowAt(tz).slice(0, 14) + "00");
  const [tab, setTab] = useState<"degree" | "star" | "point">("degree");
  const { data: d, error, busy } = useTool<SpecialData>("special", { birth: birthOf(client), at, at_tz: tz });
  if (!d) return <Wait error={error} hi={hi} />;
  const place = (r: { sign_index: number; longitude: number }) => <>{sname(r.sign_index, hi)} <span>{degMin(r.longitude)}</span></>, star = (r: { nakshatra: { name: string; name_hi: string; pada: number } }) => <>{hi ? r.nakshatra.name_hi : r.nakshatra.name} <span>{r.nakshatra.pada}</span></>;
  const head = hi ? ["ग्रह", "राशि और अंश", "नक्षत्र", "मृत्यु भाग", "ख़ास बातें"] : ["Graha", "Sign and degree", "Nakshatra", "Mrityu bhaga", "What stands out"];
  const mrityu = (r: SpecialRow) => (!r.mrityu ? "" : hi ? `${r.mrityu.degree}वाँ अंश, ${r.mrityu.gap.toFixed(1)}° दूर` : `degree ${r.mrityu.degree}, ${r.mrityu.gap.toFixed(1)}° away`);
  return (
    <section className={busy ? "wb-busy" : ""}>
      <PageHead title={hi ? "विशेष अंश और तारे" : "Special degrees and stars"} sub={hi ? "जन्म के अंश और नक्षत्र जो बातें बताते हैं, एक जगह।" : "What the degrees and stars of the birth say, in one place."}>
        <Switch value={tab} set={setTab} label={hi ? "क्या देखें" : "What to show"} options={[["degree", hi ? "अंश" : "Degrees"], ["star", hi ? "तारे" : "Stars"], ["point", hi ? "स्फुट और सहम" : "Sphutas, sahams"]]} />
        <Csv hi={hi} name={`${client.name} ${hi ? "विशेष अंश" : "special degrees"}`} rows={() => [head, ...BODIES.map((b) => { const r = d.rows[b]; return [bodyName(b, hi), `${sname(r.sign_index, hi)} ${r.dms}`, `${hi ? r.nakshatra.name_hi : r.nakshatra.name} ${r.nakshatra.pada}`, mrityu(r), marks(b, r, hi).map((x) => x[0]).join(", ")]; }),
          [], hi ? ["स्फुट", "राशि और अंश", "नवांश"] : ["Sphuta", "Sign and degree", "Navamsha"], ...Object.entries(d.sphutas).map(([k, p]) => [say(SPHUTA[k], hi), `${sname(p.sign_index, hi)} ${p.dms}`, sname(p.navamsha, hi)]), [], hi ? ["सहम", "राशि और अंश", "भाव"] : ["Saham", "Sign and degree", "House"], ...d.sahams.map((s) => [say(SAHAM[s.id], hi), `${sname(s.sign_index, hi)} ${s.dms}`, s.house])]} />
      </PageHead>
      <Glance hi={hi} lines={specialLines(d, chart, hi)} />
      {tab === "degree" && <>
        <div className="wb-trio">
          <div className="wb-card"><small><Term id="ishtakaal">{hi ? "इष्ट काल" : "Ishta kaal"}</Term></small><b>{ghati(d.ghatis, hi)}</b><span>{hi ? "सूर्योदय से जन्म तक" : "from sunrise to the birth"}</span></div>
          <div className="wb-card"><small><Term id="bhayat">{hi ? "भयात" : "Bhayat"}</Term></small><b>{ghati(d.passed, hi)}</b><span>{hi ? `जन्म नक्षत्र का बीता भाग। भभोग (पूरा नक्षत्र): ${ghati(d.whole, hi)}` : `passed of the birth star. Bhabhog (the whole star): ${ghati(d.whole, hi)}`}</span></div>
          <div className="wb-card"><small><Term id="yogi">{hi ? "योगी और अवयोगी" : "Yogi and avayogi"}</Term></small><b><Dot g={d.yogi.yogi} />{gname(d.yogi.yogi, hi)}, <Dot g={d.yogi.avayogi} />{gname(d.yogi.avayogi, hi)}</b><span>{hi ? `सहयोगी ${gname(d.yogi.sahayogi, hi)}। योग बिंदु ${sname(d.yogi.point.sign_index, hi)} ${degMin(d.yogi.point.longitude)}, ${d.yogi.point.nakshatra.name_hi}` : `Sahayogi ${d.yogi.sahayogi}. Yoga point ${sname(d.yogi.point.sign_index, hi)} ${degMin(d.yogi.point.longitude)}, ${d.yogi.point.nakshatra.name}`}</span></div>
        </div>
        <div className="wb-card"><Table className="lastwraps" head={head} rows={BODIES.map((b) => { const r = d.rows[b], m = r.mrityu; return { key: b, cells: [<Name key="n" b={b} hi={hi} />, place(r), star(r),
          m ? <>{m.inside ? <Tag k="bad">{hi ? "इसी अंश में" : "In this degree"}</Tag> : m.gap < 1.5 && <Tag k="mid">{hi ? "पास है" : "Close"}</Tag>}<span>{mrityu(r)}</span></> : "–", marks(b, r, hi).map(([t, k]) => <Tag key={t} k={k}>{t}</Tag>)] }; })} />
          <p className="wb-hint in">{hi ? "मृत्यु भाग हर राशि का वह अंश है जहाँ ग्रह को कमज़ोर माना जाता है। इससे आयु नहीं देखी जाती।" : "Mrityu bhaga is the degree of a sign where a graha is held to be weak. It says nothing about the length of life."}</p>
        </div>
        <div className="wb-split even wb-gap">
          <section className="wb-card"><header><h2><Word>{hi ? "64वाँ नवांश और 22वाँ द्रेष्काण" : "The 64th navamsha and 22nd drekkana"}</Word></h2></header>
            <Table head={hi ? ["कहाँ से", "64वाँ नवांश", "22वाँ द्रेष्काण"] : ["From", "64th navamsha", "22nd drekkana"]} rows={(["Lagna", "Moon"] as const).map((b) => { const f = d.far[b], cell = (s: number) => <>{sname(s, hi)} <span>{hi ? "स्वामी" : "lord"}</span> <G g={SIGN_LORD[s]} hi={hi} /></>; return { key: b, cells: [<Name key="n" b={b} hi={hi} />, cell(f.navamsha_64), cell(f.drekkana_22)] }; })} />
            <p className="wb-hint in">{hi ? "इन स्वामियों की दशा में और इन राशियों पर शनि, राहु या मंगल के गोचर में सावधानी देखी जाती है।" : "Care is taken in the dashas of these lords, and while Saturn, Rahu or Mars crosses these signs."}</p></section>
          <section className="wb-card"><header><h2><Word>{hi ? "ग्रह युद्ध" : "Planetary war"}</Word></h2></header>
            {d.wars.length ? <Table className="wrap" head={hi ? ["कौन", "दूरी", "अंश में आगे", "उत्तर में"] : ["Between", "Apart", "Ahead in degrees", "Further north"]} rows={d.wars.map((w) => ({ key: w.pair.join(), cells: [<>{w.pair.map((g) => <span key={g} className="wb-g in"><Dot g={g} />{gname(g, hi)}</span>)}</>, degMin(w.gap), gname(w.ahead, hi), gname(w.north, hi)] }))} />
              : <p className="wb-hint in">{hi ? "मंगल, बुध, गुरु, शुक्र और शनि में से कोई दो एक अंश के भीतर नहीं हैं।" : "No two of Mars, Mercury, Jupiter, Venus and Saturn are within a degree of each other."}</p>}
            {d.wars.length > 0 && <p className="wb-hint in">{hi ? "कुछ ग्रंथ अंश में आगे वाले को जीता मानते हैं, कुछ उत्तर वाले को, इसलिए दोनों दिए हैं।" : "Some books call the one ahead in degrees the winner, some the northern one, so both are given."}</p>}</section>
        </div>
        <Badhaks {...{ client, chart, hi }} />
      </>}
      {tab === "star" && <Stars d={d} hi={hi} />}
      {tab === "point" && <>
        <div className="wb-card"><Table head={hi ? ["स्फुट", "राशि और अंश", "नक्षत्र", "नवांश", ""] : ["Sphuta", "Sign and degree", "Nakshatra", "Navamsha", ""]} rows={Object.entries(d.sphutas).map(([k, p]) => {
          const odd = +(p.sign_index % 2 === 0) + +(p.navamsha % 2 === 0), want = k === "beeja" ? odd : 2 - odd;
          return { key: k, cells: [<b key="n">{say(SPHUTA[k], hi)}</b>, place(p), star(p), sname(p.navamsha, hi), k === "beeja" || k === "kshetra" ? <><Tag k={want === 2 ? "good" : want ? "mid" : "bad"}>{want === 2 ? (hi ? "बली" : "Strong") : want ? (hi ? "मध्यम" : "Middling") : hi ? "कमज़ोर" : "Weak"}</Tag><span>{k === "beeja" ? (hi ? "पुरुष की कुंडली में" : "in a man's chart") : hi ? "स्त्री की कुंडली में" : "in a woman's chart"}</span></> : ""] }; })} />
          <p className="wb-hint in">{hi ? "बीज स्फुट विषम राशि और विषम नवांश में बली होता है, क्षेत्र स्फुट सम राशि और सम नवांश में। संतान के विचार में यह एक संकेत है, इलाज की सलाह डॉक्टर की ही चलेगी।" : "Beeja is strong in an odd sign and odd navamsha, Kshetra in even ones. It is one sign among many when children are considered; medical advice is a doctor's."}</p></div>
        <h2 className="wb-sub">{hi ? `जन्म कुंडली के ${d.sahams.length} सहम` : `The ${d.sahams.length} sahams of the birth chart`}</h2>
        <Sahams list={d.sahams} hi={hi} />
        <p className="wb-hint">{d.day ? (hi ? "दिन के जन्म के सूत्र से।" : "By the formulas of a day birth.") : hi ? "रात के जन्म के सूत्र से।" : "By the formulas of a night birth."} {hi ? "साल के सहम वर्षफल में हैं।" : "The year's sahams are in Varshphal."}</p>
      </>}
    </section>
  );
}

/** The badhak sign counted from the lagna and from the Moon, and when the lagna's badhakesh speaks. */
function Badhaks({ client, chart, hi }: { client: Client; chart: ChartData; hi: boolean }) {
  const L = chart.lagna.sign_index, rows = (["Lagna", "Moon"] as const).map((b) => ({ b, ...badhakOf(b === "Lagna" ? L : chart.planets.Moon.sign_index) })), lord = rows[0].lord;
  return (
    <section className="wb-card wb-gap"><header><h2><Word>{hi ? "बाधक भाव और बाधकेश" : "Badhak house and its lord"}</Word></h2></header>
      <Table className="lastwraps" head={hi ? ["कहाँ से", "बाधक राशि", "बाधकेश", "वह कहाँ है", "बाधक राशि में"] : ["From", "Badhak sign", "Badhakesh", "Where it sits", "Grahas in the sign"]} rows={rows.map((r) => { const p = chart.planets[r.lord]; return { key: r.b, cells: [<Name key="n" b={r.b} hi={hi} />,
        <>{sname(r.sign, hi)} <span>{hi ? `यहाँ से भाव ${r.house}` : `house ${r.house} from it`}</span></>, <G key="g" g={r.lord} hi={hi} />, <>{sname(p.sign_index, hi)} <span>{hi ? `भाव ${p.house}` : `house ${p.house}`}</span></>, inside(inHouse(chart, houseFrom(L, r.sign)), hi)] }; })} />
      <h3 className="wb-inhead">{hi ? `बाधकेश ${gname(lord, hi)} का समय` : `The time of ${gname(lord, hi)}, the badhakesh`}</h3>
      <Reasons lines={timeOf(chart, lord, nowAt(chart.tz), client.dob, hi)} />
      <p className="wb-hint in">{hi ? "चर राशि से 11वाँ, स्थिर से 9वाँ और द्विस्वभाव से 7वाँ भाव बाधक है। इससे काम की रुकावट और देरी देखी जाती है, रोग या आयु नहीं।" : "The badhak is the 11th from a movable sign, the 9th from a fixed one and the 7th from a dual one. It tells of hindrance and delay in one's affairs, not of illness or the length of life."}</p>
    </section>
  );
}

function Stars({ d, hi }: { d: SpecialData; hi: boolean }) {
  const [from, setFrom] = useState<"moon" | "lagna">("moon");
  const birth = d.stars[from], on = (where: Record<Graha, number>, n: number) => GRAHAS.filter((g) => where[g] === n);
  return (
    <>
      <div className="wb-key"><Switch value={from} set={setFrom} label={hi ? "कहाँ से गिनें" : "Count from"} options={[["moon", hi ? "चंद्र से" : "From the Moon"], ["lagna", hi ? "लग्न से" : "From the lagna"]]} /></div>
      <h2 className="wb-sub">{hi ? `नौ तारा, ${say(NAKSHATRA[birth], hi)} से` : `The nine taras from ${say(NAKSHATRA[birth], hi)}`}</h2>
      <div className="wb-card"><Table head={hi ? ["तारा", "पहला चक्कर", "दूसरा चक्कर", "तीसरा चक्कर", "जन्म के ग्रह", "आज के ग्रह"] : ["Tara", "First round", "Second round", "Third round", "Birth grahas", "Today's grahas"]} rows={d.stars.taras.map((t, k) => {
        const w = TARA_WORD[t], three = [0, 9, 18].map((n) => (birth + k + n) % 27), all = (where: Record<Graha, number>) => three.flatMap((n) => on(where, n));
        return { key: t, cells: [<Tag key="t" k={w.good === null ? "mid" : w.good ? "good" : "bad"}>{say(w, hi)}</Tag>, ...three.map((n) => say(NAKSHATRA[n], hi)), inside(all(d.stars.natal), hi), inside(all(d.stars.now), hi)] };
      })} /></div>
      <h2 className="wb-sub">{hi ? `${say(NAKSHATRA[birth], hi)} से गिने विशेष नक्षत्र` : `Special stars counted from ${say(NAKSHATRA[birth], hi)}`}</h2>
      <div className="wb-card"><Table head={hi ? ["नाम", "कौन सा", "नक्षत्र", "जन्म के ग्रह", "आज के ग्रह"] : ["Name", "Count", "Nakshatra", "Birth grahas", "Today's grahas"]} rows={d.stars.counted[from].map((c) => {
        const at = (where: Record<Graha, number>) => GRAHAS.filter((g) => to28(where[g]) === c.star28);
        return { key: c.id, cells: [<><b>{say(COUNTED[c.id], hi)}</b> <span>{say(COUNTED[c.id].why, hi)}</span></>, hi ? `${c.count}वाँ` : c.count, <>{say(STAR28[c.star28], hi)}{c.star27 !== null && to28(c.star27) !== c.star28 && <span> ({hi ? `27 की गिनती में ${say(NAKSHATRA[c.star27], hi)}` : `counting 27: ${say(NAKSHATRA[c.star27], hi)}`})</span>}</>, inside(at(d.stars.natal), hi), inside(at(d.stars.now), hi)] };
      })} />
        <p className="wb-hint in">{hi ? "गिनती अभिजित समेत 28 नक्षत्रों की है। जो ग्रंथ 27 गिनते हैं, उनका नक्षत्र कोष्ठक में है। इन पर शनि, राहु, केतु या मंगल का गोचर उस विषय में सावधानी का संकेत है।" : "Counted among 28 stars with Abhijit; where books that count 27 reach another star, it is in brackets. Saturn, Rahu, Ketu or Mars crossing one of them asks for care in its matter."}</p></div>
    </>
  );
}
