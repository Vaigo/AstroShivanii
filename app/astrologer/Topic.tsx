"use client";
/** "सवाल से देखें": one question of life on one page: the house, its lord, the karaka, the varga, yogas, dasha and transit. */
import { useEffect, useMemo, useRef, useState } from "react";
import GrahaCard from "./GrahaCard";
import { yogaNote } from "./about";
import type { Pick } from "./Chart";
import { fmtDate, nowAt, VARGAS, type ChartData, type Graha } from "./data";
import { degreesOf, retroOf, signsOf } from "./Main";
import { HIGH, inVarga, POWER, sn } from "./read";
import { actors, mangalLine, MATTERS, matterOf, reasons, skyLines, topicLines, whens, yogasOf, type Matter, type Need } from "./topics";
import { ChartCard, G, Glance, gname, PageHead, Reasons, say, StyleSwitch, Switch, Table, Tag, useAnswer, Wait, type ToolProps } from "./ui";

/** The houses lit in the birth chart: the ones the question is read from first. */
const LIT: Record<string, number[]> = { money: [2, 11], abroad: [12, 9], work: [10, 6] };
/** Where the reader goes on from here: tools that take the question further. */
const MORE: Record<string, Array<[string, string, string]>> = {
  marriage: [["milan", "कुंडली मिलान", "Match two charts"], ["muhurta", "विवाह का मुहूर्त", "A wedding date"]], work: [["muhurta", "नए काम का मुहूर्त", "A date to begin"], ["jaimini", "अमात्यकारक", "The amatyakaraka"]],
  money: [["ashtak", "अष्टकवर्ग", "Ashtakavarga"], ["varsh", "इस साल का वर्षफल", "This year's Varshphal"]], children: [["special", "स्फुट", "The sphutas"]], home: [["muhurta", "गृह प्रवेश का मुहूर्त", "A date to move in"]], abroad: [["varsh", "इस साल का वर्षफल", "This year's Varshphal"]],
};

export default function Topic({ client, chart, hi, style, setStyle, go, aim }: ToolProps & { chart: ChartData; go: (tool: string, aim?: string) => void; aim: string }) {
  const [want, part] = aim.split("/"), [id, setId] = useState(matterOf(want) ? want : "marriage");
  const [who, setWho] = useState<"both" | "man" | "woman">("both");
  const [pick, setPick] = useState<Pick>(null);
  const bal = useAnswer("bal", client), yoga = useAnswer("yoga", client), ash = useAnswer("ashtak", client), sky = useAnswer("gochar", client), kp = useAnswer("kp", client);
  const all = [bal, yoga, ash, sky, kp], error = all.map((x) => x.error).find(Boolean) ?? "", ready = all.every((x) => x.data && !x.busy);
  const m = useMemo<Matter>(() => { const t = matterOf(id)!; return id !== "marriage" || who === "both" ? t : { ...t, karakas: (who === "man" ? ["Venus"] : ["Jupiter", "Venus"]) as Graha[] }; }, [id, who]);
  const why = useRef<HTMLElement>(null), reached = useRef(!part);
  useEffect(() => { if (ready && !reached.current) { reached.current = true; why.current?.querySelector(".mark")?.scrollIntoView({ block: "center" }); } }, [ready]);
  const ask = (t: string) => { setId(t); setPick(null); };
  const head = (
    <>
      <PageHead title={hi ? "सवाल से देखें" : "Ask by question"} sub={hi ? "सवाल चुनें। उससे जुड़ा भाव, स्वामी, कारक, वर्ग, योग, दशा और गोचर एक ही पन्ने पर।" : "Pick a question. Its house, lord, karaka, varga, yogas, dasha and transit on one page."}><StyleSwitch {...{ hi, style, setStyle }} /></PageHead>
      <div className="wb-chips wb-ask" role="group" aria-label={hi ? "सवाल" : "Question"}>{MATTERS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => ask(x.id)}>{say(x, hi)}</button>)}</div>
    </>
  );
  if (!ready) return <section>{head}<Wait error={error} hi={hi} /></section>;
  const d: Need = { bal: bal.data!, yoga: yoga.data!, ash: ash.data!, sky: sky.data!, kp: kp.data! }, at = nowAt(chart.tz);
  const lines = reasons(m, chart, d, hi), list = actors(m, chart, d, hi), times = whens(m, list, chart, client.dob, at), yogas = yogasOf(m, d.yoga), L = chart.lagna.sign_index, v = VARGAS.find((x) => x.id === m.varga)!, nav = chart.vargas[m.varga];
  const graha = pick && "graha" in pick ? pick.graha : null, shown = graha ?? list[0].g, code = m.varga.replace("D", "D-");
  return (
    <section>
      {head}
      <div className="wb-topichead"><h2>{say(m, hi)}</h2><p>{say(m.sub, hi)}</p>
        {id === "marriage" && <Switch value={who} set={setWho} label={hi ? "किसकी कुंडली" : "Whose chart"} options={[["both", hi ? "दोनों कारक" : "Both karakas"], ["man", hi ? "पुरुष" : "Man"], ["woman", hi ? "स्त्री" : "Woman"]]} />}</div>
      <Glance always hi={hi} lines={topicLines(m, chart, d, lines, times, hi)} />
      <div className="wb-topic">
        <div className="wb-stack">
          <div className="wb-pair">
            <ChartCard title={hi ? "लग्न कुंडली" : "Birth chart"} client={client} hi={hi} lagna={L} signs={signsOf(chart)} degrees={degreesOf(chart)} retro={retroOf(chart)} style={style} lit={LIT[id] ?? [m.house]} pick={graha ? pick : null} onPick={setPick} label={hi ? "लग्न कुंडली" : "Birth chart"} />
            <ChartCard title={`${say(v, hi)} (${code})`} client={client} hi={hi} lagna={nav.lagna} signs={nav.planets} style={style} lit={[m.house]} pick={graha ? pick : null} onPick={setPick} label={say(v, hi)} />
          </div>
          <section className="wb-card" ref={why}><header><h2>{hi ? "क्यों" : "Why"}</h2><span className="wb-marks">{([["good", "साथ", "for it"], ["mid", "मिला-जुला", "mixed"], ["bad", "ध्यान दें", "watch"]] as const).map(([k, h, e]) => <i key={k} className={k}>{hi ? h : e}</i>)}</span></header>
            <Reasons lines={lines} mark={part === "mangal" && id === "marriage" ? mangalLine(chart, hi).b : undefined} /></section>
        </div>
        <div className="wb-stack">
          <section className="wb-card"><header><h2>{hi ? "कब" : "When"}</h2><button type="button" className="wb-link" onClick={() => go("dasha")}>{hi ? "पूरी दशा" : "All dashas"}</button></header>
            {times.length ? <Table className="wrap whens" head={hi ? ["दशा", "समय", "कितनी जुड़ी"] : ["Dasha", "Time", "Tie"]} on={times.find((t) => t.now)?.from} rows={times.map((t) => ({ key: t.from, cells: [<span key="d" className="wb-g">{hi ? `${gname(t.maha, hi)} में ${gname(t.antar, hi)}` : `${gname(t.antar, hi)} in ${gname(t.maha, hi)}`}</span>, <><span>{t.now ? (hi ? "अभी चल रही है," : "running now,") : hi ? `${fmtDate(t.from, hi)} से` : fmtDate(t.from, hi)}</span> <span>{hi ? `${fmtDate(t.to, hi)} तक` : `to ${fmtDate(t.to, hi)}`}</span></>, <Tag key="k" k={t.k}>{t.k === "good" ? (hi ? "दोनों स्वामी" : "both lords") : hi ? "अंतर्दशा का" : "the antar lord"}</Tag>] }))} />
              : <p className="wb-hint in">{hi ? "अगले 25 साल में इस विषय से जुड़ी दशा नहीं मिली।" : "No dasha tied to this matter in the next 25 years."}</p>}
            <p className="wb-hint in">{hi ? "वे अंतर्दशाएँ जिनके स्वामी इस विषय के भाव, कारक या केपी कार्येश हैं।" : "Antardashas whose lords rule this matter's houses, are its karakas or its KP significators."}{m.from > 0 && (hi ? ` ${m.from} साल की आयु से पहले का समय नहीं दिखाया।` : ` Nothing is shown before the age of ${m.from}.`)}</p>
          </section>
          <section className="wb-card"><header><h2>{hi ? "गोचर, अगले बारह महीने" : "Transits, the next twelve months"}</h2><button type="button" className="wb-link" onClick={() => go("gochar")}>{hi ? "पूरा गोचर" : "All transits"}</button></header><Reasons lines={skyLines(m, chart, d, hi)} /></section>
          <section className="wb-card"><header><h2>{hi ? "जुड़े हुए योग" : "Yogas that speak of it"}</h2></header>
            {yogas.length ? <ul className="wb-why press">{yogas.slice(0, 8).map((y) => { const l = yogaNote(y, d.yoga, chart, at, hi); return <li key={y.id} className={l.k}><button type="button" onClick={() => go("yoga", y.id)}><b>{l.b}</b><span>{l.t}</span></button></li>; })}</ul>
              : <p className="wb-hint in">{hi ? "128 योगों में से इस विषय का कोई योग नहीं बना। इससे विषय कमज़ोर नहीं होता।" : "No yoga of this matter is formed (128 are checked). That does not weaken it."}</p>}</section>
        </div>
      </div>
      <div className="wb-split even wb-actors">
        <section className="wb-card"><header><h2>{hi ? "इस विषय के ग्रह" : "The grahas of this matter"}</h2></header>
          <Table className="wrap actors" on={shown} press={(k) => setPick({ graha: k as Graha })} head={hi ? ["ग्रह", "क्यों", "बल", `${code} राशि, भाव`] : ["Graha", "Why", "Strength", `${code} sign, house`]} rows={list.map((a) => { const s = POWER[d.yoga.planets[a.g].level], x = inVarga(chart, m.varga, a.g); return { key: a.g, cells: [<G key="g" g={a.g} hi={hi} />, a.why, <Tag key="s" k={s.k}>{say(s, hi)}</Tag>, `${sn(x.sign, hi)}, ${x.house}${x.high ? `, ${say(HIGH[x.high], hi)}` : ""}`] }; })} />
          <p className="wb-hint in">{hi ? "किसी ग्रह को दबाएँ, उसका पूरा हाल खुलेगा।" : "Press a graha for all about it."}</p></section>
        <GrahaCard pick={{ graha: shown }} {...{ client, chart, hi, go }} />
      </div>
      <div className="wb-more2">{MORE[id].map(([t, h, e]) => <button key={t} type="button" className="wb-get" onClick={() => go(t)}>{hi ? h : e}</button>)}<button type="button" className="wb-get" onClick={() => go("kp")}>{hi ? "केपी से देखें" : "See it in KP"}</button></div>
      {id === "children" && <p className="wb-hint">{hi ? "यह सिर्फ़ ज्योतिष की राय है। संतान से जुड़े इलाज का फ़ैसला डॉक्टर का है।" : "This is astrology's view only. Any treatment is the doctor's decision."}</p>}
    </section>
  );
}
