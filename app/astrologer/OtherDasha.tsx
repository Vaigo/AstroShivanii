"use client";
import { useEffect, useRef, useState } from "react";
import { birthOf, fmtDate, fmtTime, GRAHA, nowAt, running, SIGN_LORD, type ChartData, type DashaBit, type Graha, type OneDasha, type OtherDashaData, type VimFrom } from "./data";
import DeskIcon from "./DeskIcon";
import { Strips, type Piece } from "./Strips";
import { Word } from "./Term";
import { otherLines } from "./glance";
import { Csv, Dot, Fit, Glance, gname, Life, PageHead, say, sname, Table, Tag, todayYear, useTool, Wait, type ToolProps } from "./ui";
import { DASHAS, YOGINI } from "./words";

const SIGN_COLOR = ["#c0392b", "#8d6b48", "#3f8f55", "#5f87b0"];    // fire, earth, air, water
const color = (p: DashaBit) => (p.lord ? GRAHA[p.lord].color : SIGN_COLOR[p.sign! % 4]);
const GROUPS: Array<[number, string, string]> = [[0, "नक्षत्र दशाएँ", "Nakshatra dashas"], [1, "राशि दशाएँ", "Rasi dashas"], [3, "ग्रह दशा", "Graha dasha"], [2, "शर्त वाली दशाएँ", "Conditional dashas"], [4, "आयु दशाएँ", "Ayur dashas"]];
/** Vimshottari begun from another star than the Moon's. */
const VIM = { id: "vim", group: 0, hi: "विंशोत्तरी, दूसरे नक्षत्र से", en: "Vimshottari from another star", forHi: "वही 120 साल और वही क्रम, पर गिनती चंद्र के नक्षत्र की जगह नीचे चुने हुए नक्षत्र से। चंद्र वाली विंशोत्तरी के साथ रखकर देखें।", forEn: "The same 120 years in the same order, counted from the star chosen below instead of the Moon's. Keep it beside the Vimshottari of the Moon." };
const STARTS: Array<[string, string, string]> = [["lagna", "लग्न का नक्षत्र", "The lagna's star"], ["kshema", "क्षेम (चंद्र से चौथा नक्षत्र)", "Kshema (4th star from the Moon)"], ["utpanna", "उत्पन्न (चंद्र से पाँचवाँ)", "Utpanna (5th from the Moon)"], ["adhana", "आधान (चंद्र से आठवाँ)", "Adhana (8th from the Moon)"],
  ["sun", "सूर्य का नक्षत्र", "The Sun's star"], ["mandi", "मांदी का नक्षत्र", "Mandi's star"], ["gulika", "गुलिक का नक्षत्र", "Gulika's star"], ["trisphuta", "त्रिस्फुट का नक्षत्र", "The star of Trisphuta"], ["sukshma", "सूक्ष्म त्रिस्फुट का नक्षत्र", "The star of Sukshma trisphuta"]];

export function bitName(p: DashaBit, id: string, hi: boolean, short = false): string {
  if (p.sign !== undefined) return sname(p.sign, hi);
  const g = p.lord as Graha, y = id === "yogini" ? YOGINI[g] : undefined;
  if (y) return short ? say(y, hi) : `${say(y, hi)} (${gname(g, hi)})`;
  return gname(g, hi);
}
const years = (y: number, hi: boolean) => { const all = Math.round(y * 12), n = Math.floor(all / 12), m = all % 12; if (y * 12 < 1.95) return `${Math.round(y * 365.256)} ${hi ? "दिन" : "d"}`; return `${n ? `${n} ${hi ? "साल" : "y"}` : ""}${n && m ? " " : ""}${m || !n ? `${m} ${hi ? "माह" : "m"}` : ""}`; };

/** For a narrow piece: the graha's own short name, the first letters of a sign or a yogini (and the sign's number where not even those fit). */
const shorter = (p: DashaBit, id: string, hi: boolean): string[] => {
  const first = hi ? bitName(p, id, true, true).match(/^(?:\p{L}\u094D)*\p{L}\p{M}*/u)![0] : bitName(p, id, false, true).slice(0, 3);
  return p.sign !== undefined ? (hi ? [String(p.sign + 1)] : [first, String(p.sign + 1)]) : [id === "yogini" ? first : hi ? GRAHA[p.lord!].shortHi : GRAHA[p.lord!].shortEn];
};
/** The antardashas between two dates as pieces of a strip: the mahadasha's name, then the antardasha's; a narrow one names the antardasha alone. */
export const pieces = (list: DashaBit[], id: string, from: string, to: string, hi: boolean): Piece[] => list.flatMap((m) => (m.antardashas ?? []).filter((a) => a.end_time > from && a.start_time < to).map((a) => ({
  from: a.start_time, to: a.end_time, title: `${bitName(m, id, hi)}, ${bitName(a, id, hi)}: ${fmtDate(a.start_time, hi)} – ${fmtDate(a.end_time, hi)}`,
  text: <><i style={{ background: color(m) }} /><i style={{ background: color(a) }} /><Fit words={[`${bitName(m, id, hi, true)}, ${bitName(a, id, hi, true)}`, bitName(a, id, hi, true), ...shorter(a, id, hi)]} size={14} pad={24} /></> })));

/** Where a rasi dasha begins and which way it runs. */
export function dashaMarks(id: string, d: OneDasha, hi: boolean): string[] {
  const from = () => (hi ? `आरंभ: ${sname(d.first!, hi)}` : `Begins from ${sname(d.first!, hi)}`), way = () => (d.direct ? (hi ? "सीधा क्रम" : "Direct") : hi ? "उल्टा क्रम" : "Reverse");
  if (id === "kalachakra") return hi ? [`देह राशि: ${sname(d.deha!, hi)}`, `जीव राशि: ${sname(d.jiva!, hi)}`, d.direct ? "सव्य क्रम" : "अपसव्य क्रम"] : [`Deha: ${sname(d.deha!, hi)}`, `Jiva: ${sname(d.jiva!, hi)}`, d.direct ? "Savya (direct)" : "Apasavya (reverse)"];
  if (id === "padanathamsha") return [hi ? `आरूढ़ लग्न: ${sname(d.arudha!, hi)}` : `Arudha lagna: ${sname(d.arudha!, hi)}`, from()];
  if (d.brahma) return [`${hi ? "ब्रह्मा ग्रह" : "Brahma"}: ${gname(d.brahma.planet, hi)}, ${sname(d.brahma.sign, hi)}`, from(), ...(id === "sthira" ? [way()] : [])];
  if (["narayana", "lagnamshaka", "kendradi", "niryana", "varnada", "mandooka", "mandooka_rao"].includes(id)) return [from(), way()];
  if (id === "sudasa") return [hi ? `श्री लग्न: ${sname(d.shri_sign!, hi)}` : `Shri Lagna in ${sname(d.shri_sign!, hi)}`, from()];
  return d.first === undefined ? [] : [from()];
}

/** The whole life of one dasha as a ribbon. */
function Ribbon({ d, id, dob, at, isNow, hi, chosen, open }: { d: OneDasha; id: string; dob: string; at: string; isNow: boolean; hi: boolean; chosen: DashaBit; open: (p: DashaBit) => void }) {
  const t0 = Date.parse(dob), end = Math.min(Date.parse(d.periods[d.periods.length - 1].end_time), t0 + 100 * 31556952000), list = d.periods.filter((p) => Date.parse(p.end_time) > t0 && Date.parse(p.start_time) < end), x = Date.parse(at);
  return <Life hi={hi} label={hi ? "पूरे जीवन की दशाएँ" : "The dashas of the whole life"} x={((x - t0) / (end - t0)) * 100} text={isNow ? todayYear(at, hi) : fmtDate(at, hi)} list={list.map((p) => {
    const a = Math.max(t0, Date.parse(p.start_time)), b = Math.min(end, Date.parse(p.end_time)), w = ((b - a) / (end - t0)) * 100, since = (a === t0 ? dob : p.start_time).slice(0, 4), till = p.end_time.slice(0, 4);
    return { key: p.start_time, name: bitName(p, id, hi, true), short: shorter(p, id, hi), color: color(p), w, when: `${since}–${till}`, span: [since, till],
      said: `${bitName(p, id, hi)} ${p.start_time.slice(0, 4)}–${till}`, on: chosen === p, now: p.start_time <= at && at < p.end_time, open: () => open(p) };
  })} />;
}

function Column({ title, list, id, at, hi, chosen, open, time }: { title: string; list: DashaBit[]; id: string; at: string; hi: boolean; chosen?: DashaBit; open?: (p: DashaBit) => void; time?: boolean }) {
  const box = useRef<HTMLDivElement>(null), n = running(list, at), first = list[0]?.start_time;
  useEffect(() => { const b = box.current, r = b?.querySelector<HTMLElement>(".now"); if (b) b.scrollTop = r ? Math.max(0, r.offsetTop - 110) : 0; }, [first, n]);
  const t = (iso: string) => (time ? fmtTime(iso, hi) : fmtDate(iso, hi));
  return (
    <div className={`wb-col${time ? " timed" : ""}`}><h2>{title}</h2><div className="long" ref={box}>
      {list.map((p, i) => (
        <button key={p.start_time + i} type="button" className={`wb-row${chosen === p ? " on" : ""}${i === n ? " now" : ""}`} disabled={!open} aria-pressed={chosen === p} onClick={open && (() => open(p))}>
          {p.lord ? <Dot g={p.lord} /> : <i className="wb-dot sq" style={{ background: color(p) }} aria-hidden="true" />}<b>{bitName(p, id, hi, true)}</b><em>{years(p.years, hi)}</em>
          <span className="wb-when">{t(p.start_time)}<br />{t(p.end_time)} {hi ? "तक" : ""}</span>
          {i === n && <span className="wb-bar"><u style={{ width: `${((Date.parse(at) - Date.parse(p.start_time)) / (Date.parse(p.end_time) - Date.parse(p.start_time))) * 100}%` }} /></span>}
        </button>
      ))}</div>
    </div>
  );
}

export default function OtherDasha({ client, chart, hi }: ToolProps & { chart: ChartData }) {
  const { data: all, error } = useTool<OtherDashaData>("otherdasha", birthOf(client));
  const [id, setId] = useState("yogini"), [start, setStart] = useState("lagna"), [shown, setShown] = useState(0);
  const vim = useTool<VimFrom>("dasha/from", { birth: birthOf(client), start });
  const data: OtherDashaData | null = all && { ...all, dashas: { ...all.dashas, ...(vim.data ? { vim: { by: "graha", applies: null, periods: vim.data.periods } } : {}) } };
  const [day, setDay] = useState("");
  const [path, setPath] = useState<[DashaBit | null, DashaBit | null]>([null, null]);
  const at = day ? `${day}T12:00` : nowAt(client.tz);
  const d = data?.dashas[id];
  const maha = d && (path[0] ?? d.periods[Math.max(0, running(d.periods, at))]);
  const subs = maha?.antardashas ?? [], antar = path[1] ?? subs[Math.max(0, running(subs, at))];
  const deeper = d?.by === "graha" && id !== "moola";
  const third = useTool<{ periods: DashaBit[] }>(id === "vim" ? "dasha/children" : "otherdasha/children", deeper && antar ? id === "vim" ? { lord: antar.lord, start_time: antar.start_time, end_time: antar.end_time, years: antar.years, tz: data!.tz } : { dasha: id, lord: antar.lord, start_time: antar.start_time, years: antar.years, tz: data!.tz } : null);
  if (!data || !d || !maha || !antar) return <Wait error={error || vim.error} hi={hi} />;
  const LIST = [DASHAS[0], DASHAS[1], ...(data.dashas.vim ? [VIM] : []), ...DASHAS.slice(2)], info = LIST.find((x) => x.id === id)!, marks = id === "vim" ? [hi ? `नक्षत्र: ${vim.data!.star.name_hi}` : `Star: ${vim.data!.star.name}`] : dashaMarks(id, d, hi);
  const pickDasha = (x: string) => { setId(x); setPath([null, null]); };
  const on = (x: string) => { const list = data.dashas[x].periods, m = list[running(list, at)], a = m?.antardashas?.[running(m.antardashas, at)]; return m && a ? `${bitName(m, x, hi, true)}, ${bitName(a, x, hi, true)}` : hi ? "दशा पूरी" : "completed"; };
  // five years of antardashas side by side, one year back and four ahead
  const y = +at.slice(0, 4), from = `${y - 1}${at.slice(4).replace("-02-29", "-02-28")}`, to = `${y + 4}${at.slice(4).replace("-02-29", "-02-28")}`;
  const beside = [...new Set(["yogini", "narayana", id])];
  const csv = () => [hi ? ["दशा", "महादशा", "अंतर्दशा", "कब से", "कब तक"] : ["Dasha", "Mahadasha", "Antardasha", "From", "To"], ...d.periods.flatMap((m) => (m.antardashas ?? []).map((a) => [say(info, hi), bitName(m, id, hi), bitName(a, id, hi), a.start_time.replace("T", " "), a.end_time.replace("T", " ")]))];
  return (
    <section>
      <PageHead title={hi ? "योगिनी और अन्य दशाएँ" : "Yogini and other dashas"} sub={hi ? `${LIST.length} दशाएँ। जो शास्त्र की शर्त से इस कुंडली पर लागू हैं, उन पर निशान है।` : `${LIST.length} dashas. Those whose classical condition this birth meets are marked.`}>
        <div className="wb-dashadate"><label>{hi ? "इस तारीख़ की दशा" : "Dasha on this date"}<input type="date" value={at.slice(0, 10)} min="1801-01-01" max="2394-12-31" onChange={(e) => { if (e.target.value.length === 10) { setDay(e.target.value); setPath([null, null]); } }} /></label>
          {day && <button type="button" className="wb-link" onClick={() => { setDay(""); setPath([null, null]); }}>{hi ? "आज पर लौटें" : "Back to today"}</button>}</div>
        <Csv hi={hi} name={`${client.name} ${hi ? `${info.hi} दशा` : `${info.en} dasha`}`} rows={csv} />
      </PageHead>
      <Glance hi={hi} lines={otherLines(data, chart, nowAt(client.tz), hi)} />
      <div className="wb-split wb-dashas">
        <nav className="wb-dashalist" aria-label={hi ? "दशाएँ" : "Dashas"}>{GROUPS.map(([g, h, e]) => { const inside = LIST.filter((x) => x.group === g), isOpen = shown === g, fit = inside.filter((x) => data.dashas[x.id].applies).length; return (
          <div key={e} className={isOpen ? "open" : ""}><button type="button" className="head" aria-expanded={isOpen} onClick={() => setShown(isOpen ? -1 : g)}><b>{hi ? h : e}</b><i>{inside.length}</i><DeskIcon name="down" size={16} />{!isOpen && <span>{g === 2 && fit ? (hi ? `${fit} लागू: ` : `${fit} apply: `) + inside.filter((x) => data.dashas[x.id].applies).map((x) => say(x, hi)).join(", ") : inside.map((x) => say(x, hi)).join(", ")}</span>}</button>
          {isOpen && inside.map((x) => { const fits = data.dashas[x.id].applies; return (
            <button key={x.id} type="button" aria-pressed={x.id === id} className={g === 2 && !fits ? "dim" : ""} onClick={() => pickDasha(x.id)}><b>{say(x, hi)}</b>{fits !== null && (fits ? <Tag k="good">{hi ? "लागू" : "Applies"}</Tag> : <Tag>{hi ? "शर्त नहीं मिलती" : "Not met"}</Tag>)}<span>{on(x.id)}</span></button>); })}</div>
        ); })}</nav>
        <div className="wb-stack">
          <section className="wb-card wb-pad">
            <h2>{id === "vim" ? say(info, hi) : `${say(info, hi)} ${hi ? "दशा" : "dasha"}`}</h2><p>{hi ? info.forHi : info.forEn}</p>
            {id === "vim" && <p className="wb-start"><label>{hi ? "कहाँ से गिनें" : "Count from"} <select value={start} onChange={(e) => { setStart(e.target.value); setPath([null, null]); }}>{STARTS.map(([k, h, e]) => <option key={k} value={k}>{hi ? h : e}</option>)}</select></label></p>}
            {marks.length > 0 && <p className="wb-key">{marks.map((m) => <Tag key={m}>{m}</Tag>)}</p>}
            {info.group === 4 && <p className="wb-hint">{hi ? "आयु दशा यह दिखाती है कि कब शरीर पर ज़ोर पड़ सकता है और कब सँभलकर चलना अच्छा है। यह मृत्यु की तारीख़ या आयु नहीं बताती। इसे अकेले न पढ़ें: विंशोत्तरी, गोचर और आठवें भाव के साथ मिलाएँ। इलाज की बात हमेशा डॉक्टर की है।" : "An ayur dasha shows when the body may be under strain and when it is good to go with care. It gives no date of death and no length of life. Never read it alone: compare Vimshottari, the transits and the 8th house. Treatment is always for the doctor."}</p>}
            {d.applies === false && <p className="wb-hint">{hi ? "इस कुंडली में शास्त्र की शर्त पूरी नहीं होती। फिर भी देखना चाहें तो दशा नीचे है।" : "This birth does not meet the text's condition. The dasha is below if you still want to see it."}</p>}
            <Ribbon {...{ d, id, at, hi }} dob={client.dob} isNow={!day} chosen={maha} open={(p) => setPath([p, null])} />
          </section>
          <div className={`wb-cols three${deeper && antar && third.busy ? " busy" : ""}`}>
            <Column title={hi ? "महादशा" : "Mahadasha"} list={d.periods} {...{ id, at, hi }} chosen={maha} open={(p) => setPath([p, null])} />
            <Column title={hi ? "अंतर्दशा" : "Antardasha"} list={subs} {...{ id, at, hi }} chosen={antar} open={deeper || id === "moola" ? (p) => setPath([maha, p]) : undefined} />
            {deeper ? (third.data ? <Column title={hi ? "प्रत्यंतर" : "Pratyantar"} list={third.data.periods} {...{ id, at, hi }} time /> : <div className="wb-col"><h2><Word>{hi ? "प्रत्यंतर" : "Pratyantar"}</Word></h2><Wait error={third.error} hi={hi} /></div>)
              : id === "moola" ? <GrahaFacts antar={antar.lord!} maha={maha.lord!} chart={chart} hi={hi} /> : <SignFacts sign={antar.sign!} maha={maha.sign!} chart={chart} hi={hi} care={info.group === 4} />}
          </div>
        </div>
      </div>
      <h2 className="wb-sub">{hi ? "पाँच साल, दशाएँ साथ-साथ" : "Five years, the dashas side by side"}</h2>
      <Strips from={from} to={to} at={at} atText={day ? fmtDate(at, hi) : hi ? "आज" : "today"} className="long"
        ticks={Array.from({ length: 6 }, (_, i) => ({ at: `${y - 1 + i}-01-01T00:00`, text: String(y - 1 + i) })).filter((t) => t.at > from)}
        rows={[{ key: "v", name: hi ? "विंशोत्तरी" : "Vimshottari", pieces: pieces(chart.dasha.maha, "v", from, to, hi) }, ...beside.map((x) => ({ key: x, name: x === "vim" ? (hi ? "दूसरे नक्षत्र से" : "Other star") : say(DASHAS.find((q) => q.id === x)!, hi), pieces: pieces(data.dashas[x].periods, x, from, to, hi) }))]} />
      <p className="wb-hint">{hi ? "हर टुकड़ा एक अंतर्दशा है: पहला नाम महादशा, दूसरा अंतर्दशा। छोटे टुकड़े में सिर्फ़ अंतर्दशा का नाम है। दो दशाएँ एक ही बात कहें तो घटना का भरोसा बढ़ता है।" : "Each piece is one antardasha: first the mahadasha, then the antardasha. A small piece names the antardasha alone. When two dashas say the same thing, trust in the event grows."}</p>
    </section>
  );
}

/** For Moola, which stops at the antardasha: where the two grahas sit and what they rule. */
function GrahaFacts({ antar, maha, chart, hi }: { antar: Graha; maha: Graha; chart: ChartData; hi: boolean }) {
  const L = chart.lagna.sign_index, row = (name: string, g: Graha) => ({ key: name, cells: [name, <span key="g" className="wb-g"><Dot g={g} />{gname(g, hi)}</span>, `${sname(chart.planets[g].sign_index, hi)}, ${chart.planets[g].house}`, SIGN_LORD.flatMap((l, s) => (l === g ? [((s - L + 12) % 12) + 1] : [])).sort((x, y) => x - y).join(", ") || "–"] });
  return <div className="wb-col"><h2>{hi ? "ये ग्रह कुंडली में" : "These grahas in the chart"}</h2><Table className="wrap" head={hi ? ["दशा", "ग्रह", "राशि, भाव", "किन भावों का स्वामी"] : ["Dasha", "Graha", "Sign, house", "Rules"]} rows={[row(hi ? "महा" : "Maha", maha), row(hi ? "अंतर" : "Antar", antar)]} /></div>;
}

/** For a sign dasha: where the two signs fall and who sits there. */
const HARSH: Graha[] = ["Sun", "Mars", "Saturn", "Rahu", "Ketu"];
function SignFacts({ sign, maha, chart, hi, care }: { sign: number; maha: number; chart: ChartData; hi: boolean; /** also which malefics stand in the trines, the first thing looked for in an ayur dasha */ care: boolean }) {
  const L = chart.lagna.sign_index, house = (s: number) => ((s - L + 12) % 12) + 1, inside = (s: number) => (Object.keys(chart.planets) as Graha[]).filter((g) => chart.planets[g].sign_index === s);
  const row = (name: string, s: number) => ({ key: name, cells: [name, `${sname(s, hi)}, ${house(s)}`, inside(s).map((g) => gname(g, hi)).join(", ") || "–"] });
  return <div className="wb-col"><h2>{hi ? "इन राशियों में क्या है" : "What these signs hold"}</h2><Table className="wrap" head={hi ? ["दशा", "राशि, भाव", "ग्रह"] : ["Dasha", "Sign, house", "Grahas"]} rows={[row(hi ? "महा" : "Maha", maha), row(hi ? "अंतर" : "Antar", sign)]} />
    {care && <><h3 className="wb-trines">{hi ? "त्रिकोण (1, 5, 9) में पाप ग्रह" : "Malefics in the trines (1, 5, 9)"}</h3>
      <Table className="wrap" head={hi ? ["किससे", "पाप ग्रह"] : ["From", "Malefics"]} rows={[[hi ? "महा" : "Maha", maha], [hi ? "अंतर" : "Antar", sign]].map(([n, s]) => ({ key: String(n), cells: [`${n}, ${sname(s as number, hi)}`, HARSH.filter((g) => (chart.planets[g].sign_index - (s as number) + 12) % 4 === 0).map((g) => gname(g, hi)).join(", ") || (hi ? "कोई नहीं" : "none")] }))} /></>}
  </div>;
}
