"use client";
/** Transit calendar: a month of the sky for one birth, day by day, with every change marked and each day's Moon. */
import { useRef, useState } from "react";
import { birthOf, degMin, fmtTime, TARA_WORD, type Mood, type SkyDay, type SkyEvent, type SkyKind, type SkyMonthData, type Two } from "./data";
import { skymonthLines } from "./glance";
import { longDate, move } from "./Panchang";
import { matter, skyWord } from "./read";
import { City, nowIn, onMyClock, useHere } from "./Strips";
import { Term } from "./Term";
import { Csv, Dot, Glance, PageHead, say, sname, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { MOOD, NAKSHATRA, PAKSHA, tithi, VARA, starName } from "./words";

/** The changes in groups that can be shown or hidden. New and full Moons and eclipses always show; the Moon's own quick changes only in its day. */
const SHOW: Array<{ id: string; kinds: SkyKind[]; first: boolean } & Two> = [
  { id: "sign", kinds: ["sign"], first: true, hi: "राशि बदलना", en: "Sign changes" }, { id: "turn", kinds: ["retro", "direct"], first: true, hi: "वक्री और मार्गी", en: "Retrograde and direct" }, { id: "asta", kinds: ["sets", "rises"], first: true, hi: "अस्त और उदय", en: "Combustion" },
  { id: "meet", kinds: ["meet"], first: true, hi: "युति", en: "Conjunctions" }, { id: "birth", kinds: ["birth"], first: true, hi: "जन्म के ग्रहों पर", en: "On birth points" }, { id: "star", kinds: ["star"], first: false, hi: "नक्षत्र बदलना", en: "Star changes" }, { id: "pada", kinds: ["pada"], first: false, hi: "पद बदलना", en: "Pada changes" },
];
const ALWAYS: SkyKind[] = ["new_moon", "full_moon", "eclipse"];
const slow = (e: SkyEvent) => e.planet !== "Moon" || ALWAYS.includes(e.kind);
const keyOf = (e: SkyEvent) => `${e.at}${e.kind}${e.planet}${e.other ?? ""}`;

export default function SkyMonth({ client, hi, go }: ToolProps & { go: (tool: string, aim?: string) => void }) {
  const [place, setPlace] = useHere();
  const [now] = useState(() => nowIn(place.tzName));
  const [first, setFirst] = useState(() => `${now.slice(0, 7)}-01`);
  const [chosen, setChosen] = useState(now.slice(0, 10));
  const [shown, setShown] = useState<string[]>(() => SHOW.filter((s) => s.first).map((s) => s.id));
  const down = useRef<HTMLElement>(null);
  const { data: d, error, busy } = useTool<SkyMonthData>("transit/month", { birth: birthOf(client), month: { date: first, lat: place.lat, lon: place.lon, timezone: place.tzName } });
  const today = now.slice(0, 10), step = (n: number) => setFirst(move(first, "m", n)), jump = () => { setFirst(`${today.slice(0, 7)}-01`); setChosen(today); };
  const kinds = SHOW.filter((s) => shown.includes(s.id)).flatMap((s) => s.kinds), keep = (e: SkyEvent) => slow(e) && (ALWAYS.includes(e.kind) || kinds.includes(e.kind));
  const text = (e: SkyEvent) => skyWord(e, hi) + (e.kind === "eclipse" && !e.visible ? (hi ? ", यहाँ नहीं दिखेगा" : ", not seen here") : "");
  const head = hi ? ["कब", "क्या", "राशि और अंश", "लग्न से", "चंद्र से", "चंद्र से फल"] : ["When", "What", "Sign and degree", "From lagna", "From Moon", "Result from Moon"];
  const where = (e: SkyEvent) => `${sname(e.sign_index, hi)}${e.point ? ` ${degMin(e.point.degrees)}` : ""}`;
  const result = (e: SkyEvent) => (e.good === undefined ? null : e.good ? "good" : "bad");
  const rows = (list: SkyEvent[], time: boolean) => list.map((e) => ({ key: keyOf(e), cells: [
    time ? <b key="t">{e.at.slice(11, 16)}</b> : <b key="t">{fmtTime(e.at, hi)}</b>, <span key="w" className="wb-g"><Dot g={e.planet} />{text(e)}</span>, where(e), <>{e.from_lagna} <span>{matter(e.from_lagna, hi)}</span></>, e.from_moon,
    result(e) ? <Tag key="r" k={result(e) as Mood}>{e.good ? (hi ? "शुभ" : "Good") : hi ? "अशुभ" : "Not good"}</Tag> : "–"] }));
  const openAt = (key: string) => go("gochar", onMyClock(key.slice(0, 16), place.tzName));
  const list = d?.events.filter(keep) ?? [], of = (day: string) => list.filter((e) => e.at.slice(0, 10) === day);
  const one = d?.days.find((x) => x.date === chosen) ?? d?.days[0];
  const pick = (day: string) => { setChosen(day); if (window.innerWidth <= 900) requestAnimationFrame(() => down.current?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  return (
    <section className={busy && d ? "wb-busy" : ""}>
      <PageHead term="gochar" title={hi ? "गोचर कैलेंडर" : "Transit calendar"} sub={hi ? "महीने का हर बदलाव, इस कुंडली के हिसाब से। दिन को दबाएँ, नीचे पूरा दिन खुलेगा।" : "Every change of the month, read for this chart. Press a day to open it below."}>
        {d && <Csv hi={hi} name={`${client.name} ${hi ? "गोचर कैलेंडर" : "transit calendar"} ${d.month}`} rows={() => [head, ...d.events.map((e) => [e.at.replace("T", " "), text(e), where(e), e.from_lagna, e.from_moon, e.good === undefined ? "" : e.good ? (hi ? "शुभ" : "Good") : hi ? "अशुभ" : "Not good"]), [], hi ? ["तारीख़", "वार", "तिथि", "चंद्र राशि", "नक्षत्र", "चंद्र से भाव", "चंद्र बल", "तारा"] : ["Date", "Weekday", "Tithi", "Moon sign", "Nakshatra", "Moon's house", "Chandra bala", "Tara"], ...d.days.map((x) => [x.date, say(VARA[x.weekday], hi), say(tithi(x.tithi), hi), sname(x.moon.sign_index, hi), starName(x.moon.nakshatra, hi), x.from_moon, say(MOOD[x.chandra], hi), say(TARA_WORD[x.tara], hi)])]} />}
      </PageHead>
      <div className="wb-clock">
        <span className="wb-step big"><button type="button" aria-label={hi ? "पिछला महीना" : "Last month"} disabled={first <= "1801-01-01"} onClick={() => step(-1)}>‹</button><b>{longDate(first, hi, {})}</b><button type="button" aria-label={hi ? "अगला महीना" : "Next month"} disabled={first >= "2398-12-01"} onClick={() => step(1)}>›</button></span>
        <button type="button" className="wb-link" onClick={jump}>{hi ? "यह महीना" : "This month"}</button>
        <City place={place} set={setPlace} hi={hi} />
      </div>
      <div className="wb-chips wb-ask" role="group" aria-label={hi ? "क्या दिखाएँ" : "What to show"}>{SHOW.map((s) => <button key={s.id} type="button" aria-pressed={shown.includes(s.id)} onClick={() => setShown((l) => (l.includes(s.id) ? l.filter((x) => x !== s.id) : [...l, s.id]))}>{say(s, hi)}</button>)}</div>
      {error || !d || !one ? <Wait error={error} hi={hi} /> : <>
        <Glance hi={hi} lines={skymonthLines(d, hi)} />
        <div className="wb-cal sky">
          {VARA.map((v) => <b key={v.en}>{hi ? <>{v.hi.slice(0, -3)}<span>वार</span></> : <>{v.en.slice(0, 3)}<span>{v.en.slice(3)}</span></>}</b>)}
          {Array.from({ length: d.days[0].weekday }, (_, i) => <i key={i} />)}
          {d.days.map((x) => { const ev = of(x.date), moon = ev.find((e) => e.kind === "new_moon" || e.kind === "full_moon"), rest = ev.filter((e) => e !== moon); return (
            <button key={x.date} type="button" className={`${x.date === today ? "today" : ""}${x.weekday === 0 ? " sun" : ""}`} aria-pressed={x.date === one.date} onClick={() => pick(x.date)} aria-label={`${longDate(x.date, hi, { day: "numeric" })}: ${ev.map(text).join(", ") || say(VARA[x.weekday], hi)}`}>
              <strong>{+x.date.slice(8)}{moon && <i className={moon.kind === "full_moon" ? "full" : "dark"} aria-hidden="true" />}</strong>
              <small className={x.chandra}>{hi ? "चंद्र" : "Moon"} {x.from_moon}</small>
              <span className="dots" aria-hidden="true">{rest.slice(0, 6).map((e) => <Dot key={keyOf(e)} g={e.planet} />)}</span>
              {rest.slice(0, 3).map((e) => <em key={keyOf(e)}><Dot g={e.planet} />{text(e)}</em>)}{rest.length > 3 && <em className="more">{hi ? `और ${rest.length - 3}` : `${rest.length - 3} more`}</em>}</button>); })}
          {Array.from({ length: (7 - ((d.days[0].weekday + d.days.length) % 7)) % 7 }, (_, i) => <i key={`e${i}`} />)}
        </div>
        <p className="wb-key wb-daytags"><span>{hi ? "चंद्र के साथ का अंक: जन्म के चंद्र से उस दिन का चंद्र किस भाव में है।" : "The number beside Moon: that day's Moon counted from the birth Moon."}</span> <Tag k="good">{hi ? "अच्छा" : "Good"}</Tag><Tag k="mid">{hi ? "मध्यम" : "Middling"}</Tag><Tag k="bad">{hi ? "टालें" : "Avoid"}</Tag></p>
        <section className="wb-card wb-oneday" ref={down}><header><h2>{longDate(one.date, hi, { day: "numeric" })}, {say(VARA[one.weekday], hi)}</h2></header>
          <DayFacts x={one} hi={hi} />
          <Table head={[hi ? "समय" : "Time", ...head.slice(1)]} press={openAt} rows={rows(d.events.filter((e) => e.at.slice(0, 10) === one.date), true)} />
          <p className="wb-hint in">{hi ? "इस दिन का हर बदलाव, चंद्र के नक्षत्र और पद भी। समय को दबाएँ, उस घड़ी का गोचर खुलेगा।" : "Every change of this day, the Moon's stars and padas too. Press a time to open its transits."}</p></section>
        <section className="wb-card wb-gap"><header><h2>{hi ? "पूरे महीने के बदलाव" : "The month's changes"}</h2></header>
          {list.length ? <Table head={head} press={openAt} rows={rows(list, false)} /> : <p className="wb-empty wb-pad">{hi ? "इस चुनाव में इस महीने कुछ नहीं।" : "Nothing this month in what is chosen above."}</p>}</section>
      </>}
    </section>
  );
}

function DayFacts({ x, hi }: { x: SkyDay; hi: boolean }) {
  const t = TARA_WORD[x.tara];
  return (
    <dl className="wb-facts wb-pad">
      <div><dt>{hi ? "सूर्योदय की तिथि" : "Tithi at sunrise"}</dt><dd>{x.tithi === 14 || x.tithi === 29 ? "" : `${say(PAKSHA(x.tithi), hi)} `}{say(tithi(x.tithi), hi)}</dd></div>
      <div><dt>{hi ? "चंद्र" : "Moon"}</dt><dd>{sname(x.moon.sign_index, hi)}, {say(NAKSHATRA[Math.floor(x.moon.longitude / (360 / 27) + 1e-9) % 27], hi)}</dd></div>
      <div><dt><Term id="chandrabala">{hi ? "चंद्र बल" : "Chandra bala"}</Term></dt><dd><Tag k={x.chandra}>{x.chandra === "good" ? (hi ? "अच्छा" : "Good") : x.chandra === "mid" ? (hi ? "मध्यम" : "Middling") : hi ? "टालें" : "Avoid"}</Tag>{hi ? `भाव ${x.from_moon}` : `house ${x.from_moon}`}</dd></div>
      <div><dt><Term id="tarabala">{hi ? "तारा बल" : "Tara bala"}</Term></dt><dd><Tag k={t.good === null ? "mid" : t.good ? "good" : "bad"}>{say(t, hi)}</Tag></dd></div>
    </dl>
  );
}
