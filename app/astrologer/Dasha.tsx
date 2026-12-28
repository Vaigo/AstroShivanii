"use client";
import { useEffect, useState } from "react";
import type { Place } from "@/components/PlaceSearch";
import { fmtDate, GRAHA, nowAt, running, SIGN_LORD, subPeriods, type ChartData, type Client, type Period } from "./data";
import { dashaLines } from "./glance";
import { City, inZone, useHere } from "./Strips";
import { Term, useHelp, Word } from "./Term";
import { Csv, Dot, Glance, gname, Needle, SendText, sname, Switch, todayYear, useAnswer } from "./ui";

const LEVELS = [
  { hi: "महादशा", en: "Maha" }, { hi: "अंतर्दशा", en: "Antar" }, { hi: "प्रत्यंतर", en: "Pratyantar" },
  { hi: "सूक्ष्म", en: "Sookshma" }, { hi: "प्राण", en: "Prana" },
];

export interface DashaState {
  /** The opened period of each level; `lists[i]` is where `path[i]` was chosen from. */
  path: Period[]; lists: Period[][]; at: string; isNow: boolean; busy: boolean; failed: boolean;
  open: (level: number, p: Period) => void;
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
  const back = (level: number) => setState((s) => ({ ...s, path: s.path.slice(0, level), lists: s.lists.slice(0, level + 1) }));
  const goTo = (at: string | null) => { if (chart) void walk(chart, at ?? nowAt(chart.tz), at === null); };
  const live = state.chart === chart;
  return { path: live ? state.path : [], lists: live ? state.lists : [], at: state.at, isNow: state.isNow, busy, failed, open, back, goTo, by, setBy, city, setCity, clock };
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

/** The nine mahadashas from birth to 120 as one ribbon, with a needle on today (or the chosen day). */
export function LifeLine({ chart, dob, hi, at, isNow, chosen, open }: { chart: ChartData; dob: string; hi: boolean; at: string; isNow: boolean; chosen?: Period; open: (p: Period) => void }) {
  const maha = chart.dasha.maha, t0 = Date.parse(dob), t1 = Date.parse(maha[8].end_time), x = Date.parse(at);
  return (
      <div className="wb-life" aria-label={hi ? "पूरे जीवन की महादशाएँ" : "Mahadashas of the whole life"}>
        {maha.map((p) => {
          const from = Math.max(t0, Date.parse(p.start_time)), w = ((Date.parse(p.end_time) - from) / (t1 - t0)) * 100, since = (from === t0 ? dob : p.start).slice(0, 4);
          return (
            <button key={p.start_time} type="button" className={chosen === p ? "on" : ""} style={{ width: `${w}%`, borderTopColor: GRAHA[p.lord].color }} onClick={() => open(p)}
              title={`${gname(p.lord, hi)} ${since}–${p.end.slice(0, 4)}`} aria-label={`${gname(p.lord, hi)} ${since}–${p.end.slice(0, 4)}`}>
              <b className={w < (hi ? 6 : 7) ? "short" : w < 12 ? "mid" : ""}><span>{gname(p.lord, hi)}</span><i>{hi ? GRAHA[p.lord].shortHi : GRAHA[p.lord].shortEn}</i></b>{w >= 4 && <small>{since}<span>–{p.end.slice(0, 4)}</span></small>}
            </button>
          );
        })}
        <Needle x={((x - t0) / (t1 - t0)) * 100} text={isNow ? todayYear(at, hi) : fmtDate(at, hi)} />
      </div>
  );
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

export function DashaFull({ d, chart, client, hi }: { d: DashaState; chart: ChartData; client: Client; hi: boolean }) {
  const { dob } = client;
  const b = chart.dasha.balance;
  const { clock } = d;
  return (
    <section className="wb-full">
      <header className="wb-pagehead">
        <div>
          <h1>{hi ? "विंशोत्तरी दशा" : "Vimshottari dasha"}<Term id="vimshottari" chip /></h1>
          <p>{hi ? `जन्म पर ${GRAHA[b.lord].hi} दशा शेष: ${b.years} वर्ष ${b.months} माह ${b.days} दिन` : `Balance at birth: ${GRAHA[b.lord].en}, ${b.years}y ${b.months}m ${b.days}d`}</p>
        </div>
        <div className="wb-actions"><DashaDate d={d} hi={hi} /><DashaTake {...{ d, chart, client, hi }} /></div>
      </header>
      <DashaGlance {...{ d, client, chart, hi }} />
      <LifeLine {...{ chart, dob, hi }} at={d.at} isNow={d.isNow} chosen={d.path[0]} open={(p) => d.open(0, p)} />
      {d.path.length > 1 && <p className="wb-told">{d.path.slice(0, 3).map((p, i) => { const g = chart.planets[p.lord], rules = SIGN_LORD.flatMap((l, s) => (l === p.lord ? [((s - chart.lagna.sign_index + 12) % 12) + 1] : [])).sort((x, y) => x - y); return (
        <span key={i}><small>{hi ? LEVELS[i].hi : LEVELS[i].en}</small><b><Dot g={p.lord} />{gname(p.lord, hi)}</b> {hi ? `भाव ${g.house}, ${sname(g.sign_index, hi)}${rules.length ? `, स्वामी ${rules.join(", ")}` : ""}` : `house ${g.house}, ${sname(g.sign_index, hi)}${rules.length ? `, rules ${rules.join(", ")}` : ""}`}</span>); })}</p>}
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
