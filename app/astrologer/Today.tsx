"use client";
/** The astrologer's day: whose dasha changes, who has a birthday, whom to speak to again, and the next move of Saturn and Jupiter. */
import { useState } from "react";
import { fmtDate, HERE_TZ, mod12, nowAt, type Client, type DayData, type Graha, type TodayChange, type TodayData, type TodayTurn } from "./data";
import { useMark } from "./desk";
import DeskIcon from "./DeskIcon";
import { stampOf, waText } from "./download";
import { hour, LIMB, longDate, range } from "./Panchang";
import { City, nowIn, useHere } from "./Strips";
import { gname, PageHead, say, signed, sname, Tag, useTool, Wait } from "./ui";
import { CHO, VARA, WINDOW } from "./words";

const DAYS = 31, WEEK = 7;
const plus = (day: string, n: number) => new Date(Date.parse(`${day}T00:00Z`) + n * 86400_000).toISOString().slice(0, 10);
const short = (iso: string, hi: boolean) => fmtDate(iso, hi).split(" ").slice(0, 2).join(" ");

/** The answer for the whole desk: the menu shows its number, the page its lines. The charts sent along are the examples, which the server does not know. */
export function useToday(clients: Client[], examples: boolean, on: boolean) {
  const tz = HERE_TZ(), at = nowAt(tz).slice(0, 14) + "00", today = at.slice(0, 10);
  const got = useTool<TodayData>("today", on ? { at, at_tz: tz, days: DAYS, ...(examples ? { births: clients.map(({ dob, tob, lat, lon, tz: t }) => ({ dob, tob, lat, lon, tz: t })) } : {}) } : null);
  const of = (id: string) => (examples ? clients[+id] : clients.find((c) => c.id === id));
  const rows = [
    // the days to speak again stand in the clients themselves, so one just written shows at once
    ...clients.filter((c) => c.remind_on && c.remind_on < plus(today, DAYS)).map((c) => ({ c, x: { id: c.id, kind: "remind", at: c.remind_on! } as TodayChange })),
    ...(got.data?.changes ?? []).filter((x) => x.kind !== "remind").flatMap((x) => { const c = of(x.id); return c ? [{ c, x }] : []; }),
  ].sort((a, b) => (a.x.at < b.x.at ? -1 : 1));
  /** What the number in the menu counts: today, the week behind and the week ahead. */
  const near = rows.filter(({ x }) => x.at.slice(0, 10) < plus(today, WEEK)).length;
  return { ...got, today, rows, near, of };
}
type Work = ReturnType<typeof useToday>;
type Row = Work["rows"][number];

interface Props {
  work: Work; clients: Client[]; client: Client; examples: boolean; hi: boolean;
  /** opens a client's chart with a tool */ open: (id: string, tool: string) => void; go: (tool: string) => void; change: (id: string, p: Partial<Client>) => Promise<void>;
}
export default function Today({ work, clients, client, examples, hi, open, go, change }: Props) {
  const { today, rows, data, error } = work, day = (r: Row) => r.x.at.slice(0, 10);
  const parts: Array<[string, Row[]]> = [
    [hi ? "आज" : "Today", rows.filter((r) => day(r) === today || (r.x.kind === "remind" && day(r) < today))],
    [hi ? "अगले 7 दिन" : "The next 7 days", rows.filter((r) => day(r) > today && day(r) <= plus(today, WEEK))],
    [hi ? "इसके बाद, 30 दिन तक" : "After that, up to 30 days", rows.filter((r) => day(r) > plus(today, WEEK))],
    [hi ? "पिछले 7 दिन में बदला" : "Changed in the last 7 days", rows.filter((r) => day(r) < today && r.x.kind !== "remind")],
  ];
  return (
    <section className="wb-dayjob">
      <PageHead title={hi ? "आज का काम" : "Today's work"} sub={longDate(today, hi, { weekday: "long", day: "numeric" })} />
      <Sky hi={hi} go={go} />
      <div className="wb-split wb-gap">
        <section className="wb-card">
          <header><h2>{hi ? "किससे बात करनी है" : "Whom to speak to"}</h2></header>
          {examples && <p className="wb-hint in">{hi ? "ये उदाहरण हैं। आप कुंडलियाँ सेव करेंगे, तो यहाँ आपके अपने क्लाइंट दिखेंगे।" : "These are examples. Save your charts, and your own clients stand here."}</p>}
          {!data ? <Wait error={error} hi={hi} /> : <>
            {parts.map(([name, list]) => list.length > 0 && <Part key={name} {...{ name, list, hi, today, open, change }} />)}
            {!rows.length && <p className="wb-pad">{hi ? `अगले 30 दिन में आपकी ${data.charts} कुंडलियों में न कोई महादशा या अंतर्दशा बदल रही है, न किसी का जन्मदिन है।` : `In the next 30 days no mahadasha or antardasha changes in your ${data.charts} charts, and nobody has a birthday.`}</p>}
          </>}
        </section>
        <div className="wb-jobside">
          {!examples && <Again {...{ clients, client, today, hi, change }} />}
          {data?.sky.map((t) => <Turn key={t.planet} {...{ t, hi, open }} of={work.of} today={today} />)}
        </div>
      </div>
      <p className="wb-hint">{hi ? "दशा की तारीख़ें विंशोत्तरी की हैं और आपकी सेटिंग से चलती हैं। जन्म समय में कुछ मिनट का फ़र्क़ हो तो ये तारीख़ें कुछ दिन आगे-पीछे हो सकती हैं।" : "The dasha dates are Vimshottari's and follow your settings. If a birth time is a few minutes off, they can move by some days."}</p>
    </section>
  );
}

/** The day in one line, from the panchang of the astrologer's own city. */
function Sky({ hi, go }: { hi: boolean; go: (t: string) => void }) {
  const [place, setPlace] = useHere(), now = nowIn(place.tzName), date = now.slice(0, 10);
  const { data: d, error } = useTool<DayData>("panchang", { date, lat: place.lat, lon: place.lon, timezone: place.tzName });
  if (!d) return <section className="wb-card"><Wait error={error} hi={hi} /></section>;
  const at = (l: DayData["tithi"]) => l.find((x) => x.start <= now && now < x.end) ?? l[0], tithi = at(d.tithi), star = at(d.nakshatra);
  const cho = d.choghadiya.find((c) => c.start <= now && now < c.end), win = (id: string) => d.windows.find((w) => w.id === id), until = (x: { end: string }) => (hi ? `${hour(x.end, date, hi)} तक` : `until ${hour(x.end, date, hi)}`);
  const facts: Array<[string, React.ReactNode, string]> = [
    [hi ? "वार" : "Day", say(VARA[d.weekday], hi), hi ? `सूर्योदय ${d.sunrise.slice(11, 16)}` : `sunrise ${d.sunrise.slice(11, 16)}`],
    [hi ? "तिथि" : "Tithi", say(LIMB.tithi.of(tithi.index), hi), until(tithi)], [hi ? "नक्षत्र" : "Nakshatra", say(LIMB.nakshatra.of(star.index), hi), until(star)],
    ...(cho ? [[hi ? "अभी चौघड़िया" : "Choghadiya now", <Tag key="c" k={CHO[cho.name].good ? "good" : "bad"}>{say(CHO[cho.name], hi)}</Tag>, until(cho)] as [string, React.ReactNode, string]] : []),
    ...["rahu", "abhijit"].flatMap((id) => { const w = win(id); return w ? [[say(WINDOW[id], hi), range(w, date, hi), id === "rahu" ? (hi ? "नया काम टालें" : "begin nothing new") : hi ? "शुभ समय" : "a good time"] as [string, React.ReactNode, string]] : []; }),
  ];
  return (
    <section className="wb-card wb-dayline">
      <dl>{facts.map(([k, v, s]) => <div key={k}><dt>{k}</dt><dd>{v}</dd><small>{s}</small></div>)}</dl>
      <p><City place={place} set={setPlace} hi={hi} /><button type="button" className="wb-link" onClick={() => go("panchang")}>{hi ? "पूरा पंचांग देखें" : "The whole panchang"}</button></p>
      {d.festivals.length > 0 && <p className="wb-key">{d.festivals.map((f) => <Tag key={f.name} k="mid">{hi ? f.name_hi : f.name}</Tag>)}</p>}
    </section>
  );
}

const FIRST = 12;
function Part({ name, list, hi, today, open, change }: { name: string; list: Row[]; hi: boolean; today: string; open: Props["open"]; change: Props["change"] }) {
  const [all, setAll] = useState(false), mark = useMark();
  return (
    <>
      <h3>{name}<small>{list.length}</small></h3>
      <ul className="wb-work">
        {(all ? list : list.slice(0, FIRST)).map(({ c, x }) => {
          const w = words(c, x, today, hi);
          return (
            <li key={x.id + x.kind + x.at} className={x.kind}>
              <time dateTime={x.at.slice(0, 10)}>{short(x.at, hi)}</time>
              <div><button type="button" className="who" onClick={() => open(c.id, w.tool)}>{c.name}</button><p>{w.what}</p>{w.more && <small>{w.more}</small>}</div>
              {x.kind === "remind" && <button type="button" className="wb-get" onClick={() => void change(c.id, { remind_on: "", remind_for: "" }).catch(() => { /* it stays in the list and can be pressed again */ })}>{hi ? "हो गया" : "Done"}</button>}
              <a className="wb-get wa" href={waText(signed(w.message, stampOf(mark)))} target="_blank" rel="noopener noreferrer" aria-label={hi ? `${c.name} को WhatsApp पर संदेश` : `Write to ${c.name} on WhatsApp`} title={hi ? "WhatsApp पर संदेश" : "Write on WhatsApp"}><DeskIcon name="wa" size={18} /></a>
            </li>
          );
        })}
      </ul>
      {list.length > FIRST && !all && <button type="button" className="wb-link wb-moreof" onClick={() => setAll(true)}>{hi ? `बाक़ी ${list.length - FIRST} भी दिखाएँ` : `Show the other ${list.length - FIRST}`}</button>}
    </>
  );
}

/** What has happened, where it is looked at, and a message that can go to the client. */
function words(c: Client, x: TodayChange, today: string, hi: boolean): { what: string; more?: string; tool: string; message: string } {
  const g = (p: Graha) => gname(p, hi), past = x.at.slice(0, 10) < today, on = fmtDate(x.at, hi);
  if (x.kind === "birthday") return { what: hi ? `जन्मदिन, ${x.age} साल पूरे` : `Birthday, ${x.age} years`, more: hi ? "नए साल का वर्षफल देखें" : "See the Varshphal of the new year", tool: "varsh",
    message: hi ? `${c.name} जी, जन्मदिन की बहुत शुभकामनाएँ। आने वाला साल आपके लिए शुभ हो।` : `Dear ${c.name}, a very happy birthday. May the coming year be a good one for you.` };
  if (x.kind === "remind") return { what: c.remind_for || (hi ? "फिर बात करनी है" : "To speak to again"), more: past ? (hi ? "तारीख़ निकल गई है" : "The day has passed") : undefined, tool: "main",
    message: hi ? `नमस्ते ${c.name} जी, ${c.remind_for ? `“${c.remind_for}” के बारे में` : "आपकी कुंडली के बारे में"} आपसे बात करनी थी। कब बात हो सकती है?` : `Namaste ${c.name}, I wanted to speak to you about ${c.remind_for ? `“${c.remind_for}”` : "your chart"}. When would be a good time?` };
  const [maha, antar] = x.now!, big = x.kind === "maha", name = hi ? (big ? `${g(maha)} की महादशा` : `${g(antar)} की अंतर्दशा`) : `${g(big ? maha : antar)} ${big ? "mahadasha" : "antardasha"}`;
  const till = big ? "" : fmtDate(x.until!, hi);
  return {
    what: hi ? `${name} शुरू${past ? " हो गई" : ""}${till ? `, ${till} तक` : ""}` : `${name} ${past ? "has begun" : "begins"}${till ? `, until ${till}` : ""}`,
    more: big ? (hi ? `इससे पहले ${g(x.was![0])} की महादशा थी` : `Before it ran ${g(x.was![0])}`) : hi ? `महादशा ${g(maha)}, इससे पहले ${g(x.was![1])} की अंतर्दशा थी` : `In ${g(maha)} mahadasha, after ${g(x.was![1])}`, tool: "dasha",
    message: hi ? `नमस्ते ${c.name} जी, आपकी कुंडली में ${on} से ${name} शुरू ${past ? "हो गई है" : "हो रही है"}। इस समय में किन बातों का ध्यान रखें, इस पर बात करनी हो तो बताइए।` : `Namaste ${c.name}, in your chart the ${name} ${past ? "began" : "begins"} on ${on}. If you would like to talk about what it brings, let me know.`,
  };
}

/** A day to speak to a client again, written in the astrologer's own words. */
function Again({ clients, client, today, hi, change }: { clients: Client[]; client: Client; today: string; hi: boolean; change: Props["change"] }) {
  const [id, setId] = useState(client.id), [on, setOn] = useState(""), [what, setWhat] = useState(""), [state, setState] = useState<"" | "busy" | "ok" | "bad">("");
  const who = clients.find((c) => c.id === id) ?? client, touch = <T,>(f: (v: T) => void) => (v: T) => { f(v); setState(""); };
  async function save(e: React.FormEvent) {
    e.preventDefault(); setState("busy");
    try { await change(who.id, { remind_on: on, remind_for: what.trim() }); setOn(""); setWhat(""); setState("ok"); } catch { setState("bad"); }
  }
  return (
    <section className="wb-card">
      <header><h2>{hi ? "फिर कब बात करनी है?" : "When to speak again?"}</h2></header>
      <form className="wb-remind" onSubmit={(e) => void save(e)}>
        <label><span>{hi ? "क्लाइंट" : "Client"}</span><select value={who.id} onChange={(e) => touch(setId)(e.target.value)}>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label><span>{hi ? "तारीख़" : "Date"}</span><input type="date" value={on} min={today} max="2398-12-31" required onChange={(e) => touch(setOn)(e.target.value)} /></label>
        <label className="wide"><span>{hi ? "किस बारे में" : "About what"}</span><input type="text" value={what} maxLength={120} placeholder={hi ? "जैसे: विवाह की बात, उपाय का असर" : "Like: the marriage, how the remedy went"} onChange={(e) => touch(setWhat)(e.target.value)} /></label>
        <button type="submit" className="wb-new" disabled={state === "busy"}>{hi ? "याद दिलाएँ" : "Remind me"}</button>
        {who.remind_on && state !== "ok" && <p className="wb-hint">{hi ? `अभी ${fmtDate(who.remind_on, hi)} लिखी है। नई तारीख़ उसकी जगह ले लेगी।` : `${fmtDate(who.remind_on, hi)} is written now. A new date takes its place.`}</p>}
        <p role="status" className={state === "bad" ? "wb-err" : "wb-hint"}>{state === "ok" ? (hi ? "लिख लिया। उस दिन यहाँ सबसे ऊपर दिखेगा।" : "Noted. On that day it stands here at the top.") : state === "bad" ? (hi ? "सेव नहीं हुआ। फिर कोशिश करें।" : "Not saved. Try again.") : hi ? "यह इसी पेज पर दिखता है, कोई मैसेज या ईमेल नहीं जाता।" : "It shows on this page; no message or email goes out."}</p>
      </form>
    </section>
  );
}

/** What a move of Saturn is for a birth sign, in the order it matters. */
const SPELL: Array<[string, string, string]> = [
  ["sadesati1", "साढ़े साती का पहला चरण", "First phase of Sade Sati"], ["sadesati2", "साढ़े साती का दूसरा चरण", "Second phase of Sade Sati"], ["sadesati3", "साढ़े साती का तीसरा चरण", "Third phase of Sade Sati"],
  ["dhaiya4", "ढैया शुरू (चौथा शनि)", "Dhaiya begins (Saturn in the 4th)"], ["dhaiya8", "ढैया शुरू (आठवाँ शनि)", "Dhaiya begins (Saturn in the 8th)"], ["out", "साढ़े साती या ढैया से बाहर", "Out of Sade Sati or Dhaiya"],
];
function Turn({ t, hi, open, of, today }: { t: TodayTurn; hi: boolean; open: Props["open"]; of: Work["of"]; today: string }) {
  const days = Math.round((Date.parse(`${t.at.slice(0, 10)}T00:00Z`) - Date.parse(`${today}T00:00Z`)) / 86400_000), saturn = t.planet === "Saturn", back = t.sign === mod12(t.from - 1);
  const groups: Array<[string, string[]]> = saturn
    ? SPELL.map(([k, h, e]) => [hi ? h : e, t.charts.filter((x) => (x.now.spell ?? "out") === k).map((x) => x.id)])
    : [[hi ? "चंद्र राशि से शुभ भाव में (2, 5, 7, 9, 11)" : "In a good house from the Moon (2, 5, 7, 9, 11)", t.charts.filter((x) => x.now.good).map((x) => x.id)], [hi ? "अब शुभ भाव से आगे" : "Leaves a good house", t.charts.filter((x) => x.was.good && !x.now.good).map((x) => x.id)]];
  return (
    <section className="wb-card wb-turnof">
      <header><h2>{hi ? `${gname(t.planet, hi)} ${sname(t.sign, hi)} में` : `${gname(t.planet, hi)} into ${sname(t.sign, hi)}`}</h2><span>{fmtDate(t.at, hi)}</span></header>
      <p>{hi ? `${days} दिन बाद${back ? ", वक्री होकर" : ""}। अभी ${sname(t.from, hi)} में है।${t.until ? ` ${sname(t.sign, hi)} में ${fmtDate(t.until, hi)} तक रहेगा।` : ""}` : `In ${days} days${back ? ", going back while retrograde" : ""}. Now in ${sname(t.from, hi)}.${t.until ? ` It stays in ${sname(t.sign, hi)} until ${fmtDate(t.until, hi)}.` : ""}`}</p>
      {groups.map(([name, ids]) => ids.length > 0 && <Names key={name} {...{ name, ids, of, hi }} press={(id) => open(id, saturn ? "sadesati" : "gochar")} />)}
      {!groups.some(([, ids]) => ids.length) && <p className="wb-hint in">{hi ? "आपकी किसी कुंडली की साढ़े साती या ढैया इससे नहीं बदलती।" : "It changes no chart's Sade Sati or Dhaiya."}</p>}
    </section>
  );
}
function Names({ name, ids, of, press, hi }: { name: string; ids: string[]; of: Work["of"]; press: (id: string) => void; hi: boolean }) {
  const [all, setAll] = useState(false), list = ids.flatMap((id) => of(id) ?? []);
  return <div className="wb-names"><b>{name}</b><p>{(all ? list : list.slice(0, 8)).map((c) => <button key={c.id} type="button" onClick={() => press(c.id)}>{c.name}</button>)}{list.length > 8 && !all && <button type="button" className="more" onClick={() => setAll(true)}>{hi ? `और ${list.length - 8}` : `${list.length - 8} more`}</button>}</p></div>;
}
