"use client";
import { useMemo, useState } from "react";
import { pickMessageLang } from "@/lib/hindi-labels";
import GrahaCard from "./GrahaCard";
import type { Pick } from "./Chart";
import { DashaNow, LifeLine } from "./Dasha";
import {
  AVASTHA, birthOf, fmtDate, fmtMonth, GRAHAS, HERE_TZ, isLmt, KARANA_HI, mod12, nowAt, RELATION, VARA_HI, VARGAS, YOGA_HI,
  type ChartData, type Client, type GocharData, type GocharEvent, type Graha, type Period, type PlanetRow, type SadeSatiData,
} from "./data";
import { spellName, spellOn } from "./SadeSati";
import { useAutosave, useChosen } from "./desk";
import { mainLines } from "./glance";
import { dashaAt, houseFrom, ORD } from "./read";
import DeskIcon from "./DeskIcon";
import { ayanamsaName, tithi } from "./words";
import { MATTERS } from "./topics";
import { Term, useHelp, Word } from "./Term";
import OnPage from "./OnPage";
import { baseOf, turned, turnLines, turnName, type Turn } from "./turn";
import TurnBar from "./TurnBar";
import { ChartCard, Csv, Dot, Fit, G, Glance, gname, Saved, say, sname, StyleSwitch, Switch, Table, Tag, useAnswer, useTool, type Style } from "./ui";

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
  const p = chart.panchang, by = chart.limb_lords, of = (name: string, g: Graha | null) => (g ? `${name} (${gname(g, hi)})` : name);
  return hi ? [
    ["मास", `${p.masa.adhika ? "अधिक " : ""}${p.masa.name_hi} ${p.tithi.paksha === "Krishna" ? "कृष्ण" : "शुक्ल"}`], ["तिथि", of(p.tithi.name_hi, by.tithi)], ["वार", VARA_HI[p.vara.name] ?? p.vara.name], ["योग", of(YOGA_HI[p.yoga.name] ?? p.yoga.name, by.yoga)], ["करण", of(KARANA_HI[p.karana.name] ?? p.karana.name, by.karana)], ["होरा", gname(by.hora, hi)],
    ["सूर्योदय", p.sun_rise], ["सूर्यास्त", p.sun_set], ["अयनांश", `${ayanamsa} ${chart.ayanamsa.toFixed(2)}°`],
  ] : [["Masa", `${p.masa.adhika ? "Adhika " : ""}${p.masa.name} ${p.tithi.paksha}`], ["Tithi", of(tithi(p.tithi.number - 1).en, by.tithi)], ["Day", p.vara.name], ["Yoga", of(p.yoga.name, by.yoga)], ["Karana", of(p.karana.name, by.karana)], ["Hora", gname(by.hora, hi)], ["Sunrise", p.sun_rise], ["Sunset", p.sun_set], ["Ayanamsa", `${ayanamsa} ${chart.ayanamsa.toFixed(2)}°`]];
}

/** The cards of the facts above, in their order. */
const FACT_TERM = ["masa", "tithi", "vara", "yoga27", "karana", "horalord", "sunrise", "", "ayanamsa"];
/** The second chart beside the birth chart: any varga, or the birth chart counted another way. */
const VIEWS = [{ id: "chalit", hi: "चलित", en: "Chalit" }, { id: "moon", hi: "चंद्र कुंडली", en: "Moon chart" }, { id: "sun", hi: "सूर्य कुंडली", en: "Sun chart" }];
function secondChart(chart: ChartData, id: string): { lagna: number; asc?: number; signs: Record<Graha, number> } {
  const signs = signsOf(chart), L = chart.lagna.sign_index;
  if (id === "chalit") return { lagna: L, signs: Object.fromEntries(GRAHAS.map((g) => [g, mod12(L + chart.planets[g].chalit - 1)])) as Record<Graha, number> };
  if (id === "moon" || id === "sun") return { lagna: chart.planets[id === "moon" ? "Moon" : "Sun"].sign_index, asc: L, signs };
  return { lagna: chart.vargas[id].lagna, signs: chart.vargas[id].planets };
}

interface Props {
  chart: ChartData; client: Client; hi: boolean; style: Style; setStyle: (s: Style) => void; second: string; setSecond: (v: string) => void;
  pick: Pick; setPick: (p: Pick) => void; turn: Turn; setTurn: (t: Turn) => void; note: ((t: string) => Promise<unknown>) | null; dasha: React.ReactNode; go: (tool: string, aim?: string) => void; find: () => void; openMaha: (p: Period) => void; openAntar: (maha: Period, antar: Period) => void; maha?: Period; edit: (() => void) | null;
}
const vargaText = (v: (typeof VARGAS)[number], hi: boolean) => `${v.id.replace("D", "D-")} ${say(v, hi)}, ${hi ? v.forHi : v.forEn}`;
export default function Main({ chart, client, hi, style, setStyle, second, setSecond, pick, setPick, turn, setTurn, note, dasha, go, find, openMaha, openAntar, maha, edit }: Props) {
  const { glance } = useHelp(), bal = useAnswer("bal", client, glance), yoga = useAnswer("yoga", client, glance);
  const lag = chart.lagna, moon = chart.planets.Moon, { options } = useChosen();
  const signs = useMemo(() => signsOf(chart), [chart]), degrees = useMemo(() => degreesOf(chart), [chart]), retro = useMemo(() => retroOf(chart), [chart]);
  const varga = VARGAS.find((v) => v.id === second), view = VIEWS.find((v) => v.id === second), other = secondChart(chart, second);
  const now = useMemo(() => turned(chart, turn), [chart, turn]), said = turn ? turnName(turn, hi) : undefined;
  const three: Array<[string, string, string]> = [
    [hi ? "लग्न" : "Lagna", sname(lag.sign_index, hi), lag.dms], [hi ? "चंद्र राशि" : "Moon sign", sname(moon.sign_index, hi), moon.dms],
    [hi ? "जन्म नक्षत्र" : "Nakshatra", hi ? moon.nakshatra.name_hi : moon.nakshatra.name, `${hi ? "पद" : "pada"} ${moon.nakshatra.pada}, ${hi ? "स्वामी" : "lord"} ${gname(moon.nakshatra.lord, hi)}`],
  ];
  const facts = <dl className="wb-facts">{panchangFacts(chart, hi, ayanamsaName(options, hi)).map(([k, v], i) => <div key={k}><dt><Term id={FACT_TERM[i]}>{k}</Term></dt><dd>{v}</dd></div>)}</dl>;
  /** Under a chart sent on WhatsApp: the three first facts and the running dasha. */
  const tells = () => {
    const { maha, antar } = dashaAt(chart, nowAt(chart.tz)), nak = `${hi ? moon.nakshatra.name_hi : moon.nakshatra.name} ${moon.nakshatra.pada}`;
    const first = hi ? `लग्न ${sname(lag.sign_index, hi)}, चंद्र राशि ${sname(moon.sign_index, hi)}, जन्म नक्षत्र ${nak}` : `Lagna ${sname(lag.sign_index, hi)}, Moon sign ${sname(moon.sign_index, hi)}, birth star ${nak}`;
    return maha && antar ? `${first}\n${hi ? `अभी की दशा: ${gname(maha.lord, hi)} में ${gname(antar.lord, hi)}, ${fmtDate(antar.end_time, hi)} तक` : `Running dasha: ${antar.lord} in ${maha.lord}, until ${fmtDate(antar.end_time, hi)}`}` : first;
  };
  const run = dashaAt(chart, nowAt(chart.tz)), life = <LifeLine chart={chart} dob={client.dob} hi={hi} at={nowAt(chart.tz)} isNow chosen={maha} open={openMaha} />;
  const born = <p>{fmtDate(client.dob, hi)}, {client.tob}{isLmt(client) && <> <Term id="lmt">{hi ? "स्थानीय समय" : "local mean time"}</Term></>}<br />{client.place}</p>;
  const mend = edit && <button type="button" className="wb-mend" aria-haspopup="dialog" onClick={edit}><DeskIcon name="edit" size={17} />{hi ? "जानकारी बदलें" : "Edit details"}</button>;
  return (
    <div className="wb-home">
      <section className="wb-mast">
        <div className="wb-who"><h1>{client.name}</h1>{born}{mend}</div>
        <dl className="wb-three">{three.map(([k, v, s]) => <div key={k}><dt><Word>{k}</Word></dt><dd>{v}</dd><small>{s}</small></div>)}
          {run.maha && run.antar && <div className="wb-wideonly"><dt>{hi ? "अभी की दशा" : "Running dasha"}</dt><dd>{gname(run.maha.lord, hi)} – {gname(run.antar.lord, hi)}</dd><small>{hi ? `${fmtDate(run.antar.end_time, hi)} तक` : `until ${fmtDate(run.antar.end_time, hi)}`}</small></div>}</dl>
        {facts}
        <div className="wb-phoneonly"><DashaNow key={client.id} {...{ chart, hi }} dob={client.dob} open={openAntar} all={() => go("dasha")} /></div>
      </section>
      <ChartCard className="first" title={turn ? `${hi ? "कुंडली, " : ""}${said}` : hi ? "लग्न कुंडली" : "Birth chart"} extra={<StyleSwitch {...{ hi, style, setStyle }} />} client={client} lagna={now.lagna.sign_index} asc={turn ? lag.sign_index : undefined} signs={signs} degrees={degrees} retro={retro} style={style} hi={hi} pick={pick} onPick={setPick} showDrishti frame label={hi ? "लग्न कुंडली" : "Birth chart"} tells={tells()} />
      <ChartCard className="second" title={view ? say(view, hi) : say(varga!, hi)} client={client} style={style} hi={hi} pick={pick && "graha" in pick ? pick : null} onPick={setPick} frame note={said} lagna={baseOf(other.lagna, other.signs, turn)} asc={turn ? other.asc ?? other.lagna : other.asc} signs={other.signs} label={view ? say(view, hi) : say(varga!, hi)} extra={
        <span className="wb-one"><span aria-hidden="true"><Fit words={view ? [say(view, hi)] : [vargaText(varga!, hi), `${varga!.id.replace("D", "D-")} ${say(varga!, hi)}`, varga!.id.replace("D", "D-")]} size={14} /></span><select value={second} onChange={(e) => setSecond(e.target.value)} aria-label={hi ? "दूसरी कुंडली चुनें" : "Choose the second chart"}>
          <optgroup label={hi ? "जन्म कुंडली, दूसरी तरह से" : "The birth chart another way"}>{VIEWS.map((v) => <option key={v.id} value={v.id}>{say(v, hi)}</option>)}</optgroup>
          <optgroup label={hi ? "वर्ग" : "Vargas"}>{VARGAS.filter((v) => v.id !== "D1").map((v) => <option key={v.id} value={v.id}>{vargaText(v, hi)}</option>)}</optgroup>
        </select></span>} />
      <div className="wb-side">
        <GrahaCard {...{ pick, client, hi, go, turn }} chart={now} take={(t) => { setTurn(t); document.querySelector(".wb-charts.first")?.scrollIntoView({ block: "start" }); }} clear={() => setPick(null)} idle={hi ? "कुंडली या टेबल में किसी ग्रह या भाव को दबाएँ: उसका पूरा हाल यहाँ खुलेगा।" : "Press a graha or a house in the chart or the table: all about it opens here."} />
        <Today client={client} chart={now} hi={hi} go={go} />
        {dasha}
        <Note key={`note-${client.id}`} text={client.note} save={note} hi={hi} />
      </div>
      <OnPage hi={hi} className="wb-phoneonly" />
      <TurnBar {...{ turn, hi }} set={setTurn} look={{ style, setStyle }} />
      <Glance hi={hi} error={bal.error || yoga.error} lines={turn ? turnLines(now, nowAt(chart.tz), hi) : bal.data && yoga.data && !bal.busy && !yoga.busy ? mainLines(chart, bal.data, yoga.data, nowAt(chart.tz), hi) : null} />
      <div className="wb-chips wb-ask wb-asks" role="group" aria-label={hi ? "सवाल से देखें" : "Ask by question"}><button type="button" className="find" onClick={find}>{hi ? "खोजें" : "Search"}</button><span>{hi ? "सवाल से देखें:" : "Ask by question:"}</span>{MATTERS.map((m) => <button key={m.id} type="button" onClick={() => go("topic", m.id)}>{say(m, hi)}</button>)}</div>
      <section className="wb-card wb-lifecard wb-wideonly"><header><h2>{hi ? "पूरे जीवन की महादशाएँ" : "The mahadashas of the whole life"} <small>{hi ? "किसी को दबाकर उसकी अंतर्दशाएँ खोलें" : "Press one for its antardashas"}</small></h2></header>{life}</section>
      {/* on a phone the top of the page holds only what is read first; the rest of the birth stands here */}
      <section className="wb-card wb-birth wb-phoneonly"><header><h2>{hi ? "जन्म का पंचांग" : "The birth panchang"}</h2></header><div><b>{client.name}</b>{born}{mend}</div>{facts}</section>
      <Grahas {...{ chart, client, hi, pick, setPick, go }} base={now.lagna.sign_index} said={said} />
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
  const at_ = (s: number) => houseFrom(chart.lagna.sign_index, s);
  const row = (g: Graha) => <li key={g}><G g={g} hi={hi} /><span>{hi ? `${ORD[at_(p[g].sign_index)]} भाव में, ${sname(p[g].sign_index, hi)}` : `house ${at_(p[g].sign_index)}, ${sname(p[g].sign_index, hi)}`}{p[g].retrograde && g !== "Rahu" ? (hi ? ", वक्री" : ", retro") : ""}</span><small>{p[g].leaves ? (hi ? `${fmtDate(p[g].leaves!, hi)} तक` : `until ${fmtDate(p[g].leaves!, hi)}`) : ""}</small></li>;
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

/** `base`: the sign the houses are counted from; `said`: how, when it is not the birth lagna. */
function Grahas({ chart, client, hi, pick, setPick, go, base, said }: { base: number; said?: string; chart: ChartData; client: Client; hi: boolean; pick: Pick; setPick: (p: Pick) => void; go: (t: string) => void }) {
  const [tab, setTab] = useState<"graha" | "state" | "points" | "bhava" | "friends">("graha");
  const lag = chart.lagna, own = houseFrom(base, lag.sign_index), on = !pick ? null : "graha" in pick ? pick.graha : pick.house === own ? "Lagna" : null, bhava = said ?? (hi ? "भाव" : "House"), Bhava = said ? <Term key="h" id="turn">{said}</Term> : bhava;
  const press = (k: string) => setPick(on === k ? null : k === "Lagna" ? { house: own } : { graha: k as Graha });
  const nak = (n: { name: string; name_hi: string; pada: number; lord: Graha }) => <>{hi ? n.name_hi : n.name} <span>{n.pada}</span> <span className="wb-lordof">{hi ? "स्वामी" : "lord"} {gname(n.lord, hi)}</span></>;
  const word = (k: string) => (AVASTHA[k] ? say(AVASTHA[k], hi) : k);
  const navNote = chart.vargas.D9;
  const csv = () => [hi ? ["ग्रह", "राशि", "अंश", "नक्षत्र", "पद", "नक्षत्र स्वामी", bhava, "चलित भाव", "नवांश", "स्थिति", "आयु अवस्था", "जाग्रत आदि", "दीप्त आदि", "शयन आदि"] : ["Graha", "Sign", "Degree", "Nakshatra", "Pada", "Star lord", bhava, "Chalit", "Navamsha", "State", "Age", "Alertness", "Mood", "Activity"],
    [hi ? "लग्न" : "Lagna", sname(lag.sign_index, hi), lag.dms, hi ? lag.nakshatra.name_hi : lag.nakshatra.name, lag.nakshatra.pada, gname(lag.nakshatra.lord, hi), own, 1, sname(navNote.lagna, hi)],
    ...GRAHAS.map((g) => { const p = chart.planets[g], a = p.avastha; return [gname(g, hi), sname(p.sign_index, hi), p.dms, hi ? p.nakshatra.name_hi : p.nakshatra.name, p.nakshatra.pada, gname(p.nakshatra.lord, hi), houseFrom(base, p.sign_index), p.chalit, sname(navNote.planets[g], hi), statusOf(p, hi).map((s) => s.t).join(", "), word(a.age), word(a.alertness), word(a.mood), word(a.activity)]; }),
    ...chart.points.map((p) => [hi ? p.hi : p.en, sname(p.sign_index, hi), p.dms, hi ? p.nakshatra.name_hi : p.nakshatra.name, p.nakshatra.pada, gname(p.nakshatra.lord, hi), houseFrom(base, p.sign_index)])];
  return (
    <section className="wb-card wb-grahas">
      <h2 className="wb-sr">{hi ? "ग्रहों की टेबल" : "Graha table"}</h2>
      <header><Switch value={tab} set={setTab} label={hi ? "टेबल" : "Table"} options={[["graha", hi ? "ग्रह" : "Grahas"], ["state", hi ? "अवस्था" : "Avasthas"], ["points", hi ? "विशेष लग्न, उपग्रह" : "Special points"], ["bhava", hi ? "भाव" : "Bhavas"], ["friends", hi ? "मैत्री" : "Friendship"]]} /><Csv hi={hi} name={`${client.name} ${hi ? "ग्रह" : "grahas"}`} rows={csv} /></header>
      {tab === "graha" && <Table className="nine" on={on} press={press} head={[...(hi ? ["ग्रह", "राशि और अंश", "नक्षत्र और पद", "नक्षत्र स्वामी", Bhava, "नवांश"] : ["Graha", "Sign and degree", "Nakshatra", "Star lord", Bhava, "Navamsha"]), <Term key="state" id="state">{hi ? "स्थिति" : "State"}</Term>]} rows={[
        { key: "Lagna", cells: [<span key="l" className="wb-g"><i className="wb-dot lag" />{hi ? "लग्न" : "Lagna"}</span>, <>{sname(lag.sign_index, hi)} <span>{lag.dms}</span></>, nak(lag.nakshatra), gname(lag.nakshatra.lord, hi), own, sname(navNote.lagna, hi), ""] },
        ...GRAHAS.map((g) => { const p = chart.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, <>{sname(p.sign_index, hi)} <span>{p.dms}</span></>, nak(p.nakshatra), gname(p.nakshatra.lord, hi), houseFrom(base, p.sign_index), sname(navNote.planets[g], hi), statusOf(p, hi).map((s) => <Tag key={s.t} k={s.k}>{s.t}</Tag>)] }; }),
      ]} />}
      {tab === "state" && <Table on={on} press={press} head={hi ? ["ग्रह", "आयु से", "चेतना", "भाव दशा", "शयन आदि", "चलित भाव", "एक दिन की चाल", "शर"] : ["Graha", "By age", "Alertness", "Mood", "Activity", "Chalit", "Speed a day", "Latitude"]} rows={GRAHAS.map((g) => { const p = chart.planets[g], a = p.avastha; return { key: g, cells: [<G key="g" g={g} hi={hi} />, word(a.age), word(a.alertness), word(a.mood), word(a.activity), p.chalit === p.house ? p.chalit : <Tag key="c" k="mid">{p.chalit}</Tag>, `${p.speed.toFixed(3)}°`, `${p.latitude.toFixed(2)}°`] }; })} />}
      {tab === "points" && <Table head={[<Term key="p" id="speciallagna">{hi ? "बिंदु" : "Point"}</Term>, ...(hi ? ["राशि और अंश", "नक्षत्र और पद", "नक्षत्र स्वामी", Bhava] : ["Sign and degree", "Nakshatra", "Star lord", Bhava])]} rows={chart.points.map((p) => ({ key: p.id, cells: [<><b>{hi ? p.hi : p.en}</b> <span>{p.kind === "upagraha" && <Term id="upagraha">{hi ? "उपग्रह" : "upagraha"}</Term>}</span></>, <>{sname(p.sign_index, hi)} <span>{p.dms}</span></>, nak(p.nakshatra), gname(p.nakshatra.lord, hi), houseFrom(base, p.sign_index)] }))} />}
      {tab === "bhava" && <><Table head={hi ? ["भाव", "आरंभ", "मध्य", "अंत", "चलित में ग्रह"] : ["Bhava", "Begins", "Middle", "Ends", "Grahas in the chalit"]} rows={chart.bhavas.rows.map((b, i) => { const at = (x: { sign_index: number; dms: string }) => <>{sname(x.sign_index, hi)} <span>{x.dms}</span></>; return { key: String(i), cells: [i + 1, at(b.start), at(b.middle), at(b.end), GRAHAS.filter((g) => chart.planets[g].chalit === i + 1).map((g) => <span key={g} className="wb-g in"><Dot g={g} />{gname(g, hi)}</span>)] }; })} />
        <p className="wb-hint in">{said ? (hi ? "यह टेबल जन्म लग्न से ही है। " : "This table stays with the birth lagna. ") : ""}{({ equal: hi ? "समान भाव: लग्न का अंश पहले भाव के बीच में, हर भाव 30° का।" : "Equal houses: the lagna's degree in the middle of the first, each 30° wide.", sripati: hi ? "श्रीपति पद्धति: लग्न और दशम के बीच के हिस्से तीन-तीन में बाँटकर।" : "Sripati: the arcs between the lagna and the mid-heaven cut in three.", placidus: hi ? "प्लेसिडस: भाव अपने आरंभ से शुरू होता है।" : "Placidus: each bhava begins at its cusp." })[chart.bhavas.system]} <button type="button" className="wb-link" onClick={() => go("settings")}>{hi ? "तरीक़ा बदलें" : "Change the system"}</button></p></>}
      {tab === "friends" && <><Table className="friends" head={["", ...GRAHAS.map((g) => <G key={g} g={g} hi={hi} />)]} rows={GRAHAS.filter((g) => chart.friendship[g]).map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, ...GRAHAS.map((x) => { const f = chart.friendship[g]?.[x]; return f ? <i key={x} className={`wb-rel ${f.compound}`}>{say(RELATION[f.compound], hi)}</i> : <span key={x}>–</span>; })] }))} /><p className="wb-hint in"><Term id="friendship">{hi ? "पंचधा मैत्री" : "Fivefold friendship"}</Term>{hi ? ": बाईं ओर का ग्रह ऊपर वाले को कैसे देखता है।" : ": how the graha on the left regards the one above."}</p></>}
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
