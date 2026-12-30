"use client";
/** The printed kundli: the same numbers as the screens, laid out as A4 pages under the astrologer's own name. */
import { useEffect, useRef, useState } from "react";
import { bavHeat, PointsGrid, savHeat } from "./Ashtak";
import { BalBars } from "./Bal";
import Chart from "./Chart";
import {
  birthOf, fmtDate, fmtTime, GRAHA, GRAHAS, HERE_TZ, nowAt, VARGAS,
  type AshtakData, type BalData, type ChartData, type JaiminiData, type KpData, type OtherDashaData, type SadeSatiData, type VarshData, type YogaData, type Client, type LkData, type LkYear, type MilanData,
} from "./data";
import { degreesOf, panchangFacts, retroOf, signsOf, statusOf } from "./Main";
import { PHASE, spellName } from "./SadeSati";
import { ask, useAutosave, useChosen, useMark, type Mark, type Profile } from "./desk";
import { Body, DashaPage, Figure, LkCures, LkPage, MilanPage } from "./ReportMore";
import { dms } from "./Kp";
import { fileName, handOver, save } from "@/lib/files";
import { makePdf } from "@/lib/pdf";
import { BRAND, fitText, SITE, stampOf, waText } from "./download";
import DeskIcon from "./DeskIcon";
import MarkBox from "./MarkBox";
import { HelpContext, NO_HELP } from "./Term";
import Wheel from "./Wheel";
import { ayanamsaName, DASHAS, LEVEL6 } from "./words";
import { makersOf, POWER, powerOf, SEVEN } from "./read";
import { Dot, Failed, G, gname, PageHead, Saved, say, signed, sname, StyleSwitch, Switch, Table, useTool, type ToolProps } from "./ui";

/** The ayur dashas are for the astrologer's own eyes, never for a client's paper. */
const PAPER_DASHAS = DASHAS.filter((d) => d.group !== 4);
const PAGES = [
  ["main", "मुख्य कुंडली", "Main chart"], ["varga", "वर्ग कुंडलियाँ", "Vargas"], ["dasha", "विंशोत्तरी दशा", "Vimshottari"], ["odd", "और दशाएँ", "Other dashas"], ["bal", "बल और अष्टकवर्ग", "Strength"], ["sadesati", "साढ़े साती", "Sade Sati"], ["yoga", "योग", "Yogas"], ["jaimini", "जैमिनी", "Jaimini"], ["kp", "केपी", "KP"],
  ["lalkitab", "लाल किताब", "Lal Kitab"], ["cures", "लाल किताब के उपाय", "Lal Kitab remedies"], ["varsh", "इस साल का वर्षफल", "This year"], ["milan", "कुंडली मिलान", "Matching"], ["advice", "मेरी सलाह", "My advice"],
] as const;
type PageId = (typeof PAGES)[number][0];

/** A text across a page, turned along it, as large as fits. */
function Across({ text, whose }: { text: string; whose: "ours" | "mine" }) {
  const [fit, setFit] = useState<{ text: string; family: string; size: number } | null>(null);
  useEffect(() => { let on = true; void fitText(text, 1000, 138).then((f) => on && setFit({ ...f, text })); return () => { on = false; }; }, [text]);
  return fit?.text === text && text ? <div className={`mark ${whose}`} aria-hidden="true" style={{ fontFamily: fit.family, fontSize: fit.size }}>{text}</div> : null;
}

export default function Report({ client, clients, chart, hi, style, setStyle, me, setMe, setMark, advise }: ToolProps & { chart: ChartData; clients: Client[]; me: Profile; setMe: (m: Profile) => void; setMark: (m: Mark) => void; advise: ((t: string) => Promise<unknown>) | null }) {
  const { options } = useChosen(), ayanamsa = ayanamsaName(options, hi);
  const [off, setOff] = useState<PageId[]>(["odd", "jaimini", "kp", "lalkitab", "cures", "milan"]);
  /** Which of the other dashas get a page, and whose chart the matching page takes. */
  const [odds, setOdds] = useState(["yogini"]), [mateId, setMate] = useState(""), [girl, setGirl] = useState(false);
  const others = clients.filter((c) => c.id !== client.id), mate = others.find((c) => c.id === mateId) ?? null;
  const [advice, setAdvice] = useState(client.advice ?? "");
  const mine = useAutosave<Profile>((m) => ask("PUT", "profile", m)), words = useAutosave<string>((t) => advise?.(t) ?? Promise.resolve());
  // before the mark is paid for, the screen can show the pages without ours; the printer never does
  const mark = useMark()!, [text, setText] = useState(mark.open ? mark.text : me.name), [trying, setTrying] = useState(false), trial = trying && !mark.open;
  const keep = (m: Profile) => { setMe(m); mine.push(m); };
  const birth = birthOf(client), today = nowAt(HERE_TZ()), thisYear = +today.slice(0, 4);
  const year = Math.max(+client.dob.slice(0, 4), today.slice(5, 10) < client.dob.slice(5) ? thisYear - 1 : thisYear);
  const bal = useTool<BalData>("bal", birth), ash = useTool<AshtakData>("ashtak", birth), sat = useTool<SadeSatiData>("sadesati", birth), jai = useTool<JaiminiData>("jaimini", birth), varsh = useTool<VarshData>("varsh", { birth, year });
  // these are asked for only when their page is wanted
  const has = (...p: PageId[]) => p.some((x) => !off.includes(x)), want = (...p: PageId[]) => (has(...p) ? birth : null), pair = has("milan") && mate;
  const yog = useTool<YogaData>("yoga", want("yoga")), odd = useTool<OtherDashaData>("otherdasha", odds.length ? want("odd") : null), kp = useTool<KpData>("kp", want("kp")), lk = useTool<LkData>("lalkitab", want("lalkitab", "cures"));
  const lkYear = useTool<LkYear>("lalkitab/year", has("lalkitab") && lk.data ? { ...birth, year: lk.data.running_year } : null);
  const two = useTool<MilanData>("milan", pair ? { boy: birthOf(girl ? pair : client), girl: birthOf(girl ? client : pair) } : null), his = useTool<ChartData>("chart", pair ? birthOf(pair) : null);
  const all = [bal, ash, sat, jai, varsh, ...(has("yoga") ? [yog] : []), ...(has("odd") && odds.length ? [odd] : []), ...(has("kp") ? [kp] : []), ...(has("lalkitab", "cures") ? [lk] : []), ...(has("lalkitab") ? [lkYear] : []), ...(pair ? [two, his] : [])], error = all.map((x) => x.error).find(Boolean), ready = all.every((x) => x.data && !x.busy);
  /** The printed pages in order: each of the other dashas is a page of its own. */
  const list: string[] = PAGES.flatMap(([p]) => (!has(p) || (p === "advice" && !advice.trim()) || (p === "milan" && !pair) ? [] : p === "odd" ? PAPER_DASHAS.filter((d) => odds.includes(d.id)).map((d) => `odd-${d.id}`) : [p]));
  const sheets = useRef<HTMLDivElement>(null), made = useRef<{ of: string; file: File } | null>(null), [work, setWork] = useState<{ send: boolean; done: number } | null>(null), [told, setTold] = useState<"" | "press" | "saved" | "attach" | "bad">("");
  /** The pages as one file: kept until a page changes, so a second press gives it at once. */
  const take = async (send: boolean) => {
    const box = sheets.current!, name = `${client.name} ${hi ? "कुंडली" : "kundli"}`, of = name + box.innerHTML;
    setTold(""); setWork({ send, done: 0 });
    try {
      if (made.current?.of !== of) made.current = { of, file: new File([await makePdf([...box.querySelectorAll<HTMLElement>(".wb-page")], name, (done) => setWork({ send, done }))], `${fileName(name)}.pdf`, { type: "application/pdf" }) };
      const { file } = made.current, went = send ? await handOver(file) : "no";
      if (went === "no" || (went === "press" && told === "press")) { save(file.name, file); setTold(send ? "attach" : "saved"); } else setTold(went === "press" ? "press" : "");
    } catch { setTold("bad"); }
    setWork(null);
  };
  const print = () => { const t = document.title; document.title = `${client.name} ${hi ? "कुंडली" : "kundli"}`; window.print(); document.title = t; };
  const page = (id: string, title: string, body: React.ReactNode) => list.includes(id) && (
    <article key={id} className={`wb-page p-${id.split("-")[0]}`}>
      <header><div><b>{me.name}</b><span>{me.line}</span></div><div><b>{client.name}</b><span>{fmtDate(client.dob, hi)}, {client.tob}, {client.place.split(",")[0]}</span></div></header>
      <h2>{title}</h2>
      <Body>{body}</Body>
      <footer><span>{options.positions === "surya" ? (hi ? "सूर्य सिद्धांत से" : "By the Surya Siddhanta") : hi ? `${ayanamsa} अयनांश` : `${ayanamsa} ayanamsa`}, {fmtDate(today, hi)}</span><span className="ours">{!mark.open && `${BRAND} · ${SITE}`}</span><span>{list.indexOf(id) + 1} / {list.length}</span></footer>
      {!mark.open && <Across text={BRAND} whose="ours" />}
      {(mark.open || trial) && <Across text={text.trim()} whose="mine" />}
    </article>
  );
  const signs = signsOf(chart), L = chart.lagna, moon = chart.planets.Moon;
  const figure = (t: string, c: React.ReactNode, sub?: string, key = t) => <Figure key={key} title={t} sub={sub}>{c}</Figure>;
  return (
    <section>
      <div className="wb-noprint">
        <PageHead title={hi ? "कुंडली रिपोर्ट" : "Kundli report"} sub={hi ? "नीचे वैसे ही पेज हैं जैसे छपेंगे।" : "The pages below are exactly what will be printed."}>
          <StyleSwitch {...{ hi, style, setStyle }} />
          <div className="wb-send">
            {([[true, hi ? "WhatsApp पर PDF भेजें" : "Send PDF on WhatsApp"], [false, hi ? "PDF सेव करें" : "Save PDF"]] as const).map(([send, t]) =>
              <button key={t} type="button" className={send ? "wb-new" : "wb-get"} disabled={!ready || !list.length || !!work} onClick={() => void take(send)}>{send && <DeskIcon name="wa" size={18} />}{work?.send === send ? (hi ? `पेज ${Math.min(work.done + 1, list.length)} / ${list.length} बन रहा है` : `Making page ${Math.min(work.done + 1, list.length)} of ${list.length}`) : t}</button>)}
            <button type="button" className="wb-get" disabled={!ready || !list.length} onClick={print}>{hi ? "प्रिंट करें" : "Print"}</button>
          </div>
        </PageHead>
        {told && <p className="wb-sent wb-setup" role="status"><span>{{
          press: hi ? "PDF तैयार है।" : "The PDF is ready.",
          saved: hi ? "PDF सेव हो गई।" : "The PDF is saved.",
          attach: hi ? "PDF सेव हो गई। अब WhatsApp खोलें, चैट चुनें और यह PDF जोड़ दें।" : "The PDF is saved. Now open WhatsApp, choose the chat and attach it.",
          bad: hi ? "इस ब्राउज़र में PDF नहीं बन पाई। ‘प्रिंट करें’ दबाएँ और वहाँ ‘Save as PDF’ चुनें।" : "This browser could not make the PDF. Press ‘Print’ and choose ‘Save as PDF’ there.",
        }[told]}</span>
          {told === "press" && <button type="button" className="wb-new" onClick={() => void take(true)}>{hi ? "WhatsApp पर भेजें" : "Send on WhatsApp"}</button>}
          {told === "attach" && <a className="wb-new" target="_blank" rel="noopener noreferrer" href={waText(signed([hi ? `नमस्ते, ${client.name} की कुंडली रिपोर्ट साथ में है।` : `Namaste, here is the kundli report of ${client.name}.`, [me.name, me.line].filter(Boolean).join("\n")].filter(Boolean).join("\n\n"), stampOf(mark)))}>{hi ? "WhatsApp खोलें" : "Open WhatsApp"}</a>}
          <button type="button" className="wb-link" onClick={() => setTold("")}>{hi ? "बंद करें" : "Close"}</button></p>}
        {error && <Failed error={error} hi={hi} />}
        <div className="wb-card wb-pad wb-setup">
          <div className="wb-two"><label className="form-group"><span className="form-label">{hi ? "पेजों पर आपका नाम" : "Your name on the pages"}</span><input className="form-input" value={me.name} maxLength={60} onChange={(e) => keep({ ...me, name: e.target.value })} /></label>
            <label className="form-group"><span className="form-label">{hi ? "फ़ोन, पता या वेबसाइट" : "Phone, address or website"}</span><input className="form-input" value={me.line} maxLength={90} onChange={(e) => keep({ ...me, line: e.target.value })} /></label></div>
          <div className="wb-chips"><span>{hi ? "पेज:" : "Pages:"}</span>{PAGES.map(([p, h, e]) => p !== "advice" && <button key={p} type="button" aria-pressed={!off.includes(p)} onClick={() => setOff(off.includes(p) ? off.filter((x) => x !== p) : [...off, p])}>{hi ? h : e}</button>)}</div>
          {has("odd") && <div className="wb-chips sub"><span>{hi ? "कौन सी दशाएँ:" : "Which dashas:"}</span>{PAPER_DASHAS.map((d) => <button key={d.id} type="button" aria-pressed={odds.includes(d.id)} onClick={() => setOdds(odds.includes(d.id) ? odds.filter((x) => x !== d.id) : [...odds, d.id])}>{say(d, hi)}</button>)}</div>}
          {has("milan") && (others.length ? <div className="wb-mate"><label className="form-group"><span className="form-label">{hi ? "मिलान किसके साथ" : "Match with"}</span><select className="form-input" value={mate?.id ?? ""} onChange={(e) => setMate(e.target.value)}><option value="" disabled>{hi ? "सेव कुंडलियों में से चुनें" : "Choose from saved charts"}</option>{others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <Switch value={girl ? "girl" : "boy"} set={(v) => setGirl(v === "girl")} label={client.name} options={[["boy", hi ? "खुली कुंडली वर की" : "Open chart: groom"], ["girl", hi ? "खुली कुंडली वधू की" : "Open chart: bride"]]} /></div>
            : <p className="wb-hint">{hi ? "मिलान का पेज तभी बनेगा जब दूसरी कुंडली भी सेव हो। ऊपर ‘नई कुंडली’ से जोड़ें।" : "The matching page needs a second saved chart. Add one with ‘New chart’ above."}</p>)}
          <label className="form-group"><span className="form-label">{hi ? "मेरी सलाह (लिखेंगे तो आख़िर में एक पेज जुड़ेगा)" : "My advice (adds a last page when written)"}</span><textarea className="form-input" rows={3} maxLength={2400} value={advice} onChange={(e) => { setAdvice(e.target.value); if (advise) words.push(e.target.value); }} onBlur={words.flush} /></label>
          <Saved state={mine.state === "bad" || words.state === "bad" ? "bad" : words.state || mine.state} hi={hi} retry={() => { mine.flush(); words.flush(); }} />
          <p className="wb-hint">{hi ? "‘WhatsApp पर PDF भेजें’ दबाएँ और चैट चुन लें, यही पेज PDF बनकर जाएँगे। काग़ज़ पर चाहिए तो ‘प्रिंट करें’ दबाएँ।" : "Press ‘Send PDF on WhatsApp’ and choose the chat: these pages go as one PDF. For paper, press ‘Print’."}</p>
        </div>
        <MarkBox {...{ hi, mark, setMark, text, setText, trying, setTrying }} name={me.name} />
      </div>
      <HelpContext value={NO_HELP}><div ref={sheets} className={`wb-pages${trial ? " trial" : ""}`}>
        {page("main", hi ? "जन्म कुंडली" : "Birth chart", <>
          <dl className="three">{[[hi ? "लग्न" : "Lagna", `${sname(L.sign_index, hi)} ${L.dms}`], [hi ? "चंद्र राशि" : "Moon sign", sname(moon.sign_index, hi)], [hi ? "नक्षत्र" : "Nakshatra", `${hi ? moon.nakshatra.name_hi : moon.nakshatra.name}, ${hi ? "पद" : "pada"} ${moon.nakshatra.pada}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="pair">{figure(hi ? "लग्न कुंडली" : "Birth chart", <Chart lagna={L.sign_index} signs={signs} degrees={degreesOf(chart)} retro={retroOf(chart)} style={style} hi={hi} frame label="D1" />)}{figure(hi ? "नवांश" : "Navamsha", <Chart lagna={chart.vargas.D9.lagna} signs={chart.vargas.D9.planets} style={style} hi={hi} frame label="D9" />)}</div>
          <Table className="lastwraps" head={hi ? ["ग्रह", "राशि और अंश", "नक्षत्र और पद", "नक्षत्र स्वामी", "भाव", "नवांश", "स्थिति"] : ["Graha", "Sign, degree", "Nakshatra", "Star lord", "House", "Navamsha", "State"]} rows={GRAHAS.map((g) => { const p = chart.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, `${sname(p.sign_index, hi)} ${p.dms}`, `${hi ? p.nakshatra.name_hi : p.nakshatra.name} ${p.nakshatra.pada}`, gname(p.nakshatra.lord, hi), p.house, sname(chart.vargas.D9.planets[g], hi), statusOf(p, hi).map((s) => s.t).join(", ")] }; })} />
          <dl className="facts by3">{panchangFacts(chart, hi, ayanamsa).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </>)}
        {page("varga", hi ? "वर्ग कुंडलियाँ" : "Vargas", <div className="twelve">{figure(hi ? "चंद्र कुंडली" : "Moon chart", <Chart lagna={moon.sign_index} signs={signs} style={style} hi={hi} small label="Moon" />, hi ? "मन" : "Mind")}{["D2", "D3", "D4", "D7", "D10", "D12", "D16", "D20", "D24", "D30", "D60"].map((id) => { const v = VARGAS.find((x) => x.id === id)!; return figure(`${say(v, hi)} ${id.replace("D", "D-")}`, <Chart lagna={chart.vargas[id].lagna} signs={chart.vargas[id].planets} style={style} hi={hi} small label={id} />, hi ? v.forHi : v.forEn); })}</div>)}
        {page("dasha", hi ? "विंशोत्तरी महादशा और अंतर्दशा" : "Vimshottari mahadasha and antardasha", <>
          <p>{hi ? `जन्म पर ${gname(chart.dasha.balance.lord, hi)} दशा शेष: ${chart.dasha.balance.years} वर्ष ${chart.dasha.balance.months} माह ${chart.dasha.balance.days} दिन। हर लाइन में अंतर्दशा खत्म होने की तारीख़ है।` : `Balance at birth: ${chart.dasha.balance.lord}, ${chart.dasha.balance.years}y ${chart.dasha.balance.months}m ${chart.dasha.balance.days}d. Each line gives the day the antardasha ends.`}</p>
          <div className="nine">{chart.dasha.maha.map((m) => { const now = m.start_time <= today && today < m.end_time; return (
            <div key={m.start_time} className={now ? "now" : ""} style={{ borderTopColor: GRAHA[m.lord].color }}><h3>{gname(m.lord, hi)}<small>{(m.start_time > client.dob ? m.start_time : client.dob).slice(0, 4)} – {m.end_time.slice(0, 4)}</small></h3>
              <ul>{(m.antardashas ?? []).filter((a) => a.end_time > client.dob).map((a) => <li key={a.start_time} className={a.start_time <= today && today < a.end_time ? "on" : ""}><span><Dot g={a.lord} />{gname(a.lord, hi)}</span><span>{fmtDate(a.end_time, hi)}</span></li>)}</ul></div>); })}</div>
        </>)}
        {odd.data && PAPER_DASHAS.map((x) => page(`odd-${x.id}`, hi ? `${x.hi} दशा` : `${x.en} dasha`, <DashaPage id={x.id} d={odd.data!.dashas[x.id]} dob={client.dob} {...{ today, hi }} />))}
        {bal.data && ash.data && page("bal", hi ? "ग्रहों का बल और अष्टकवर्ग" : "Strength and ashtakavarga", <>
          <h3>{hi ? "षड्बल" : "Shadbala"}</h3><BalBars d={bal.data} hi={hi} />
          <h3>{hi ? "भाव बल (रूप में)" : "Bhava bala (rupas)"}</h3><Table className="num" head={bal.data.bhava_bala.map((b) => b.house)} rows={[{ key: "v", cells: bal.data.bhava_bala.map((b) => b.total_rupas.toFixed(1)) }]} />
          <h3>{hi ? "अष्टकवर्ग" : "Ashtakavarga"}</h3><PointsGrid lagna={L.sign_index} hi={hi} rows={[...SEVEN.map((g) => ({ key: g, name: <G key={g} g={g} hi={hi} />, cells: ash.data!.bav[g].points, fill: bavHeat })), { key: "sav", name: <b>{hi ? "सर्वाष्टक" : "SAV"}</b>, cells: ash.data.sav, fill: savHeat }]} />
          <p>{hi ? "राशि के नीचे का अंक भाव है। सर्वाष्टक में 28 औसत है।" : "The number under a sign is its house. In the SAV 28 is the average."}</p>
          <h3>{hi ? "विंशोपक बल (20 में से)" : "Vimshopaka (out of 20)"}</h3><Table className="num" head={GRAHAS.map((g) => <G key={g} g={g} hi={hi} />)} rows={[{ key: "v", cells: GRAHAS.map((g) => chart.vimshopaka[g].scores["16"].toFixed(1)) }]} />
        </>)}
        {sat.data && page("sadesati", hi ? "साढ़े साती और ढैया" : "Sade Sati and Dhaiya", <>
          <p>{hi ? `चंद्र राशि ${sname(sat.data.moon_sign, hi)}। साढ़े साती के तीन चरण शनि के चंद्र से 12वीं, पहली और दूसरी राशि में रहने से बनते हैं।` : `Moon sign ${sname(sat.data.moon_sign, hi)}. The three phases are Saturn in the 12th, 1st and 2nd sign from the Moon.`}</p>
          <Table head={hi ? ["क्या", "कब से", "कब तक", "आयु"] : ["Spell", "From", "To", "Age"]} on={sat.data.spells.find((s) => s.start <= today && today < s.end)?.start} rows={sat.data.spells.map((s) => { const y = (d: string) => Math.max(0, Math.floor((Date.parse(d.slice(0, 10)) - Date.parse(client.dob)) / 31556952000)); return { key: s.start, cells: [<b key="b">{spellName(s, hi)}</b>, s.from_birth ? (hi ? "जन्म से" : "birth") : fmtDate(s.start, hi), fmtDate(s.end, hi), `${y(s.start)}–${y(s.end)}`] }; })} />
          {[sat.data.spells.find((s) => s.name === "sadesati" && s.end > today)].map((s) => s && <div key="near"><h3>{hi ? (s.start <= today ? "अभी की साढ़े साती, चरण से" : "अगली साढ़े साती, चरण से") : s.start <= today ? "The running Sade Sati by phase" : "The next Sade Sati by phase"}</h3>
            <Table head={hi ? ["चरण", "शनि की राशि", "कब से", "कब तक", "लग्न से भाव", "शनि के बिंदु"] : ["Phase", "Saturn's sign", "From", "To", "House", "Points"]} rows={s.parts.map((p) => ({ key: p.start, cells: [PHASE[p.phase][hi ? 0 : 1], sname(p.sign_index, hi), fmtDate(p.start, hi), fmtDate(p.end, hi), p.house, p.bav] }))} /></div>)}
        </>)}
        {yog.data && page("yoga", hi ? "कुंडली के मुख्य योग" : "The main yogas of the chart", <Table className="wrap" head={hi ? ["योग", "किससे बना", "बल", "फल"] : ["Yoga", "Made by", "Strength", "Result"]}
          rows={yog.data.found.filter((y) => !y.silent).map((y) => ({ y, p: powerOf(y, yog.data!.planets) })).sort((a, b) => "strong fair weak".indexOf(a.p) - "strong fair weak".indexOf(b.p)).slice(0, 17).map(({ y, p }) => ({ key: y.id, cells: [<b key="b">{hi ? y.hi : y.en}</b>, makersOf(y).map((g) => gname(g, hi)).join(", ") || "–", say(POWER[p], hi), hi ? y.result_hi : y.result_en] }))} />)}
        {jai.data && page("jaimini", hi ? "जैमिनी" : "Jaimini", <>
          <div className="pair"><div><Table head={hi ? ["चर कारक", "ग्रह", "अंश"] : ["Karaka", "Graha", "Degree"]} rows={jai.data.karakas["8"].map((k) => ({ key: k.karaka, cells: [hi ? k.karaka_hi : k.karaka, <G key="g" g={k.planet} hi={hi} />, k.dms] }))} /></div>{figure(hi ? "कारकांश कुंडली" : "Karakamsha", <Chart lagna={jai.data.karakamsha} signs={jai.data.navamsa} style={style} hi={hi} label="KL" />)}</div>
          <h3>{hi ? "आरूढ़ पद" : "Arudha padas"}</h3><Table className="num" head={jai.data.padas.map((p) => p.label)} rows={[{ key: "s", cells: jai.data.padas.map((p) => sname(p.sign_index, hi)) }]} />
          <h3>{hi ? "चर दशा" : "Chara dasha"}</h3><Table head={hi ? ["राशि", "साल", "कब से", "कब तक"] : ["Sign", "Years", "From", "To"]} rows={jai.data.chara.char_dasha.slice(0, 12).map((p) => ({ key: p.start_time, cells: [sname(p.sign_index, hi), p.years, fmtDate(p.start_time, hi), fmtDate(p.end_time, hi)] }))} />
        </>)}
        {kp.data && page("kp", hi ? "केपी पद्धति" : "KP system", <>
          <div className="pair">{figure(hi ? "भाव चक्र" : "Houses", <Wheel cusps={kp.data.cusps.map((c) => c.longitude)} planets={kp.data.planets} hi={hi} label="KP" />, hi ? `कृष्णमूर्ति अयनांश ${dms(kp.data.ayanamsa)}, प्लेसिडस भाव` : `Krishnamurti ayanamsa ${dms(kp.data.ayanamsa)}, Placidus houses`)}
            <div><h3>{hi ? "ग्रह किन भावों के कार्येश हैं" : "Houses each graha signifies"}</h3><Table className="wrap" head={hi ? ["ग्रह", "भाव"] : ["Graha", "Houses"]} rows={GRAHAS.map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, [...new Set(kp.data!.planets[g].signifies.flat())].sort((a, b) => a - b).join(", ")] }))} /></div></div>
          <div className="pair kptabs">{([[hi ? "भाव" : "Cusp", kp.data.cusps.map((c, i) => [String(i + 1), c] as const)], [hi ? "ग्रह" : "Graha", GRAHAS.map((g) => [gname(g, hi), kp.data!.planets[g]] as const)]] as const).map(([t, rows]) =>
            <Table key={t} head={[t, hi ? "राशि, अंश" : "Sign, degree", ...LEVEL6.slice(1, 4).map((l) => say(l, hi))]} rows={rows.map(([n, p]) => ({ key: n, cells: [<b key="n">{n}</b>, `${sname(p.sign_index, hi)} ${dms(p.degrees)}`, ...p.lords.slice(1, 4).map((g) => gname(g, hi))] }))} />)}</div>
        </>)}
        {lk.data && lkYear.data && page("lalkitab", hi ? "लाल किताब" : "Lal Kitab", <LkPage b={lk.data} y={lkYear.data} {...{ today, hi }} />)}
        {lk.data && page("cures", hi ? "लाल किताब: ग्रहों का फल और उपाय" : "Lal Kitab: readings and remedies", <LkCures b={lk.data} hi={hi} />)}
        {varsh.data && page("varsh", hi ? `वर्षफल ${varsh.data.year}–${String(varsh.data.year + 1).slice(2)}` : `Varshphal ${varsh.data.year}–${String(varsh.data.year + 1).slice(2)}`, <>
          <dl className="three">{[[hi ? "वर्ष प्रवेश" : "Year begins", fmtTime(varsh.data.at, hi)], [hi ? "वर्षेश" : "Year lord", gname(varsh.data.year_lord.planet, hi)], [hi ? "मुंथा" : "Muntha", `${sname(varsh.data.muntha.sign_index, hi)}, ${hi ? "भाव" : "house"} ${varsh.data.muntha.house}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="pair">{figure(hi ? "वर्ष कुंडली" : "Year chart", <Chart lagna={varsh.data.lagna.sign_index} signs={Object.fromEntries(GRAHAS.map((g) => [g, varsh.data!.planets[g].sign_index])) as Record<(typeof GRAHAS)[number], number>} marks={[{ sign: varsh.data.muntha.sign_index, text: hi ? "मुंथा" : "Mun" }]} style={style} hi={hi} frame label="Year" />)}
            <div><Table head={hi ? ["मुद्दा दशा", "कब से", "कब तक"] : ["Mudda", "From", "To"]} rows={varsh.data.mudda.map((p) => ({ key: p.start_date, cells: [<G key="g" g={p.planet} hi={hi} />, fmtDate(p.start_date, hi), fmtDate(p.end_date, hi)] }))} /></div></div>
          <h3>{hi ? "मासिक कुंडलियाँ" : "Monthly charts"}</h3><div className="twelve six">{varsh.data.months.map((m) => figure(fmtDate(m.at, hi), <Chart lagna={m.lagna} signs={m.planets} style={style} hi={hi} small label={m.at} />, undefined, m.at))}</div>
        </>)}
        {pair && two.data && his.data && page("milan", hi ? "कुंडली मिलान" : "Matching", <MilanPage data={two.data} boy={girl ? pair : client} girl={girl ? client : pair} charts={girl ? { boy: his.data, girl: chart } : { boy: chart, girl: his.data }} at={today} {...{ style, hi }} />)}
        {page("advice", hi ? "मेरी सलाह" : "My advice", <p className="advice">{advice}</p>)}
      </div></HelpContext>
    </section>
  );
}
