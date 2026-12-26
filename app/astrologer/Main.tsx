"use client";
import { useMemo, useState } from "react";
import { pickMessageLang } from "@/lib/hindi-labels";
import type { Pick } from "./Chart";
import { LifeLine } from "./Dasha";
import {
  AVASTHA, birthOf, DRISHTI, fmtDate, fmtMonth, GRAHAS, HERE_TZ, HOUSE_MEANING, KARANA_HI, mod12, nowAt, RELATION, SIGN_LORD, VARA_HI, VARGAS, YOGA_HI,
  type ChartData, type Client, type GocharData, type GocharEvent, type Graha, type Period, type PlanetRow, type SadeSatiData,
} from "./data";
import { spellName, spellOn } from "./SadeSati";
import { useAutosave, useChosen } from "./desk";
import { ayanamsaName } from "./words";
import { ChartCard, Csv, Dot, G, gname, Saved, say, sname, StyleSwitch, Switch, Table, Tag, useTool, type Style } from "./ui";

export function statusOf(p: PlanetRow, hi: boolean): Array<{ t: string; k: "good" | "bad" | "" }> {
  const out: Array<{ t: string; k: "good" | "bad" | "" }> = [];
  if (p.is_exalted) out.push({ t: hi ? "उच्च" : "Exalted", k: "good" });
  if (p.is_debilitated) out.push({ t: hi ? "नीच" : "Debilitated", k: "bad" });
  if (p.is_mool_trikona) out.push({ t: hi ? "मूलत्रिकोण" : "Moolatrikona", k: "good" });
  else if (p.is_own_sign) out.push({ t: hi ? "स्वराशि" : "Own sign", k: "good" });
  if (p.retrograde) out.push({ t: hi ? "वक्री" : "Retro", k: "" });
  if (p.is_combust) out.push({ t: hi ? "अस्त" : "Combust", k: "bad" });
  if (p.is_vargottama) out.push({ t: hi ? "वर्गोत्तम" : "Vargottama", k: "good" });
  return out;
}
export const signsOf = (chart: ChartData) => Object.fromEntries(GRAHAS.map((g) => [g, chart.planets[g].sign_index])) as Record<Graha, number>;
export const degreesOf = (chart: ChartData) => ({ Lagna: chart.lagna.degrees, ...Object.fromEntries(GRAHAS.map((g) => [g, chart.planets[g].degrees])) });
export const retroOf = (chart: ChartData) => Object.fromEntries(GRAHAS.map((g) => [g, chart.planets[g].retrograde]));
/** Birth day in words, for the masthead and the report. */
export function panchangFacts(chart: ChartData, hi: boolean, ayanamsa: string): Array<[string, string]> {
  const p = chart.panchang;
  return hi ? [
    ["मास", `${p.masa.name_hi} ${p.tithi.paksha === "Krishna" ? "कृष्ण" : "शुक्ल"}`], ["तिथि", p.tithi.name_hi], ["वार", VARA_HI[p.vara.name] ?? p.vara.name], ["योग", YOGA_HI[p.yoga.name] ?? p.yoga.name], ["करण", KARANA_HI[p.karana.name] ?? p.karana.name],
    ["सूर्योदय", p.sun_rise], ["सूर्यास्त", p.sun_set], ["अयनांश", `${ayanamsa} ${chart.ayanamsa.toFixed(2)}°`],
  ] : [["Masa", `${p.masa.name} ${p.tithi.paksha}`], ["Tithi", p.tithi.name], ["Day", p.vara.name], ["Yoga", p.yoga.name], ["Karana", p.karana.name], ["Sunrise", p.sun_rise], ["Sunset", p.sun_set], ["Ayanamsa", `${ayanamsa} ${chart.ayanamsa.toFixed(2)}°`]];
}

const ORD = ["", "पहले", "दूसरे", "तीसरे", "चौथे", "पाँचवें", "छठे", "सातवें", "आठवें", "नौवें", "दसवें", "ग्यारहवें", "बारहवें"];
/** The second chart beside the birth chart: any varga, or the birth chart counted another way. */
const VIEWS = [{ id: "chalit", hi: "चलित", en: "Chalit" }, { id: "moon", hi: "चंद्र कुंडली", en: "Moon chart" }, { id: "sun", hi: "सूर्य कुंडली", en: "Sun chart" }];
function secondChart(chart: ChartData, id: string) {
  const signs = signsOf(chart), L = chart.lagna.sign_index;
  if (id === "chalit") return { lagna: L, signs: Object.fromEntries(GRAHAS.map((g) => [g, mod12(L + chart.planets[g].chalit - 1)])) as Record<Graha, number> };
  if (id === "moon" || id === "sun") return { lagna: chart.planets[id === "moon" ? "Moon" : "Sun"].sign_index, signs };
  return { lagna: chart.vargas[id].lagna, signs: chart.vargas[id].planets };
}

interface Props {
  chart: ChartData; client: Client; hi: boolean; style: Style; setStyle: (s: Style) => void; second: string; setSecond: (v: string) => void;
  pick: Pick; setPick: (p: Pick) => void; note: ((t: string) => Promise<unknown>) | null; dasha: React.ReactNode; go: (tool: string) => void; openMaha: (p: Period) => void; maha?: Period;
}
export default function Main({ chart, client, hi, style, setStyle, second, setSecond, pick, setPick, note, dasha, go, openMaha, maha }: Props) {
  const lag = chart.lagna, moon = chart.planets.Moon, { options } = useChosen();
  const signs = useMemo(() => signsOf(chart), [chart]), degrees = useMemo(() => degreesOf(chart), [chart]), retro = useMemo(() => retroOf(chart), [chart]);
  const varga = VARGAS.find((v) => v.id === second), view = VIEWS.find((v) => v.id === second), other = secondChart(chart, second);
  const three: Array<[string, string, string]> = [
    [hi ? "लग्न" : "Lagna", sname(lag.sign_index, hi), lag.dms], [hi ? "चंद्र राशि" : "Moon sign", sname(moon.sign_index, hi), moon.dms],
    [hi ? "जन्म नक्षत्र" : "Nakshatra", hi ? moon.nakshatra.name_hi : moon.nakshatra.name, `${hi ? "पद" : "pada"} ${moon.nakshatra.pada}, ${hi ? "स्वामी" : "lord"} ${gname(moon.nakshatra.lord, hi)}`],
  ];
  return (
    <div className="wb-home">
      <section className="wb-mast">
        <div className="wb-who"><h1>{client.name}</h1><p>{fmtDate(client.dob, hi)}, {client.tob}<br />{client.place}</p></div>
        <dl className="wb-three">{three.map(([k, v, s]) => <div key={k}><dt>{k}</dt><dd>{v}</dd><small>{s}</small></div>)}</dl>
        <dl className="wb-facts">{panchangFacts(chart, hi, ayanamsaName(options, hi)).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <LifeLine chart={chart} dob={client.dob} hi={hi} at={nowAt(chart.tz)} isNow chosen={maha} open={openMaha} />
      </section>
      <ChartCard className="first" title={hi ? "लग्न कुंडली" : "Birth chart"} extra={<StyleSwitch {...{ hi, style, setStyle }} />} client={client} lagna={lag.sign_index} signs={signs} degrees={degrees} retro={retro} style={style} hi={hi} pick={pick} onPick={setPick} showDrishti frame label={hi ? "लग्न कुंडली" : "Birth chart"} />
      <ChartCard className="second" title={view ? say(view, hi) : say(varga!, hi)} client={client} style={style} hi={hi} pick={pick && "graha" in pick ? pick : null} onPick={setPick} frame lagna={other.lagna} signs={other.signs} label={view ? say(view, hi) : say(varga!, hi)} extra={
        <select value={second} onChange={(e) => setSecond(e.target.value)} aria-label={hi ? "दूसरी कुंडली चुनें" : "Choose the second chart"}>
          <optgroup label={hi ? "जन्म कुंडली, दूसरी तरह से" : "The birth chart another way"}>{VIEWS.map((v) => <option key={v.id} value={v.id}>{say(v, hi)}</option>)}</optgroup>
          <optgroup label={hi ? "वर्ग" : "Vargas"}>{VARGAS.filter((v) => v.id !== "D1").map((v) => <option key={v.id} value={v.id}>{v.id.replace("D", "D-")} {say(v, hi)}, {hi ? v.forHi : v.forEn}</option>)}</optgroup>
        </select>} />
      <Told chart={chart} pick={pick} hi={hi} clear={() => setPick(null)} />
      <Grahas chart={chart} client={client} hi={hi} pick={pick} setPick={setPick} go={go} />
      <div className="wb-side">
        <Today client={client} chart={chart} hi={hi} go={go} />
        {dasha}
        <Note key={`note-${client.id}`} text={client.note} save={note} hi={hi} />
      </div>
    </div>
  );
}

/** How the slow grahas stand over this chart today, and what changes next. */
function Today({ client, chart, hi, go }: { client: Client; chart: ChartData; hi: boolean; go: (t: string) => void }) {
  const tz = HERE_TZ(), [at] = useState(() => nowAt(tz).slice(0, 14) + "00");
  const birth = birthOf(client);
  const sky = useTool<GocharData>("gochar", { birth, at, at_tz: tz, months: 12 }), sat = useTool<SadeSatiData>("sadesati", birth);
  if (!sky.data || !sat.data || sky.busy || sat.busy) return <section className="wb-card wb-today"><header><h2>{hi ? "आज" : "Today"}</h2></header><p className="wb-empty">{sky.error || sat.error ? pickMessageLang(sky.error || sat.error, hi) : (hi ? "हिसाब हो रहा है" : "Working it out")}</p></section>;
  const { spell, next } = spellOn(sat.data, at), p = sky.data.planets;
  const row = (g: Graha) => <li key={g}><G g={g} hi={hi} /><span>{hi ? `${ORD[p[g].from_lagna]} भाव में, ${sname(p[g].sign_index, hi)}` : `house ${p[g].from_lagna}, ${sname(p[g].sign_index, hi)}`}{p[g].retrograde && g !== "Rahu" ? (hi ? ", वक्री" : ", retro") : ""}</span><small>{p[g].leaves ? (hi ? `${fmtDate(p[g].leaves!, hi)} तक` : `until ${fmtDate(p[g].leaves!, hi)}`) : ""}</small></li>;
  const big = sky.data.events.filter((e: GocharEvent) => e.kind === "sign" && ["Saturn", "Jupiter", "Rahu"].includes(e.planet)).slice(0, 2);
  return (
    <section className="wb-card wb-today">
      <header><h2>{hi ? "आज" : "Today"} <small>{fmtDate(at, hi)}</small></h2><button type="button" className="wb-link" onClick={() => go("gochar")}>{hi ? "पूरा गोचर" : "All transits"}</button></header>
      <button type="button" className={`wb-shani ${spell ? (spell.name === "sadesati" ? "sade" : "dhai") : "free"}`} onClick={() => go("sadesati")}>
        <b>{spell ? (hi ? `${spellName(spell, hi)} चल रही है` : `${spellName(spell, hi)} is running`) : hi ? "साढ़े साती या ढैया नहीं है" : "No Sade Sati or Dhaiya"}</b>
        <span>{spell ? (hi ? `${fmtMonth(spell.end, hi)} तक` : `until ${fmtMonth(spell.end, hi)}`) : next ? (hi ? `अगली ${spellName(next, hi)}: ${fmtMonth(next.start, hi)}` : `Next: ${spellName(next, hi)}, ${fmtMonth(next.start, hi)}`) : ""}</span>
      </button>
      <ul>{(["Jupiter", "Saturn", "Rahu"] as Graha[]).map(row)}</ul>
      {big.length > 0 && <p className="wb-hint in">{hi ? "अगला बड़ा बदलाव: " : "Next big change: "}{big.map((e) => (hi ? `${fmtDate(e.at, hi)} को ${gname(e.planet, hi)} ${sname(e.sign_index, hi)} में, भाव ${mod12(e.sign_index - chart.lagna.sign_index) + 1}` : `${gname(e.planet, hi)} into ${sname(e.sign_index, hi)} on ${fmtDate(e.at, hi)}, house ${mod12(e.sign_index - chart.lagna.sign_index) + 1}`)).join("; ")}{hi ? "।" : "."}</p>}
    </section>
  );
}

/** One sentence about whatever is chosen: this is what makes the two charts and the table one tool. */
function Told({ chart, pick, hi, clear }: { chart: ChartData; pick: Pick; hi: boolean; clear: () => void }) {
  const L = chart.lagna.sign_index, nm = (g: Graha) => gname(g, hi), none = hi ? "कोई नहीं" : "none";
  if (!pick) return <p className="wb-told idle">{hi ? "किसी ग्रह या भाव को दबाएँ: उसकी दृष्टि और स्वामित्व कुंडली में दिखेगा।" : "Press a graha or a house to see its aspects and lordship in the chart."}</p>;
  let title: React.ReactNode, parts: Array<[string, string]>;
  if ("graha" in pick) {
    const g = pick.graha, p = chart.planets[g], k = chart.karakas[g];
    const rules = SIGN_LORD.flatMap((l, s) => (l === g ? [mod12(s - L) + 1] : [])).sort((a, b) => a - b), with_ = GRAHAS.filter((x) => x !== g && chart.planets[x].house === p.house);
    title = <><Dot g={g} />{nm(g)}</>;
    parts = [
      [hi ? "बैठा है" : "Sits in", hi ? `भाव ${p.house}, ${sname(p.sign_index, hi)}` : `house ${p.house}, ${sname(p.sign_index, hi)}`],
      ...(rules.length ? [[hi ? "स्वामी" : "Rules", (hi ? "भाव " : "house ") + rules.join(", ")] as [string, string]] : []),
      ...(with_.length ? [[hi ? "साथ" : "With", with_.map(nm).join(", ")] as [string, string]] : []),
      [hi ? "दृष्टि" : "Aspects", (hi ? "भाव " : "house ") + DRISHTI[g].map((n) => mod12(p.house + n - 2) + 1).join(", ")],
      ...(k ? [[hi ? "जैमिनी" : "Jaimini", say(k, hi)] as [string, string]] : []),
    ];
  } else {
    const h = pick.house, lord = SIGN_LORD[mod12(L + h - 1)];
    title = hi ? `भाव ${h}` : `House ${h}`;
    parts = [
      [hi ? "विषय" : "About", say(HOUSE_MEANING[h - 1], hi)], [hi ? "स्वामी" : "Lord", hi ? `${nm(lord)}, भाव ${chart.planets[lord].house} में` : `${nm(lord)}, in house ${chart.planets[lord].house}`],
      [hi ? "ग्रह" : "Grahas", GRAHAS.filter((g) => chart.planets[g].house === h).map(nm).join(", ") || none],
      [hi ? "दृष्टि डालते हैं" : "Aspected by", GRAHAS.filter((g) => DRISHTI[g].some((n) => mod12(chart.planets[g].house + n - 2) + 1 === h)).map(nm).join(", ") || none],
    ];
  }
  return (
    <div className="wb-told" aria-live="polite">
      <b>{title}</b>{parts.map(([k, v]) => <span key={k}><small>{k}</small>{v}</span>)}
      <button type="button" className="wb-link" onClick={clear}>{hi ? "हटाएँ" : "Clear"}</button>
    </div>
  );
}

function Grahas({ chart, client, hi, pick, setPick, go }: { chart: ChartData; client: Client; hi: boolean; pick: Pick; setPick: (p: Pick) => void; go: (t: string) => void }) {
  const [tab, setTab] = useState<"graha" | "state" | "points" | "bhava" | "friends">("graha");
  const lag = chart.lagna, on = pick && "graha" in pick ? pick.graha : null;
  const press = (k: string) => k !== "Lagna" && setPick(on === k ? null : { graha: k as Graha });
  const nak = (n: { name: string; name_hi: string; pada: number }) => <>{hi ? n.name_hi : n.name} <span>{n.pada}</span></>;
  const word = (k: string) => (AVASTHA[k] ? say(AVASTHA[k], hi) : k);
  const navNote = chart.vargas.D9;
  const csv = () => [hi ? ["ग्रह", "राशि", "अंश", "नक्षत्र", "पद", "नक्षत्र स्वामी", "भाव", "चलित भाव", "नवांश", "स्थिति", "आयु अवस्था", "जाग्रत आदि", "दीप्त आदि", "शयन आदि"] : ["Graha", "Sign", "Degree", "Nakshatra", "Pada", "Star lord", "House", "Chalit", "Navamsha", "State", "Age", "Alertness", "Mood", "Activity"],
    [hi ? "लग्न" : "Lagna", sname(lag.sign_index, hi), lag.dms, hi ? lag.nakshatra.name_hi : lag.nakshatra.name, lag.nakshatra.pada, gname(lag.nakshatra.lord, hi), 1, 1, sname(navNote.lagna, hi)],
    ...GRAHAS.map((g) => { const p = chart.planets[g], a = p.avastha; return [gname(g, hi), sname(p.sign_index, hi), p.dms, hi ? p.nakshatra.name_hi : p.nakshatra.name, p.nakshatra.pada, gname(p.nakshatra.lord, hi), p.house, p.chalit, sname(navNote.planets[g], hi), statusOf(p, hi).map((s) => s.t).join(", "), word(a.age), word(a.alertness), word(a.mood), word(a.activity)]; }),
    ...chart.points.map((p) => [hi ? p.hi : p.en, sname(p.sign_index, hi), p.dms, hi ? p.nakshatra.name_hi : p.nakshatra.name, p.nakshatra.pada, gname(p.nakshatra.lord, hi), p.house])];
  return (
    <section className="wb-card wb-grahas">
      <header><Switch value={tab} set={setTab} label={hi ? "सारणी" : "Table"} options={[["graha", hi ? "ग्रह" : "Grahas"], ["state", hi ? "अवस्था" : "Avasthas"], ["points", hi ? "विशेष लग्न, उपग्रह" : "Special points"], ["bhava", hi ? "भाव" : "Bhavas"], ["friends", hi ? "मैत्री" : "Friendship"]]} /><Csv hi={hi} name={`${client.name} ${hi ? "ग्रह" : "grahas"}`} rows={csv} /></header>
      {tab === "graha" && <Table className="nine" on={on} press={press} head={hi ? ["ग्रह", "राशि और अंश", "नक्षत्र और पद", "नक्षत्र स्वामी", "भाव", "नवांश", "स्थिति"] : ["Graha", "Sign and degree", "Nakshatra", "Star lord", "House", "Navamsha", "State"]} rows={[
        { key: "Lagna", cells: [<span key="l" className="wb-g"><i className="wb-dot lag" />{hi ? "लग्न" : "Lagna"}</span>, <>{sname(lag.sign_index, hi)} <span>{lag.dms}</span></>, nak(lag.nakshatra), gname(lag.nakshatra.lord, hi), 1, sname(navNote.lagna, hi), ""] },
        ...GRAHAS.map((g) => { const p = chart.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, <>{sname(p.sign_index, hi)} <span>{p.dms}</span></>, nak(p.nakshatra), gname(p.nakshatra.lord, hi), p.house, sname(navNote.planets[g], hi), statusOf(p, hi).map((s) => <Tag key={s.t} k={s.k}>{s.t}</Tag>)] }; }),
      ]} />}
      {tab === "state" && <Table on={on} press={press} head={hi ? ["ग्रह", "आयु से", "चेतना", "भाव दशा", "शयन आदि", "चलित भाव", "एक दिन की चाल", "शर"] : ["Graha", "By age", "Alertness", "Mood", "Activity", "Chalit", "Speed a day", "Latitude"]} rows={GRAHAS.map((g) => { const p = chart.planets[g], a = p.avastha; return { key: g, cells: [<G key="g" g={g} hi={hi} />, word(a.age), word(a.alertness), word(a.mood), word(a.activity), p.chalit === p.house ? p.chalit : <Tag key="c" k="mid">{p.chalit}</Tag>, `${p.speed.toFixed(3)}°`, `${p.latitude.toFixed(2)}°`] }; })} />}
      {tab === "points" && <Table head={hi ? ["बिंदु", "राशि और अंश", "नक्षत्र और पद", "नक्षत्र स्वामी", "भाव"] : ["Point", "Sign and degree", "Nakshatra", "Star lord", "House"]} rows={chart.points.map((p) => ({ key: p.id, cells: [<><b>{hi ? p.hi : p.en}</b> <span>{p.kind === "upagraha" ? (hi ? "उपग्रह" : "upagraha") : ""}</span></>, <>{sname(p.sign_index, hi)} <span>{p.dms}</span></>, nak(p.nakshatra), gname(p.nakshatra.lord, hi), p.house] }))} />}
      {tab === "bhava" && <><Table head={hi ? ["भाव", "आरंभ", "मध्य", "अंत", "चलित में ग्रह"] : ["Bhava", "Begins", "Middle", "Ends", "Grahas in the chalit"]} rows={chart.bhavas.rows.map((b, i) => { const at = (x: { sign_index: number; dms: string }) => <>{sname(x.sign_index, hi)} <span>{x.dms}</span></>; return { key: String(i), cells: [i + 1, at(b.start), at(b.middle), at(b.end), GRAHAS.filter((g) => chart.planets[g].chalit === i + 1).map((g) => <span key={g} className="wb-g in"><Dot g={g} />{gname(g, hi)}</span>)] }; })} />
        <p className="wb-hint in">{({ equal: hi ? "समान भाव: लग्न का अंश पहले भाव के बीच में, हर भाव 30° का।" : "Equal houses: the lagna's degree in the middle of the first, each 30° wide.", sripati: hi ? "श्रीपति पद्धति: लग्न और दशम के बीच के हिस्से तीन-तीन में बाँटकर।" : "Sripati: the arcs between the lagna and the mid-heaven cut in three.", placidus: hi ? "प्लेसिडस: भाव अपने आरंभ से शुरू होता है।" : "Placidus: each bhava begins at its cusp." })[chart.bhavas.system]} <button type="button" className="wb-link" onClick={() => go("settings")}>{hi ? "पद्धति बदलें" : "Change the system"}</button></p></>}
      {tab === "friends" && <><Table className="friends" head={["", ...GRAHAS.map((g) => <G key={g} g={g} hi={hi} />)]} rows={GRAHAS.filter((g) => chart.friendship[g]).map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, ...GRAHAS.map((x) => { const f = chart.friendship[g]?.[x]; return f ? <i key={x} className={`wb-rel ${f.compound}`}>{say(RELATION[f.compound], hi)}</i> : <span key={x}>–</span>; })] }))} /><p className="wb-hint in">{hi ? "पंचधा मैत्री: बाईं ओर का ग्रह ऊपर वाले को कैसे देखता है।" : "Fivefold friendship: how the graha on the left regards the one above."}</p></>}
    </section>
  );
}

/** `save` is null for the example charts: they are not saved, so neither are notes on them. */
function Note({ text, save, hi }: { text: string; save: ((t: string) => Promise<unknown>) | null; hi: boolean }) {
  const { state, push, flush } = useAutosave<string>((t) => save?.(t) ?? Promise.resolve());
  return (
    <section className="wb-card wb-note">
      <header><h2>{hi ? "मेरे नोट" : "My notes"}</h2><Saved {...{ state, hi }} retry={flush} /></header>
      <textarea defaultValue={text} rows={4} maxLength={5000} readOnly={!save} onChange={(e) => push(e.target.value)} onBlur={flush} aria-label={hi ? "मेरे नोट" : "My notes"}
        placeholder={save ? (hi ? "इस कुंडली के बारे में लिखें" : "Write about this chart") : hi ? "यह उदाहरण है। अपनी कुंडली सेव करके उसके नोट यहाँ लिखें।" : "This is an example. Save your own chart to write notes about it here."} />
    </section>
  );
}
