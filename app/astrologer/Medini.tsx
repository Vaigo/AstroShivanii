"use client";
/** Medini: the charts a country, a city or an event is read from. The year, the months, the Moons, the slow grahas, or a moment
 *  of one's own; each with its twelve houses and Vimshottari drawn together into the time it is read for. */
import { useEffect, useMemo, useRef, useState } from "react";
import { pickMessageLang } from "@/lib/hindi-labels";
import { fmtDate, fmtMonth, fmtTime, GRAHA, GRAHAS, running, type ChartData, type Client, type DashaBit, type Graha, type MediniData, type MediniMoment } from "./data";
import { degreesOf, retroOf } from "./Main";
import { mediniLines } from "./glance";
import { eclipsed, lagnaFrom, momentName, NATION, OFFICE, officerTone, READ_FOR, stands, standWord } from "./nation";
import { gap, seat } from "./read";
import { City, nowIn, useHere } from "./Strips";
import { Word } from "./Term";
import { ChartCard, Csv, Dot, G, Glance, gname, Needle, PageHead, say, sname, StyleSwitch, Table, Tag, todayYear, useTool, Wait, type ToolProps } from "./ui";
import { SAMVATSARA } from "./words";

type View = "year" | "sankranti" | "moons" | "big" | "own";
const VIEWS: Array<{ id: View; hi: string; en: string; kinds: Array<MediniMoment["kind"]> }> = [
  { id: "year", hi: "साल", en: "The year", kinds: ["lunar_year", "solar_year", "ardra"] }, { id: "sankranti", hi: "संक्रांति", en: "Sankrantis", kinds: ["sankranti"] },
  { id: "moons", hi: "अमावस्या-पूर्णिमा", en: "New and full Moons", kinds: ["new", "full"] }, { id: "big", hi: "बड़े ग्रह", en: "Slow grahas", kinds: ["ingress", "station", "meeting"] }, { id: "own", hi: "अपनी घटना", en: "Your own event", kinds: [] },
];
const YEARS = [1, 2, 3, 4, 5, 6, 7, 10, 15, 20, 30, 50, 100];
const INDIA = { dob: "1947-08-15", tob: "00:00", lat: 28.6139, lon: 77.209, tz: 5.5 };
const later = (at: string, n: number) => `${+at.slice(0, 4) + n}${at.slice(4).replace("-02-29", "-02-28")}`;
type Shown = Pick<MediniMoment, "at" | "until" | "by"> & { name: string };

export default function Medini({ hi, style, setStyle, add }: Omit<ToolProps, "client"> & { add: (list: Array<Omit<Client, "id">>) => Promise<void> }) {
  const [place, setPlace] = useHere("wb-capital"), [now] = useState(() => nowIn(place.tzName));
  const [year, setYear] = useState(+now.slice(0, 4)), [view, setView] = useState<View>("year"), [chosen, setChosen] = useState("");
  const [own, setOwn] = useState({ name: "", date: now.slice(0, 10), time: now.slice(11), years: 5 });
  const down = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  const where = { lat: place.lat, lon: place.lon, timezone: place.tzName }, city = place.label.split(",")[0], mine = view === "own";
  const { data: d, error, busy } = useTool<MediniData>("medini", mine ? null : { where, year });
  const rows = useMemo(() => (d?.moments ?? []).filter((m) => VIEWS.find((v) => v.id === view)!.kinds.includes(m.kind)).sort((a, b) => (view === "year" ? 0 : a.at < b.at ? -1 : 1)), [d, view]);
  const key = (m: MediniMoment) => `${m.kind}${m.at}${m.planet ?? ""}${m.other ?? ""}`;
  const m = rows.find((x) => key(x) === chosen) ?? (view === "year" ? undefined : [...rows].reverse().find((x) => x.at <= now)) ?? rows[0];
  const step = (n: number) => { setYear((y) => Math.min(2398, Math.max(1800, y + n))); setChosen(""); }, show = (v: View) => { setView(v); setChosen(""); };
  const open = (k: string) => { setChosen(k); requestAnimationFrame(() => down.current?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  // the list is a box of its own: bring the open one into sight in it
  const at = m && key(m);
  useEffect(() => { const b = list.current, x = b?.querySelector<HTMLElement>("[aria-pressed=true]"); if (b && x && b.scrollHeight > b.clientHeight) b.scrollTop = Math.max(0, x.offsetTop - b.clientHeight / 3); }, [at]);
  const ready = /^\d{4}-\d\d-\d\d$/.test(own.date) && +own.date.slice(0, 4) >= 1801 && +own.date.slice(0, 4) + own.years <= 2399 && /^\d\d:\d\d/.test(own.time), start = `${own.date}T${own.time.slice(0, 5)}`;
  const one: Shown | null = mine ? (ready ? { name: own.name.trim() || (hi ? "घटना की कुंडली" : "Chart of the event"), at: start, until: later(start, own.years), by: "sun" } : null) : m ? { name: momentName(m, hi), at: m.at, until: m.until, by: m.by } : null;
  return (
    <section className={busy && d && !mine ? "wb-busy" : ""}>
      <PageHead term="medini" title={hi ? "मेदिनी: देश और घटनाएँ" : "Medini: countries and events"} sub={hi ? "साल, महीने और बड़े ग्रहों की कुंडलियाँ किसी भी देश की राजधानी से, या किसी घटना की अपनी कुंडली।" : "The charts of the year, the months and the slow grahas for any capital, or the chart of an event."}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        {d && !mine && <Csv hi={hi} name={`${hi ? "मेदिनी" : "medini"} ${city} ${year}`} rows={() => [hi ? ["कुंडली", "समय", "कब तक", "लग्न", "ग्रहण"] : ["Chart", "Time", "Until", "Lagna", "Eclipse"], ...d.moments.map((x) => [momentName(x, hi), x.at.replace("T", " "), x.until?.replace("T", " ") ?? "", sname(x.lagna, hi), eclipsed(x, hi)])]} />}
      </PageHead>
      <div className="wb-clock left">
        {!mine && <span className="wb-step big"><button type="button" aria-label={hi ? "पिछला साल" : "Last year"} disabled={year <= 1800} onClick={() => step(-1)}>‹</button><b>{year}</b><button type="button" aria-label={hi ? "अगला साल" : "Next year"} disabled={year >= 2398} onClick={() => step(1)}>›</button></span>}
        <City place={place} set={(p) => { setPlace(p); setChosen(""); }} hi={hi} />
      </div>
      <div className="wb-pickrow" role="group" aria-label={hi ? "कौन सी कुंडलियाँ" : "Which charts"}>{VIEWS.map((v) => <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => show(v.id)}>{say(v, hi)}</button>)}</div>
      {mine ? <div className="wb-form">
        <label><small>{hi ? "नाम" : "Name"}</small><input type="text" value={own.name} maxLength={80} placeholder={hi ? "जैसे शपथ ग्रहण, दुकान का उद्घाटन" : "e.g. an oath, a shop's opening"} onChange={(e) => setOwn({ ...own, name: e.target.value })} /></label>
        <label><small>{hi ? "तारीख़" : "Date"}</small><input type="date" min="1801-01-01" max="2398-12-31" value={own.date} onChange={(e) => setOwn({ ...own, date: e.target.value })} /></label>
        <label><small>{hi ? `समय (${city})` : `Time (${city})`}</small><input type="time" value={own.time} onChange={(e) => setOwn({ ...own, time: e.target.value })} /></label>
        <label><small>{hi ? "कितने साल का असर" : "Read for how long"}</small><select value={own.years} onChange={(e) => setOwn({ ...own, years: +e.target.value })}>{YEARS.map((n) => <option key={n} value={n}>{hi ? `${n} साल` : `${n} year${n > 1 ? "s" : ""}`}</option>)}</select></label>
      </div> : error || !d ? <Wait error={error} hi={hi} /> : <>
        <div ref={list} className="wb-dates wb-moments">{rows.map((x) => (
          <button key={key(x)} type="button" className={x.until && x.until < now ? "past" : ""} aria-pressed={x === m} onClick={() => open(key(x))}><b>{momentName(x, hi)}</b>
            <span className="full">{x.planet && <Dot g={x.planet} />}{fmtTime(x.at, hi)}, {hi ? "लग्न" : "lagna"} {sname(x.lagna, hi)}</span>
            {x.eclipse && <i>{eclipsed(x, hi)}</i>}</button>))}</div>
      </>}
      {one ? <div ref={down} className="wb-gap wb-eclipse"><One key={`${one.at}${place.label}`} {...{ one, place, now, hi, style, add }} officers={view === "year" ? d : null} read={mine ? "" : m ? say(READ_FOR[m.kind], hi) : ""} /></div>
        : mine && <p className="wb-shutline">{hi ? "तारीख़ और समय भरें, कुंडली यहीं बन जाएगी।" : "Give the date and the time, and the chart is drawn here."}</p>}
      {view === "year" && d && <Year {...{ d, hi, city }} />}
    </section>
  );
}

/** The samvat that begins in the year, and its nine officers. */
function Year({ d, hi, city }: { d: MediniData; hi: boolean; city: string }) {
  const nights = d.officers.some((o) => o.other);
  return (
    <section className="wb-card wb-gap"><header><h2><Word>{hi ? "वर्ष के नौ पदाधिकारी" : "The nine officers of the year"}</Word></h2></header>
      <p className="wb-pad top">{hi ? `विक्रम संवत ${d.samvat.vikram}, शक ${d.samvat.shaka}, संवत्सर ${say(SAMVATSARA[d.samvat.samvatsara], hi)}। नया साल ${fmtDate(d.new_year_day, hi)} से।` : `Vikram Samvat ${d.samvat.vikram}, Shaka ${d.samvat.shaka}, the year ${say(SAMVATSARA[d.samvat.samvatsara], hi)}. It begins on ${fmtDate(d.new_year_day, hi)}.`}</p>
      <Table className="wrap" head={hi ? ["पद", "ग्रह", "किस पर असर", "कब से"] : ["Office", "Graha", "Looks after", "From"]} rows={d.officers.map((o) => ({ key: o.id, cells: [<b key="b">{say(OFFICE[o.id], hi)}</b>, <><G g={o.lord} hi={hi} /> <Tag k={officerTone(o.lord)}>{officerTone(o.lord) === "good" ? (hi ? "सौम्य" : "gentle") : hi ? "क्रूर" : "strict"}</Tag>{o.other && <span>{hi ? `या ${gname(o.other, hi)}` : `or ${gname(o.other, hi)}`}</span>}</>, say(OFFICE[o.id].of, hi), fmtTime(o.at, hi)] }))} />
      <p className="wb-hint in">{hi ? `राजा उस वार का स्वामी है जिस दिन ${city} में चैत्र शुक्ल 1 का सूर्योदय हो। बाक़ी पद उस वार से मिलते हैं जब सूर्य अपनी-अपनी राशि में जाता है।` : `The king is the lord of the weekday whose sunrise in ${city} falls in Chaitra Shukla 1. The others come from the weekday on which the Sun enters their signs.`}{nights && (hi ? " जहाँ सूर्य रात में राशि बदलता है वहाँ पंचांगों में मतभेद है: कुछ एक दिन का स्वामी लेते हैं, कुछ दूसरे का। दोनों लिखे हैं।" : " Where the Sun changes its sign at night almanacs differ: some take the lord of one day, some of the other. Both are given.")}</p>
    </section>
  );
}

function One({ one, place, now, hi, style, add, read, officers }: { one: Shown; place: { label: string; lat: number; lon: number; tzName: string }; now: string; hi: boolean; style: ToolProps["style"]; add: (list: Array<Omit<Client, "id">>) => Promise<void>; read: string; officers: MediniData | null }) {
  const where = { lat: place.lat, lon: place.lon, timezone: place.tzName }, city = place.label.split(",")[0];
  const [ring, setRing] = useState(false), [saving, setSaving] = useState(""), [pick, setPick] = useState<number | null>(null);
  const { data: c, error } = useTool<ChartData>("chart", { dob: one.at.slice(0, 10), tob: one.at.slice(11, 16), ...where });
  const india = useTool<ChartData>("chart", ring ? INDIA : null).data;
  const time = useTool<{ periods: DashaBit[] }>("medini/dasha", one.until ? { where, at: one.at, until: one.until, by: one.by } : null);
  if (!c || error) return <Wait error={error} hi={hi} />;
  const who = { id: "", name: `${one.name} ${one.at.slice(0, 4)}, ${city}`, dob: one.at.slice(0, 10), tob: one.at.slice(11, 16), place: place.label, lat: place.lat, lon: place.lon, tz: c.tz, note: "" } satisfies Client;
  const signs = Object.fromEntries(GRAHAS.map((g) => [g, c.planets[g].sign_index])) as Record<Graha, number>, all = stands(c, hi), india0 = ring ? india : null;
  const keep = async () => { setSaving("busy"); try { await add([{ name: who.name, dob: who.dob, tob: who.tob, place: who.place, lat: who.lat, lon: who.lon, timezone: place.tzName, note: "" } as Omit<Client, "id">]); } catch (e) { setSaving((e as Error).message); } };
  return (
    <>
      <section className="wb-verdict mid"><small>{city}, {fmtTime(one.at, hi)}</small><b>{one.name}</b>
        <span>{read && `${read}${hi ? "।" : "."} `}{one.until && (hi ? `असर ${fmtTime(one.until, hi)} तक (${gap(one.at, one.until, hi)})।` : `Read until ${fmtTime(one.until, hi)} (${gap(one.at, one.until, hi)}).`)}</span></section>
      <Glance hi={hi} lines={mediniLines(c, officers, time.data?.periods ?? null, now, hi)} />
      <div className="wb-split">
        <ChartCard title={ring ? (hi ? `${one.name}, घेरे में भारत 1947` : `${one.name}, India 1947 around it`) : one.name} saved={{ title: ring ? `${who.name}, ${hi ? "घेरे में भारत 1947" : "India 1947 around it"}` : who.name, sub: fmtTime(one.at, hi) }} client={who} hi={hi} lagna={c.lagna.sign_index} signs={signs} degrees={degreesOf(c)} retro={retroOf(c)} style={style} tapHouses pick={pick ? { house: pick } : null} onPick={(p) => setPick(p && "house" in p ? p.house : null)}
          ring={india0 ? { signs: Object.fromEntries(GRAHAS.map((g) => [g, india0.planets[g].sign_index])) as Record<Graha, number>, asc: india0.lagna.sign_index, retro: retroOf(india0) } : undefined} label={who.name}>
          <div className="wb-pad wb-links"><button type="button" className="wb-get" aria-pressed={ring} onClick={() => setRing(!ring)}>{ring ? (hi ? "भारत की कुंडली हटाएँ" : "Hide India's chart") : hi ? "घेरे में भारत (15 अगस्त 1947)" : "India (15 August 1947) around it"}</button>
            <button type="button" className="wb-get" disabled={saving === "busy"} onClick={keep}>{saving === "busy" ? (hi ? "सेव हो रही है" : "Saving") : hi ? "मेरी कुंडलियों में जोड़ें" : "Add to my charts"}</button></div>
          {saving && saving !== "busy" && <p className="wb-err in" role="alert">{pickMessageLang(saving, hi)}</p>}
          {india0 && <p className="wb-hint in">{hi ? `भारत की कुंडली का लग्न ${sname(india0.lagna.sign_index, hi)} है। यह लग्न उससे भाव ${lagnaFrom(india0, c)} में पड़ता है: ${say(NATION[lagnaFrom(india0, c) - 1], hi)}।` : `India's chart has ${sname(india0.lagna.sign_index, hi)} rising. This lagna falls in its house ${lagnaFrom(india0, c)}: ${say(NATION[lagnaFrom(india0, c) - 1], hi).toLowerCase()}.`}</p>}
        </ChartCard>
        <section className="wb-card"><header><h2>{hi ? "ग्रह" : "Grahas"}</h2></header><Table className="wrap" head={hi ? ["ग्रह", "कहाँ", "भाव"] : ["Graha", "Where", "House"]} rows={[{ key: "L", cells: [<b key="l">{hi ? "लग्न" : "Lagna"}</b>, <>{sname(c.lagna.sign_index, hi)} <span>{c.lagna.dms}</span></>, "1"] },
          ...GRAHAS.map((g) => { const p = c.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, <>{sname(p.sign_index, hi)} <span>{p.dms}</span> {p.is_exalted && <Tag k="good">{hi ? "उच्च" : "exalted"}</Tag>}{p.is_debilitated && <Tag k="bad">{hi ? "नीच" : "debilitated"}</Tag>}{p.is_own_sign && !p.is_exalted && <Tag k="good">{hi ? "स्वराशि" : "own sign"}</Tag>}{p.is_combust && <Tag k="bad">{hi ? "अस्त" : "combust"}</Tag>}{p.retrograde && g !== "Rahu" && g !== "Ketu" && <Tag>{hi ? "वक्री" : "retrograde"}</Tag>}</>, String(p.house)] }; })]} /></section>
      </div>
      <h2 className="wb-sub"><Word>{hi ? "देश के बारह भाव" : "The twelve houses of a country"}</Word></h2>
      <div className="wb-card"><div className="wb-nation">{all.map((s) => <button key={s.house} type="button" aria-pressed={pick === s.house} onClick={() => setPick(pick === s.house ? null : s.house)}><b>{s.house}. {say(NATION[s.house - 1], hi)}</b><Tag k={s.k}>{say(standWord(s), hi)}</Tag><span>{s.why}</span></button>)}</div>
        <p className="wb-hint in">{hi ? "गिनती: भाव का स्वामी उच्च, अपनी राशि, केंद्र या त्रिकोण में हो, भाव पर उसकी या शुभ ग्रह की दृष्टि हो तो सहारा; स्वामी नीच, अस्त या 6, 8, 12 में हो, या पाप ग्रह बैठे या देखें तो सावधानी। 3, 6 और 11 में पाप ग्रह का बैठना दोष नहीं।" : "How it is counted: a lord exalted, in its own sign, in a kendra or a trikona, and a look from it or from a benefic support the house; a lord debilitated, combust or in 6, 8 or 12, and malefics there or looking at it, ask for care. Malefics in 3, 6 and 11 do no harm."}</p></div>
      {one.until && <><h2 className="wb-sub"><Word>{hi ? "इस समय के भीतर विंशोत्तरी" : "Vimshottari within this time"}</Word></h2>
        {time.data && !time.busy ? <Drawn list={time.data.periods} from={one.at} to={one.until} {...{ c, now, hi, by: one.by }} /> : <Wait error={time.error} hi={hi} />}</>}
    </>
  );
}

/** The ten dashas of a drawn-together Vimshottari as a ribbon, and the antardashas of the open one. */
function Drawn({ list, from, to, c, now, hi, by }: { list: DashaBit[]; from: string; to: string; c: ChartData; now: string; hi: boolean; by: "sun" | "moon" }) {
  const live = running(list, now), [open, setOpen] = useState<number | null>(null), n = open ?? Math.max(0, live), m = list[n], t0 = Date.parse(from), whole = Date.parse(to) - t0, long = whole > 3 * 365.25 * 864e5, g = m.lord as Graha;
  const inner = (m.antardashas ?? []).filter((a) => a.end_time > from), t = (iso: string) => (whole < 200 * 864e5 ? fmtTime(iso, hi) : fmtDate(iso, hi));
  return (
    <>
      <div className="wb-life">{list.map((p, i) => {
        const a = Math.max(t0, Date.parse(p.start_time)), w = ((Date.parse(p.end_time) - a) / whole) * 100, G0 = p.lord as Graha, begin = a === t0 ? from : p.start_time;
        return <button key={p.start_time} type="button" className={i === n ? "on" : ""} style={{ width: `${w}%`, borderTopColor: GRAHA[G0].color }} title={`${gname(G0, hi)} ${t(begin)} – ${t(p.end_time)}`} aria-label={`${gname(G0, hi)} ${t(begin)} – ${t(p.end_time)}`} onClick={() => setOpen(i)}>
          <b className={`${w < 7 ? "short" : w < 13 ? "mid" : ""}${w < 2.2 ? " none" : w < 6 ? " few" : ""}`}><span>{gname(G0, hi)}</span><i>{hi ? GRAHA[G0].shortHi : GRAHA[G0].shortEn}</i></b>{w >= 9 && <small><span>{long ? fmtMonth(begin, hi) : fmtDate(begin, hi).replace(/ \d{4}$/, "")}</span></small>}</button>;
      })}<Needle x={((Date.parse(now) - t0) / whole) * 100} text={todayYear(now, hi)} /></div>
      <section className="wb-card"><header><h2>{hi ? `${gname(g, hi)} की दशा` : `${gname(g, hi)}'s dasha`}</h2></header>
        <p className="wb-pad top">{t(n === 0 ? from : m.start_time)} – {t(m.end_time)}. {hi ? `${gname(g, hi)} ${seat(c, g, hi)}: ${say(NATION[c.planets[g].house - 1], hi)}।` : `${gname(g, hi)} ${seat(c, g, hi)}: ${say(NATION[c.planets[g].house - 1], hi).toLowerCase()}.`}</p>
        <Table className="wrap" on={inner[running(inner, now)]?.start_time} head={hi ? ["अंतर्दशा", "कब से", "कब तक"] : ["Antardasha", "From", "To"]} rows={inner.map((a) => ({ key: a.start_time, cells: [<G key="g" g={a.lord as Graha} hi={hi} />, t(a.start_time < from ? from : a.start_time), t(a.end_time)] }))} />
        <p className="wb-hint in">{by === "moon" ? (hi ? "120 साल की विंशोत्तरी इस कुंडली के समय में समेटी गई है। चंद्र की कुंडली में समय तिथियों से नापा जाता है।" : "The 120 years of Vimshottari are drawn together into the time of this chart. In a chart of the Moon time is measured by tithis.") : hi ? "120 साल की विंशोत्तरी इस कुंडली के समय में समेटी गई है। समय सूर्य की चाल से नापा जाता है।" : "The 120 years of Vimshottari are drawn together into the time of this chart. Time is measured by the way of the Sun."}</p>
      </section>
    </>
  );
}
