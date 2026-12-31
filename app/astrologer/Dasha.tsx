"use client";
import { useEffect, useState } from "react";
import type { Place } from "@/components/PlaceSearch";
import { fmtDate, GRAHA, nowAt, running, SIGN_LORD, subPeriods, type ChartData, type Client, type Period } from "./data";
import { dashaLines } from "./glance";
import { dashaAt } from "./read";
import { City, inZone, useHere } from "./Strips";
import { Term, useHelp, Word } from "./Term";
import { Csv, Dot, Glance, gname, Life, SendText, sname, Switch, todayYear, useAnswer } from "./ui";

const LEVELS = [
  { hi: "महादशा", en: "Maha" }, { hi: "अंतर्दशा", en: "Antar" }, { hi: "प्रत्यंतर", en: "Pratyantar" },
  { hi: "सूक्ष्म", en: "Sookshma" }, { hi: "प्राण", en: "Prana" },
];

export interface DashaState {
  /** The opened period of each level; `lists[i]` is where `path[i]` was chosen from. */
  path: Period[]; lists: Period[][]; at: string; isNow: boolean; busy: boolean; failed: boolean;
  open: (level: number, p: Period) => void;
  into: (maha: Period, antar: Period) => void;
  back: (level: number) => void;
  goTo: (at: string | null) => void;
  /** Whose clock the dates are shown on: the birth place's, or that of the city the person lives in now. */
  by: "birth" | "city"; setBy: (by: "birth" | "city") => void; city: Place; setCity: (p: Place) => void; clock: Clock;
}
/** Turns a moment on the birth's clock into the clock the dates are shown on. */
type Clock = (iso: string) => string;
const BIRTH: Clock = (iso) => iso;

/** One dasha browser shared by the small panel and the full page, so both always show the same period. */
export function useDasha(chart: ChartData | null): DashaState {
  const [state, setState] = useState<{ chart: ChartData | null; path: Period[]; lists: Period[][]; at: string; isNow: boolean }>({ chart: null, path: [], lists: [], at: "", isNow: true });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [by, setBy] = useState<"birth" | "city">("birth"), [city, setCity] = useHere("wb-dashacity", true);
  const clock: Clock = by === "city" && chart ? (iso) => inZone(iso, chart.tz, city.tzName) : BIRTH;

  async function walk(c: ChartData, at: string, isNow: boolean) {
    setBusy(true); setFailed(false);
    const path: Period[] = [], lists: Period[][] = [c.dasha.maha];
    try {
      for (let level = 0; level < 5; level++) {
        const i = running(lists[level], at);
        if (i < 0) break;
        path.push(lists[level][i]);
        if (level < 4) lists.push(await subPeriods(lists[level][i], c.tz));
      }
    } catch { setFailed(true); }
    setState({ chart: c, path, lists, at, isNow });
    setBusy(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a new chart starts from its running dasha, which is fetched
    if (chart) void walk(chart, nowAt(chart.tz), true);
  }, [chart]);

  async function open(level: number, p: Period) {
    const path = [...state.path.slice(0, level), p], lists = state.lists.slice(0, level + 1);
    setFailed(false);
    if (level < 4) {
      setBusy(true);
      try { lists.push(await subPeriods(p, chart!.tz)); } catch { setFailed(true); }
      setBusy(false);
    }
    setState((s) => ({ ...s, path, lists }));
  }
  /** A mahadasha and one of its antardashas in one step. */
  async function into(maha: Period, antar: Period) {
    const lists = [chart!.dasha.maha, maha.antardashas ?? []];
    setFailed(false); setBusy(true);
    try { lists.push(await subPeriods(antar, chart!.tz)); } catch { setFailed(true); }
    setBusy(false);
    setState((s) => ({ ...s, path: [maha, antar], lists }));
  }
  const back = (level: number) => setState((s) => ({ ...s, path: s.path.slice(0, level), lists: s.lists.slice(0, level + 1) }));
  const goTo = (at: string | null) => { if (chart) void walk(chart, at ?? nowAt(chart.tz), at === null); };
  const live = state.chart === chart;
  return { path: live ? state.path : [], lists: live ? state.lists : [], at: state.at, isNow: state.isNow, busy, failed, open, into, back, goTo, by, setBy, city, setCity, clock };
}

function when(p: Period, level: number, hi: boolean, clock: Clock) {
  const t = (birth: string) => { const iso = clock(birth); return show(iso, level, hi); };
  return { from: t(p.start_time), to: t(p.end_time) };
}
const show = (iso: string, level: number, hi: boolean) => fmtDate(iso, hi) + (level > 2 ? `, ${iso.slice(11, 16)}` : "");
const age = (iso: string, dob: string) => Math.max(0, Math.floor((Date.parse(iso.slice(0, 10)) - Date.parse(dob)) / 31556952000));

function Row({ p, level, on, now, at, dob, hi, onClick, clock = BIRTH }: { clock?: Clock; p: Period; level: number; on: boolean; now: boolean; at: string; dob: string; hi: boolean; onClick?: () => void }) {
  const { from, to } = when(p, level, hi, clock);
  const done = now ? ((Date.parse(at) - Date.parse(p.start_time)) / (Date.parse(p.end_time) - Date.parse(p.start_time))) * 100 : 0;
  return (
    <button type="button" className={`wb-row${on ? " on" : ""}${now ? " now" : ""}`} onClick={onClick} disabled={!onClick} aria-pressed={on}>
      <Dot g={p.lord} />
      <b>{hi ? GRAHA[p.lord].hi : GRAHA[p.lord].en}</b>
      {level === 0 && <em>{hi ? `आयु ${age(p.start_time, dob)}–${age(p.end_time, dob)}` : `age ${age(p.start_time, dob)}–${age(p.end_time, dob)}`}</em>}
      <span className="wb-when">{from}<br />{to} {hi ? "तक" : ""}</span>
      {now && <span className="wb-bar"><u style={{ width: `${done}%` }} /></span>}
    </button>
  );
}

export function DashaDate({ d, hi }: { d: DashaState; hi: boolean }) {
  return (
    <div className="wb-dashadate">
      <label>{hi ? "इस तारीख़ की दशा" : "Dasha on this date"}
        <input type="date" value={d.at.slice(0, 10)} min="1800-01-01" max="2399-12-31" onChange={(e) => e.target.value.length === 10 && d.goTo(`${e.target.value}T12:00`)} />
      </label>
      {!d.isNow && <button type="button" className="wb-link" onClick={() => d.goTo(null)}>{hi ? "आज पर लौटें" : "Back to today"}</button>}
    </div>
  );
}

/** For someone born in one zone and living in another: the same moments on the clock they live by. */
function DashaClock({ d, hi }: { d: DashaState; hi: boolean }) {
  return (
    <div className="wb-clock wb-dashaclock"><span>{hi ? "तारीख़ और समय किस घड़ी से:" : "Dates and times on the clock of:"}</span>
      <Switch value={d.by} set={d.setBy} label={hi ? "किस घड़ी से" : "Which clock"} options={[["birth", hi ? "जन्म स्थान" : "Birth place"], ["city", hi ? "दूसरा शहर" : "Another city"]]} />
      {d.by === "city" && <City place={d.city} set={d.setCity} hi={hi} />}</div>
  );
}

/** The narrow form: the opened chain on top, one list of nine below. */
export function DashaPanel({ d, dob, hi, onFull }: { d: DashaState; dob: string; hi: boolean; onFull?: () => void }) {
  // start on the antardashas of the running mahadasha: that is what gets read first
  const [level, setLevel] = useState(1);
  const shown = Math.min(level, Math.max(0, d.lists.length - 1));
  const list = d.lists[shown] ?? [];
  const nowI = running(list, d.at);
  return (
    <section className="wb-card wb-dasha">
      <header><h2><Word>{hi ? "विंशोत्तरी दशा" : "Vimshottari dasha"}</Word></h2>{onFull && <button type="button" className="wb-link" onClick={onFull}>{hi ? "पाँचों स्तर देखें" : "All five levels"}</button>}</header>
      <DashaDate d={d} hi={hi} />
      {!onFull ? <DashaClock d={d} hi={hi} /> : d.by === "city" && <p className="wb-hint in">{hi ? `तारीख़ें ${d.city.label.split(",")[0]} की घड़ी से।` : `Dates on the clock of ${d.city.label.split(",")[0]}.`}</p>}
      <div className="wb-chain" role="tablist" aria-label={hi ? "दशा का स्तर" : "Dasha level"}>
        {LEVELS.map((l, i) => (
          <button key={i} type="button" role="tab" aria-selected={shown === i} disabled={i >= d.lists.length} className={shown === i ? "on" : ""} onClick={() => setLevel(i)}>
            <small>{hi ? l.hi : l.en}</small>
            <b>{d.path[i] ? <><Dot g={d.path[i].lord} />{hi ? GRAHA[d.path[i].lord].hi : GRAHA[d.path[i].lord].en}</> : "–"}</b>
          </button>
        ))}
      </div>
      <div className={`wb-rows${d.busy ? " busy" : ""}`}>
        {list.map((p, i) => <Row key={p.start_time + p.lord} p={p} level={shown} dob={dob} hi={hi} at={d.at} now={i === nowI} on={d.path[shown] === p} clock={d.clock}
          onClick={() => { d.open(shown, p); if (shown < 4) setLevel(shown + 1); }} />)}
      </div>
      {d.failed && <p className="wb-err">{hi ? "यह दशा नहीं खुली। फिर से दबाएँ।" : "This period did not open. Press it again."}</p>}
    </section>
  );
}

/** Nine periods in one line, each with its own "from" and "to" under the name; the running one stands out as a whole, and the flag over it says today's date (the reader's own, not the birth place's). */
function Nine({ list, at, dob, hi, months, note, said, open, chosen }: { list: Period[]; chosen?: Period; at: string; dob: string; hi: boolean; months?: boolean; note?: string; said: (p: Period) => string; open: (p: Period) => void }) {
  const now = running(list, at), t = Date.parse(at), birth = `${dob}T00:00`, x = ((now + 0.5) / list.length) * 100, today = nowAt(-new Date().getTimezoneOffset() / 60);
  const gone = (p: Period) => Math.max(0, Math.min(100, ((t - Date.parse(p.start_time)) / (Date.parse(p.end_time) - Date.parse(p.start_time))) * 100));
  const when = (iso: string) => { const [, m, y] = fmtDate(iso < birth ? birth : iso, hi).split(" "); return <span>{months && <u>{m}</u>}{y}</span>; };
  return (
    <div className={`wb-nine${hi ? "" : " en"}${months ? " months" : ""}`} style={{ gridTemplateColumns: `auto repeat(${list.length}, minmax(0, 1fr))` }}>
      {now >= 0 ? <p style={{ "--x": `${x}%` } as React.CSSProperties}><b>{hi ? "आज" : "Today"} {fmtDate(today, hi)}, {hi ? "उम्र" : "age"} {age(today, dob)}</b></p> : <p className="off">{note}</p>}
      <div aria-hidden="true"><span>{hi ? "से" : "From"}</span><span>{hi ? "तक" : "To"}</span></div>
      {list.map((p, i) => (
        <button key={p.start_time} type="button" className={`${i === now ? "on" : p.end_time <= at ? "gone" : ""}${p === chosen ? " chosen" : ""}`} aria-current={i === now || undefined} aria-label={said(p)} title={said(p)} onClick={() => open(p)}>
          <b>{hi || p.lord.length < 5 ? gname(p.lord, hi) : p.lord.slice(0, 3)}</b>
          <i style={{ color: GRAHA[p.lord].color }}><s style={{ width: `${gone(p)}%` }} /></i>
          {when(p.start_time)}{when(p.end_time)}
        </button>
      ))}
    </div>
  );
}

/** On a phone, over the chart: the running mahadasha and antardasha as two tabs, and the nine periods of the pressed one in a line. A mahadasha opens its antardashas here, an antardasha opens the dasha page. */
export function DashaNow({ chart, dob, hi, open, all }: { chart: ChartData; dob: string; hi: boolean; open: (maha: Period, antar: Period) => void; all: () => void }) {
  const at = nowAt(chart.tz), { maha, antar } = dashaAt(chart, at), [into, setInto] = useState<Period | null>(null);
  if (!maha || !antar) return null;
  const birth = `${dob}T00:00`, other = into && into !== maha ? into : null, till = (iso: string) => (hi ? `${iso} तक` : `to ${iso}`), from = (p: Period) => (p.start_time < birth ? birth : p.start_time), years = (p: Period) => `${from(p).slice(0, 4)}–${p.end_time.slice(0, 4)}`, ageAt = (iso: string) => age(iso < birth ? birth : iso, dob), span = (p: Period) => `${fmtDate(p.start_time, hi)} – ${fmtDate(p.end_time, hi)}`;
  const name = (p: Period, k: 0 | 1) => `${gname(p.lord, hi)} ${hi ? ["महादशा", "अंतर्दशा"][k] : ["mahadasha", "antardasha"][k]}, ${span(p)}`;
  return (
    <div className="wb-now">
      <div className="wb-nowtabs">
        <button type="button" aria-pressed={!into} onClick={() => setInto(null)}><small>{hi ? "महादशा" : "Mahadasha"}</small><b>{gname(maha.lord, hi)}</b><em>{years(maha)}</em></button>
        <button type="button" aria-pressed={!!into} onClick={() => setInto(into ?? maha)}>
          {other ? <><small>{hi ? `${gname(other.lord, hi)} की अंतर्दशा` : `Within ${other.lord}`}</small><b>{years(other)}</b></>
            : <><small>{hi ? "अंतर्दशा" : "Antardasha"}</small><b>{gname(antar.lord, hi)}</b><em>{till(fmtDate(antar.end_time, hi))}</em></>}
        </button>
        <button type="button" className="all" onClick={all}>{hi ? "सभी" : "All"} ›</button>
      </div>
      {into ? <Nine key={into.start_time} {...{ at, dob, hi }} months list={(into.antardashas ?? []).filter((p) => p.end_time > birth)} note={hi ? `${gname(into.lord, hi)} महादशा: उम्र ${ageAt(into.start_time)} से ${ageAt(into.end_time)}` : `${into.lord} mahadasha: age ${ageAt(into.start_time)} to ${ageAt(into.end_time)}`} said={(p) => name(p, 1)} open={(p) => open(into, p)} />
        : <Nine {...{ at, dob, hi }} list={chart.dasha.maha} said={(p) => name(p, 0)} open={setInto} />}
    </div>
  );
}

/** The nine mahadashas from birth to 120 as one ribbon, with a needle on today (or the chosen day). */
export function LifeLine({ chart, dob, hi, at, isNow, chosen, open }: { chart: ChartData; dob: string; hi: boolean; at: string; isNow: boolean; chosen?: Period; open: (p: Period) => void }) {
  const maha = chart.dasha.maha, t0 = Date.parse(dob), t1 = Date.parse(maha[8].end_time), x = Date.parse(at);
  return <Life hi={hi} label={hi ? "पूरे जीवन की महादशाएँ" : "Mahadashas of the whole life"} x={((x - t0) / (t1 - t0)) * 100} text={isNow ? todayYear(at, hi) : fmtDate(at, hi)} list={maha.map((p) => {
    const from = Math.max(t0, Date.parse(p.start_time)), w = ((Date.parse(p.end_time) - from) / (t1 - t0)) * 100, since = (from === t0 ? dob : p.start).slice(0, 4), till = p.end.slice(0, 4);
    return { key: p.start_time, name: gname(p.lord, hi), short: hi ? GRAHA[p.lord].shortHi : GRAHA[p.lord].shortEn, color: GRAHA[p.lord].color, w, when: `${since}–${till}`, span: [since, till],
      on: chosen === p, now: p.start_time <= at && at < p.end_time, open: () => open(p) };
  })} />;
}

/** What the opened periods come to: the running ones, or those of the chosen day. */
export function DashaGlance({ d, client, chart, hi }: { d: DashaState; client: Client; chart: ChartData; hi: boolean }) {
  const { glance } = useHelp(), { data, busy, error } = useAnswer("yoga", client, glance);
  return <Glance hi={hi} error={error} lines={data && !busy && d.path.length ? dashaLines(d.path, chart, data, hi) : null} />;
}

/** The wide form: a life line, then five columns from mahadasha to prana. */
/** Both ways to take it along: every antardasha of the life for Excel, and the opened mahadasha as a message. */
export function DashaTake({ d, chart, client, hi }: { d: DashaState; chart: ChartData; client: Client; hi: boolean }) {
  const { clock } = d, maha = d.path[0], list = maha ? d.lists[1] ?? [] : [], nowI = running(list, nowAt(chart.tz)), day = (iso: string) => fmtDate(clock(iso), hi);
  const message = maha && [`*${client.name}: ${hi ? "विंशोत्तरी दशा" : "Vimshottari dasha"}*`, hi ? `${gname(maha.lord, hi)} महादशा, ${day(maha.start_time)} से ${day(maha.end_time)} तक` : `${gname(maha.lord, hi)} mahadasha, ${day(maha.start_time)} to ${day(maha.end_time)}`, "",
    `*${hi ? "अंतर्दशाएँ" : "Antardashas"}*`, ...list.map((p, i) => `• ${gname(p.lord, hi)}: ${day(p.start_time)} – ${day(p.end_time)}${i === nowI ? (hi ? " (अभी चल रही है)" : " (running now)") : ""}`),
    ...(d.by === "city" ? ["", hi ? `तारीख़ें ${d.city.label.split(",")[0]} की घड़ी से।` : `Dates on the clock of ${d.city.label.split(",")[0]}.`] : [])].join("\n");
  return (
    <>
      <Csv hi={hi} name={`${client.name} ${hi ? "विंशोत्तरी दशा" : "vimshottari"}`} rows={() => [hi ? ["महादशा", "अंतर्दशा", "कब से", "कब तक"] : ["Mahadasha", "Antardasha", "From", "To"], ...chart.dasha.maha.flatMap((p) => (p.antardashas ?? []).map((a) => [gname(p.lord, hi), gname(a.lord, hi), clock(a.start_time).replace("T", " "), clock(a.end_time).replace("T", " ")]))]} />
      {message && list.length > 0 && <SendText hi={hi} text={message} />}
    </>
  );
}

export const balanceText = ({ dasha: { balance: b } }: ChartData, hi: boolean) => (hi ? `जन्म पर ${GRAHA[b.lord].hi} दशा शेष: ${b.years} वर्ष ${b.months} माह ${b.days} दिन` : `Balance at birth: ${GRAHA[b.lord].en}, ${b.years}y ${b.months}m ${b.days}d`);

/** Where the lords of the opened mahadasha, antardasha and pratyantar stand and what they rule. */
function Lords({ d, chart, hi }: { d: DashaState; chart: ChartData; hi: boolean }) {
  if (!d.path.length) return null;
  return <p className="wb-told wb-lords">{d.path.slice(0, 3).map((p, i) => { const g = chart.planets[p.lord], rules = SIGN_LORD.flatMap((l, s) => (l === p.lord ? [((s - chart.lagna.sign_index + 12) % 12) + 1] : [])).sort((x, y) => x - y); return (
    <span key={i}><small>{hi ? LEVELS[i].hi : LEVELS[i].en}</small><b><Dot g={p.lord} />{gname(p.lord, hi)}</b> {hi ? `भाव ${g.house}, ${sname(g.sign_index, hi)}${rules.length ? `, स्वामी ${rules.join(", ")}` : ""}` : `house ${g.house}, ${sname(g.sign_index, hi)}${rules.length ? `, rules ${rules.join(", ")}` : ""}`}</span>); })}</p>;
}

/** The same on a phone, one part under the other: the whole life in one line, the lords, then one list of nine at a time. */
export function DashaPhone({ d, chart, client, hi }: { d: DashaState; chart: ChartData; client: Client; hi: boolean }) {
  const name = (p: Period) => `${gname(p.lord, hi)} ${hi ? "महादशा" : "mahadasha"}, ${fmtDate(p.start_time, hi)} – ${fmtDate(p.end_time, hi)}`;
  return (
    <>
      <DashaGlance {...{ d, client, chart, hi }} />
      <section className="wb-card wb-lifenine"><header><h2>{hi ? "पूरे जीवन की महादशाएँ" : "Mahadashas of the whole life"}</h2></header>
        <Nine at={nowAt(chart.tz)} dob={client.dob} hi={hi} list={chart.dasha.maha} said={name} chosen={d.path[0]} open={(p) => d.open(0, p)} /></section>
      <Lords {...{ d, chart, hi }} />
      <DashaPanel d={d} dob={client.dob} hi={hi} />
    </>
  );
}

export function DashaFull({ d, chart, client, hi }: { d: DashaState; chart: ChartData; client: Client; hi: boolean }) {
  const { dob } = client;
  const { clock } = d;
  return (
    <section className="wb-full">
      <header className="wb-pagehead">
        <div>
          <h1>{hi ? "विंशोत्तरी दशा" : "Vimshottari dasha"}<Term id="vimshottari" chip /></h1>
          <p>{balanceText(chart, hi)}</p>
        </div>
        <div className="wb-actions"><DashaDate d={d} hi={hi} /><DashaTake {...{ d, chart, client, hi }} /></div>
      </header>
      <DashaGlance {...{ d, client, chart, hi }} />
      <LifeLine {...{ chart, dob, hi }} at={d.at} isNow={d.isNow} chosen={d.path[0]} open={(p) => d.open(0, p)} />
      <Lords {...{ d, chart, hi }} />
      <DashaClock d={d} hi={hi} />
      <div className={`wb-cols${d.busy ? " busy" : ""}`}>
        {LEVELS.map((l, i) => {
          const list = d.lists[i] ?? [];
          const nowI = running(list, d.at);
          return (
            <div key={i} className="wb-col">
              <h2>{hi ? l.hi : l.en}</h2>
              {list.length === 0 && <p className="wb-empty">{hi ? "बाईं ओर कोई दशा दबाएँ" : "Press a period on the left"}</p>}
              {list.map((p, k) => <Row key={p.start_time + p.lord} p={p} level={i} dob={dob} hi={hi} at={d.at} now={k === nowI} on={d.path[i] === p} clock={clock} onClick={i < 4 ? () => d.open(i, p) : undefined} />)}
            </div>
          );
        })}
      </div>
      {d.failed && <p className="wb-err">{hi ? "यह दशा नहीं खुली। फिर से दबाएँ।" : "This period did not open. Press it again."}</p>}
    </section>
  );
}
