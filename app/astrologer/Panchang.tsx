"use client";
import { useState } from "react";
import { fmtDate, GRAHAS, mod12, TARA_WORD, type ChartData, type DayData, type DayRow, type Festival, type Limb, type MonthData, type Named, type Stretch, type Two } from "./data";
import { City, nowIn, Strips, useHere, type Piece } from "./Strips";
import { Term, Word } from "./Term";
import { panchangLines } from "./glance";
import { Csv, Dot, G, Glance, gname, PageHead, say, SendText, sname, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { ayana, CHO, DAY_YOGA, DAY_YOGA27, dishaShool, GOWRI, karana, MARK, MASA, moonLives, MUHURTA_HI, NAKSHATRA, PAKSHA, ritu, SAMVATSARA, tithi, VARA, VARA_LORD, WINDOW } from "./words";

const STEPS: Array<["d" | "m", number, string, string]> = [["d", 1, "दिन", "day"], ["d", 7, "सप्ताह", "week"], ["m", 1, "माह", "month"]];
export function move(day: string, unit: "d" | "m", n: number) {
  const t = new Date(`${day}T00:00Z`);
  if (unit === "d") t.setUTCDate(t.getUTCDate() + n);
  else { const d = t.getUTCDate(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + n); t.setUTCDate(Math.min(d, new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate())); }
  const out = t.toISOString().slice(0, 10);
  return out < "1801-01-01" || out > "2398-12-31" ? day : out;
}
const later = (iso: string, hours: number) => new Date(Date.parse(`${iso.slice(0, 16)}Z`) + hours * 3600_000).toISOString().slice(0, 16);
type Kind = "tithi" | "nakshatra" | "yoga" | "karana" | "moon_sign";
export const LIMB: Record<Kind, Two & { of: (i: number) => Two }> = {
  tithi: { hi: "तिथि", en: "Tithi", of: (i) => (i === 14 || i === 29 ? tithi(i) : { hi: `${PAKSHA(i).hi} ${tithi(i).hi}`, en: `${PAKSHA(i).en} ${tithi(i).en}` }) }, nakshatra: { hi: "नक्षत्र", en: "Nakshatra", of: (i) => NAKSHATRA[i] },
  yoga: { hi: "योग", en: "Yoga", of: (i) => DAY_YOGA27[i] }, karana: { hi: "करण", en: "Karana", of: karana }, moon_sign: { hi: "चंद्र राशि", en: "Moon sign", of: (i) => ({ hi: sname(i, true), en: sname(i, false) }) },
};
const KINDS = Object.keys(LIMB) as Kind[];
/** The hour, with its date when the clock has passed midnight. */
export const hour = (iso: string, day: string, hi: boolean) => (iso.slice(0, 10) === day ? iso.slice(11, 16) : `${iso.slice(11, 16)}, ${fmtDate(iso, hi).split(" ").slice(0, 2).join(" ")}`);
/** A stretch, the date written once. */
export const range = (s: Stretch, day: string, hi: boolean) => (s.start.slice(0, 10) !== day && s.start.slice(0, 10) === s.end.slice(0, 10) ? `${s.start.slice(11, 16)} – ${hour(s.end, day, hi)}` : `${hour(s.start, day, hi)} – ${hour(s.end, day, hi)}`);
export const longDate = (iso: string, hi: boolean, how: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00Z`).toLocaleDateString(hi ? "hi-IN-u-nu-latn" : "en-IN", { timeZone: "UTC", year: "numeric", month: "long", ...how });
export const monthName = (r: { masa: number; adhika: boolean }, hi: boolean) => { const m = say(MASA[r.masa], hi); return r.adhika ? (hi ? `अधिक ${m} (पुरुषोत्तम मास)` : `Adhika ${m} (Purushottama)`) : m; };

export default function Panchang({ client, chart, hi, go }: ToolProps & { chart: ChartData; go: (tool: string, aim?: string) => void }) {
  const [place, setPlace] = useHere();
  const [day, setDay] = useState(() => nowIn(place.tzName).slice(0, 10));
  const [view, setView] = useState<"day" | "month">("day");
  const where = { lat: place.lat, lon: place.lon, timezone: place.tzName }, city = place.label.split(",")[0];
  const one = useTool<DayData>("panchang", view === "day" ? { date: day, ...where } : null), all = useTool<MonthData>("panchang/month", view === "month" ? { date: `${day.slice(0, 7)}-01`, ...where } : null);
  const now = nowIn(place.tzName), { data, error, busy } = view === "day" ? one : all;
  return (
    <section className={busy && data ? "wb-busy" : ""}>
      <PageHead title={hi ? "पंचांग" : "Panchang"} sub={hi ? "सूर्योदय से अगले सूर्योदय तक, आपके शहर के समय से।" : "From sunrise to the next sunrise, on your city's clock."}>
        <Switch value={view} set={setView} label={hi ? "दिन या महीना" : "Day or month"} options={[["day", hi ? "दिन" : "Day"], ["month", hi ? "महीना" : "Month"]]} />
        {view === "day" && one.data && <button type="button" className="wb-get" onClick={() => go("post", one.data!.date)}>{hi ? "इस दिन की पोस्ट" : "Post of this day"}</button>}
        {view === "day" ? one.data && <Csv hi={hi} name={`${hi ? "पंचांग" : "Panchang"} ${city} ${one.data.date}`} rows={() => daySheet(one.data!, hi)} /> : all.data && <Csv hi={hi} name={`${hi ? "पंचांग" : "Panchang"} ${city} ${all.data.month}`} rows={() => monthSheet(all.data!, hi)} />}
        {view === "day" ? one.data && <SendText hi={hi} text={dayText(one.data, city, hi)} /> : all.data && all.data.festivals.length > 0 && <SendText hi={hi} text={monthText(all.data, city, hi)} />}
      </PageHead>
      <div className="wb-clock">
        <City place={place} hi={hi} set={(p) => { setPlace(p); setDay(nowIn(p.tzName).slice(0, 10)); }} />
        <input type="date" value={day} min="1801-01-01" max="2398-12-31" onChange={(e) => e.target.value.length === 10 && setDay(e.target.value)} aria-label={hi ? "तारीख़" : "Date"} />
        {STEPS.filter(([u]) => view === "day" || u === "m").map(([u, n, h, e]) => <span key={h} className="wb-step"><button type="button" aria-label={hi ? `एक ${h} पीछे` : `Back a ${e}`} onClick={() => setDay(move(day, u, -n))}>‹</button><b>{hi ? h : e}</b><button type="button" aria-label={hi ? `एक ${h} आगे` : `Forward a ${e}`} onClick={() => setDay(move(day, u, n))}>›</button></span>)}
        <button type="button" className="wb-link" onClick={() => setDay(now.slice(0, 10))}>{hi ? "आज" : "Today"}</button>
      </div>
      {error || !data ? <Wait error={error} hi={hi} /> : view === "day" ? <DayView d={one.data!} {...{ client, chart, hi, now, city }} /> : <MonthView m={all.data!} hi={hi} city={city} today={now.slice(0, 10)} open={(d) => { setDay(d); setView("day"); }} />}
    </section>
  );
}

const piece = (s: Stretch, text: React.ReactNode, name: string, day: string, hi: boolean, tone: Piece["tone"] = "", out = false): Piece => ({ from: s.start, to: s.end, text, tone, out, title: `${name}: ${range(s, day, hi)}` });
/** Windows go on separate lines when they, or their names, would touch. A name needs two to three hours of the strip. */
function lanes(list: Piece[], hi: boolean): Piece[][] {
  const out: Piece[][] = [], end = (p: Piece) => { const name = later(p.from, hi ? 2.1 : 2.8), to = p.to.slice(0, 16); return name > to ? name : to; };
  for (const p of [...list].sort((a, b) => (a.from < b.from ? -1 : 1))) { const lane = out.find((l) => end(l[l.length - 1]) <= p.from.slice(0, 16)); if (lane) lane.push(p); else out.push([p]); }
  return out;
}
const goodOf = (d: DayData): Array<Named & Two> => [...d.windows.filter((w) => WINDOW[w.id].good).map((w) => ({ ...w, ...WINDOW[w.id] })), ...d.yogas.map((y) => ({ ...y, ...DAY_YOGA[y.id] }))].sort((a, b) => (a.start < b.start ? -1 : 1));
const badOf = (d: DayData): Array<Named & Two> => [...d.windows.filter((w) => !WINDOW[w.id].good).map((w) => ({ ...w, ...WINDOW[w.id] })), ...d.marks.filter((m) => m.id === "bhadra").map((m) => ({ ...m, ...MARK.bhadra }))].sort((a, b) => (a.start < b.start ? -1 : 1));

function DayView({ d, client, chart, hi, now, city }: { d: DayData; client: ToolProps["client"]; chart: ChartData; hi: boolean; now: string; city: string }) {
  const day = d.date, t = (iso: string) => hour(iso, day, hi), sun = d.planets.Sun.sign_index, first = d.tithi[0], good = goodOf(d), bad = badOf(d);
  const upto = (l: Limb[], k: Kind) => l.map((x, i) => <span key={x.start}>{i > 0 && (hi ? ", फिर " : ", then ")}<b>{say(LIMB[k].of(x.index), hi)}</b>{i < l.length - 1 && ` ${t(x.end)}${hi ? " तक" : ""}`}</span>);
  const ticks = Array.from({ length: 9 }, (_, i) => later(`${day}T00:00`, (Math.floor(+d.sunrise.slice(11, 13) / 3) + 1 + i) * 3)).filter((x) => x < d.next_sunrise).map((x) => ({ at: x, text: x.slice(11, 16) }));
  const moon = chart.planets.Moon, star = Math.floor((moon.sign_index * 30 + moon.degrees) / (360 / 27)), taras = Object.keys(TARA_WORD);
  const r = (s: Stretch) => range(s, day, hi), inDay = (s: Stretch) => r({ start: s.start < d.sunrise ? d.sunrise : s.start, end: s.end > d.next_sunrise ? d.next_sunrise : s.end });
  const running = (s: Stretch) => s.start <= now && now < s.end;
  const facts: Array<[string, React.ReactNode]> = [
    [hi ? "सूर्योदय" : "Sunrise", t(d.sunrise)], [hi ? "सूर्यास्त" : "Sunset", t(d.sunset)], [hi ? "चंद्रोदय" : "Moonrise", d.moonrise ? t(d.moonrise) : "–"], [hi ? "चंद्रास्त" : "Moonset", d.moonset ? t(d.moonset) : "–"],
    [hi ? "विक्रम संवत" : "Vikram Samvat", d.samvat.vikram], [hi ? "शक संवत" : "Shaka", `${d.samvat.shaka}, ${say(SAMVATSARA[d.samvat.samvatsara], hi)}`], [hi ? "अमांत मास" : "Amanta month", say(MASA[d.masa_amanta], hi)],
    [hi ? "ऋतु" : "Season", say(ritu(sun), hi)], [hi ? "अयन" : "Ayana", say(ayana(sun), hi)], [hi ? "सूर्य राशि" : "Sun sign", sname(sun, hi)], [hi ? "दिशा शूल" : "Disha shool", say(dishaShool(d.weekday), hi)], [hi ? "चंद्र वास" : "Moon lives in", say(moonLives(d.moon_sign[0].index), hi)],
    [hi ? "चंद्राष्टम राशि" : "Chandrashtama for", d.moon_sign.map((m) => sname(mod12(m.index - 7), hi)).join(", ")],
  ];
  const row = (key: string, name: string, pieces: Piece[]) => ({ key, name, pieces });
  const rows = [
    ...KINDS.map((k) => row(k, say(LIMB[k], hi), d[k].map((x) => { const n = say(LIMB[k].of(x.index), hi); return piece(x, n, n, day, hi); }))),
    ...(d.lagna.length ? [row("lagna", hi ? "लग्न" : "Lagna", d.lagna.map((x) => piece(x, SHORT(x.sign_index, hi), sname(x.sign_index, hi), day, hi)))] : []),
    row("cho", hi ? "चौघड़िया" : "Choghadiya", d.choghadiya.map((c) => piece(c, say(CHO[c.name], hi), say(CHO[c.name], hi), day, hi, CHO[c.name].good ? "good" : "bad"))),
    row("hora", hi ? "होरा" : "Hora", d.hora.map((h) => piece(h, hi ? gname(h.planet, true) : h.planet.slice(0, 3), gname(h.planet, hi), day, hi))),
    ...lanes(good.map((w) => piece(w, say(w, hi), say(w, hi), day, hi, "good", true)), hi).map((l, i) => row(`good${i}`, i ? "" : hi ? "शुभ समय" : "Good", l)),
    ...lanes(bad.map((w) => piece(w, say(w, hi), say(w, hi), day, hi, "bad", true)), hi).map((l, i) => row(`bad${i}`, i ? "" : hi ? "टालें" : "Avoid", l)),
  ];
  const times = (list: Array<Named & Two>) => list.map((w) => ({ key: w.id + w.start, cells: [<span key="n" className="ink">{say(w, hi)}</span>, r(w)] }));
  const marks = d.marks.filter((m) => m.id !== "bhadra");
  const cho = (from: number) => d.choghadiya.slice(from, from + 8).map((c) => ({ key: c.start, cells: [<Tag key="t" k={CHO[c.name].good ? "good" : "bad"}>{say(CHO[c.name], hi)}</Tag>, r(c)] }));
  const gowri = (from: number) => d.gowri.slice(from, from + 8).map((c) => ({ key: c.start, cells: [<Tag key="t" k={c.good ? "good" : "bad"}>{say(GOWRI[c.name], hi)}</Tag>, r(c)] }));
  const horas = (from: number) => d.hora.slice(from, from + 12).map((h) => ({ key: h.start, cells: [<G key="g" g={h.planet} hi={hi} />, r(h)] }));
  const head2 = hi ? ["", "समय"] : ["", "Time"], nowRow = (l: Stretch[]) => l.find(running)?.start;
  return (
    <>
      <div className="wb-mast wb-daymast">
        <div className="wb-who"><h1>{say(VARA[d.weekday], hi)}, {longDate(day, hi, { day: "numeric" })}</h1><p>{city} · {hi ? "वार के स्वामी" : "Lord of the day:"} {gname(VARA_LORD[d.weekday], hi)}</p></div>
        <dl className="wb-three">
          <div><dt>{hi ? "मास और पक्ष" : "Month"}</dt><dd>{monthName(d, hi)}</dd><small>{say(PAKSHA(first.index), hi)} {hi ? "पक्ष" : "paksha"}</small></div>
          <div><dt>{hi ? "सूर्योदय की तिथि" : "Tithi at sunrise"}</dt><dd>{say(tithi(first.index), hi)}</dd><small>{hi ? `${t(first.end)} तक` : `until ${t(first.end)}`}</small></div>
          <div><dt>{hi ? "नक्षत्र" : "Nakshatra"}</dt><dd>{say(NAKSHATRA[d.nakshatra[0].index], hi)}</dd><small>{hi ? `${t(d.nakshatra[0].end)} तक` : `until ${t(d.nakshatra[0].end)}`}</small></div>
        </dl>
        <dl className="wb-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      {(d.festivals.length > 0 || d.yogas.length > 0 || marks.length > 0) && <p className="wb-key wb-daytags">
        {d.festivals.map((f) => <Tag key={f.name} k="mid">{hi ? f.name_hi : f.name}</Tag>)}
        {d.yogas.map((y) => <Tag key={y.id + y.start} k="good">{say(DAY_YOGA[y.id], hi)} {r(y)}</Tag>)}
        {marks.map((m) => <Tag key={m.id + m.start}>{say(MARK[m.id], hi)} {r(m)}</Tag>)}</p>}
      <Glance hi={hi} lines={panchangLines(d, chart, client.name, good, bad, r, hi)} />
      <Strips from={d.sunrise} to={d.next_sunrise} ticks={ticks} rows={rows} at={now} atText={hi ? `अभी ${now.slice(11)}` : `now ${now.slice(11)}`} className="day" />
      <div className="wb-split even">
        <section className="wb-card"><header><h2>{hi ? "पाँच अंग" : "The five limbs"}</h2></header><Table className="wrap limbs" head={head2.map((x, i) => (i ? (hi ? "कब तक" : "Until when") : x))} rows={KINDS.map((k) => ({ key: k, cells: [say(LIMB[k], hi), upto(d[k], k)] }))} /></section>
        <section className="wb-card"><header><h2>{hi ? `${client.name} के लिए` : `For ${client.name}`}</h2></header>
          <Table className="wrap" head={hi ? ["बल", "कैसा", "कब"] : ["Strength", "How", "When"]} rows={[
            ...d.nakshatra.map((x) => { const w = TARA_WORD[taras[(x.index - star + 27) % 9]]; return { key: `t${x.start}`, cells: [<Term key="n" id="tarabala">{hi ? "तारा बल" : "Tara bala"}</Term>, <Tag key="t" k={w.good === null ? "mid" : w.good ? "good" : "bad"}>{say(w, hi)}</Tag>, inDay(x)] }; }),
            ...d.moon_sign.map((x) => { const n = mod12(x.index - moon.sign_index) + 1, k = [4, 8, 12].includes(n) ? "bad" : [1, 3, 6, 7, 10, 11].includes(n) ? "good" : "mid"; return { key: `c${x.start}`, cells: [<Term key="n" id="chandrabala">{hi ? "चंद्र बल" : "Chandra bala"}</Term>, <Tag key="t" k={k}>{hi ? `जन्म राशि से ${n}` : `${n} from the birth Moon`}</Tag>, inDay(x)] }; }),
          ]} /><p className="wb-hint in">{hi ? `जन्म नक्षत्र ${NAKSHATRA[star].hi}, जन्म राशि ${sname(moon.sign_index, true)} से।` : `From birth star ${NAKSHATRA[star].en} and birth Moon in ${sname(moon.sign_index, false)}.`}</p></section>
      </div>
      <div className="wb-split even wb-gap">
        <section className="wb-card"><header><h2>{hi ? "शुभ समय" : "Good times"}</h2></header><Table head={head2} rows={times(good)} on={(() => { const w = good.find(running); return w && w.id + w.start; })()} /></section>
        <section className="wb-card"><header><h2>{hi ? "इन समयों को टालें" : "Times to avoid"}</h2></header><Table head={head2} rows={times(bad)} on={(() => { const w = bad.find(running); return w && w.id + w.start; })()} /></section>
      </div>
      <div className="wb-four wb-gap wb-hours">
        <section className="wb-card"><header><h2><Word>{hi ? "दिन का चौघड़िया" : "Choghadiya, day"}</Word></h2></header><Table head={head2} rows={cho(0)} on={nowRow(d.choghadiya)} /></section>
        <section className="wb-card"><header><h2><Word>{hi ? "रात का चौघड़िया" : "Choghadiya, night"}</Word></h2></header><Table head={head2} rows={cho(8)} on={nowRow(d.choghadiya)} /></section>
        <section className="wb-card"><header><h2><Word>{hi ? "दिन की होरा" : "Hora, day"}</Word></h2></header><Table head={head2} rows={horas(0)} on={nowRow(d.hora)} /></section>
        <section className="wb-card"><header><h2><Word>{hi ? "रात की होरा" : "Hora, night"}</Word></h2></header><Table head={head2} rows={horas(12)} on={nowRow(d.hora)} /></section>
      </div>
      <div className="wb-split even wb-gap">
        <section className="wb-card"><header><h2>{hi ? "सूर्योदय पर ग्रह" : "Grahas at sunrise"}</h2></header><Table head={hi ? ["ग्रह", "राशि और अंश", "नक्षत्र"] : ["Graha", "Sign and degree", "Nakshatra"]} rows={GRAHAS.map((g) => { const p = d.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, <>{sname(p.sign_index, hi)} <span>{p.dms}</span>{p.retrograde && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>, <>{hi ? p.nakshatra.name_hi : p.nakshatra.name} <span>{p.nakshatra.pada}</span></>] }; })} /></section>
        <section className="wb-card"><header><h2>{hi ? "दिन भर के लग्न" : "Lagnas of the day"}</h2></header>{d.lagna.length ? <Table head={hi ? ["लग्न", "समय"] : ["Lagna", "Time"]} rows={d.lagna.map((l) => ({ key: l.start, cells: [<span key="n" className="ink">{sname(l.sign_index, hi)}</span>, r(l)] }))} on={nowRow(d.lagna)} /> : <p className="wb-pad">{hi ? "ध्रुवों के पास लग्न की टेबल नहीं बनती।" : "No lagna table this close to the pole."}</p>}</section>
      </div>
      <details className="wb-card wb-more wb-gap"><summary>{hi ? "गौरी पंचांग (दक्षिण का चौघड़िया)" : "Gowri panchang (the choghadiya of the south)"}</summary>
        <div className="wb-twin">{[0, 8].map((n) => <div key={n}><h3><Term id="gowri">{n ? (hi ? "रात का गौरी पंचांग" : "Gowri, night") : hi ? "दिन का गौरी पंचांग" : "Gowri, day"}</Term></h3><Table head={head2} rows={gowri(n)} on={nowRow(d.gowri)} /></div>)}</div>
      </details>
      <details className="wb-card wb-more wb-gap"><summary>{hi ? "दिन-रात के 30 मुहूर्त" : "The thirty muhurtas of day and night"}</summary>
        <Table head={hi ? ["मुहूर्त", "कैसा", "समय"] : ["Muhurta", "Quality", "Time"]} rows={d.muhurta.map((m, i) => ({ key: m.start, cells: [<span key="n" className="ink">{i + 1}. {hi ? MUHURTA_HI[i] : m.name}</span>, <Tag key="t" k={m.good ? "good" : "bad"}>{m.good ? (hi ? "शुभ" : "Good") : hi ? "अशुभ" : "Not good"}</Tag>, r(m)] }))} on={nowRow(d.muhurta)} />
      </details>
      <p className="wb-hint">{hi ? "राहु काल, गुलिक और यमगंड दिन के आठवें हिस्से हैं, इसलिए रोज़ और हर शहर में बदलते हैं। भद्रा और वर्ज्य में नया काम शुरू नहीं करते।" : "Rahu kaal, Gulika and Yamaganda are eighths of the day, so they move with the date and the city. New work is not begun in Bhadra and Varjyam."}</p>
    </>
  );
}

const SHORT = (s: number, hi: boolean) => (hi ? sname(s, true) : sname(s, false).slice(0, 3));
function MonthView({ m, hi, city, today, open }: { m: MonthData; hi: boolean; city: string; today: string; open: (d: string) => void }) {
  const fest = (d: string): Festival[] => m.festivals.filter((f) => f.date === d), lead = m.days[0].weekday;
  const names = [...new Set(m.days.map((d) => monthName(d, hi)))].join(hi ? " और " : " and ");
  const ends = (d: DayRow, k: Kind, name: (i: number) => string) => d[k].slice(0, Math.max(1, d[k].length - 1)).map((x, i) => <span key={x.start} className="end">{i > 0 && ", "}<b>{name(x.index)}</b> {x.end < d.next_sunrise ? hour(x.end, d.date, hi) : hi ? "दिन भर" : "all day"}</span>);
  return (
    <>
      <div className="wb-mast wb-daymast"><div className="wb-who"><h1>{longDate(`${m.month}-01`, hi, {})}</h1><p>{city} · {names}</p></div>
        <dl className="wb-three"><div><dt>{hi ? "विक्रम संवत" : "Vikram Samvat"}</dt><dd>{m.samvat.vikram}</dd></div><div><dt>{hi ? "शक संवत" : "Shaka"}</dt><dd>{m.samvat.shaka}</dd></div><div><dt>{hi ? "संवत्सर" : "Samvatsara"}</dt><dd>{say(SAMVATSARA[m.samvat.samvatsara], hi)}</dd></div></dl></div>
      <div className="wb-cal">
        {VARA.map((v) => <b key={v.en}>{hi ? <>{v.hi.slice(0, -3)}<span>वार</span></> : <>{v.en.slice(0, 3)}<span>{v.en.slice(3)}</span></>}</b>)}
        {Array.from({ length: lead }, (_, i) => <i key={i} />)}
        {m.days.map((d) => { const f = fest(d.date), a = d.tithi[0].index, moon = d.tithi.find((x, i) => (x.index === 14 || x.index === 29) && (i === 0 || (x.start > d.sunrise && x.end < d.next_sunrise)))?.index; return (
          <button key={d.date} type="button" className={`${d.date === today ? "today" : ""}${d.weekday === 0 ? " sun" : ""}`} onClick={() => open(d.date)} aria-label={`${fmtDate(d.date, hi)}: ${say(LIMB.tithi.of(a), hi)}`}>
            <strong>{+d.date.slice(8)}{moon !== undefined && <i className={moon === 14 ? "full" : "dark"} aria-hidden="true" />}</strong>
            <u>{a === 29 ? (hi ? "अमावस" : "Amavas") : a === 14 ? (hi ? "पूनम" : "Purnima") : `${hi ? PAKSHA(a).hi : a < 15 ? "Shu" : "Kri"} ${(a % 15) + 1}`}</u><span>{say(LIMB.tithi.of(a), hi)}</span><small>{say(NAKSHATRA[d.nakshatra[0].index], hi)}</small>
            {f.length > 0 && <em>{f.map((x) => (hi ? x.name_hi : x.name)).join(", ")}</em>}</button>); })}
        {Array.from({ length: (7 - ((lead + m.days.length) % 7)) % 7 }, (_, i) => <i key={`e${i}`} />)}
      </div>
      {m.festivals.length > 0 && <section className="wb-card wb-phoneonly wb-fest"><header><h2>{hi ? "इस महीने के व्रत और त्योहार" : "Fasts and festivals this month"}</h2></header>
        {m.days.filter((d) => fest(d.date).length > 0).map((d) => <button key={d.date} type="button" onClick={() => open(d.date)}><b>{+d.date.slice(8)}</b><span>{say(VARA[d.weekday], hi)}</span><em>{fest(d.date).map((x) => (hi ? x.name_hi : x.name)).join(", ")}</em></button>)}</section>}
      <section className="wb-card"><header><h2>{hi ? "पूरे महीने की टेबल" : "The whole month"}</h2></header>
        <Table className="monthrows" on={today} press={open} head={hi ? ["तारीख़", "तिथि, कब तक", "नक्षत्र, कब तक", "योग, कब तक", "चंद्र राशि", "सूर्योदय", "सूर्यास्त", "ख़ास"] : ["Date", "Tithi, until", "Nakshatra, until", "Yoga, until", "Moon sign", "Sunrise", "Sunset", "Notes"]} rows={m.days.map((d) => ({ key: d.date, cells: [
          <>{+d.date.slice(8)} <span>{say(VARA[d.weekday], hi).slice(0, hi ? undefined : 3)}</span></>, ends(d, "tithi", (i) => say(LIMB.tithi.of(i), hi)), ends(d, "nakshatra", (i) => say(NAKSHATRA[i], hi)), ends(d, "yoga", (i) => say(DAY_YOGA27[i], hi)),
          d.moon_sign.map((s, i) => `${i ? (hi ? `, ${hour(s.start, d.date, hi)} से ` : `, from ${hour(s.start, d.date, hi)} `) : ""}${sname(s.index, hi)}`).join(""), d.sunrise.slice(11, 16), d.sunset.slice(11, 16),
          <span key="n" className="notes">{fest(d.date).map((f) => <Tag key={f.name} k="mid">{hi ? f.name_hi : f.name}</Tag>)}{[...new Set(d.yogas.map((y) => y.id))].map((y) => <Tag key={y} k="good">{say(DAY_YOGA[y], hi)}</Tag>)}{[...new Set(d.marks.map((x) => x.id))].map((x) => <Tag key={x} k={x === "bhadra" ? "bad" : ""}>{say(MARK[x], hi)}</Tag>)}</span>,
        ] }))} /></section>
      <section className="wb-card wb-gap"><header><h2>{hi ? "रोज़ के ग्रह, सुबह 5:30 पर" : "The grahas each day at 05:30"}</h2></header>
        <Table className="wrap ephem" on={today} head={[hi ? "तारीख़" : "Date", ...GRAHAS.map((g) => <span key={g} className="wb-g"><Dot g={g} />{gname(g, hi)}</span>)]} rows={m.days.map((d, i) => ({ key: d.date, cells: [+d.date.slice(8), ...GRAHAS.map((g) => { const lon = d.planets[g], s = Math.floor(lon / 30), fresh = i > 0 && Math.floor(m.days[i - 1].planets[g] / 30) !== s; return <span key={g} className={`ink${fresh ? " fresh" : ""}`}><b>{SHORT(s, hi)}</b> {degMin(lon % 30)}</span>; })] }))} />
        <p className="wb-hint in">{hi ? "रंगे हुए खाने में ग्रह नई राशि में आया है।" : "A coloured cell: the graha has come into a new sign."}</p></section>
    </>
  );
}
const degMin = (d: number) => { const m = Math.floor(d * 60 + 1e-6); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}′`; };

/** The day as a message: the limbs, sunrise and sunset, what is good and what is avoided. */
function dayText(d: DayData, city: string, hi: boolean) {
  const t = (iso: string) => hour(iso, d.date, hi), limb = (k: Kind) => `${say(LIMB[k], hi)}: ${d[k].map((x, i) => `${say(LIMB[k].of(x.index), hi)}${i < d[k].length - 1 || k === "tithi" || k === "nakshatra" ? (hi ? ` ${t(x.end)} तक` : ` until ${t(x.end)}`) : ""}`).join(hi ? ", फिर " : ", then ")}`;
  const list = (name: string, all: Array<Named & Two>) => (all.length ? ["", `*${name}*`, ...all.map((w) => `• ${say(w, hi)}: ${range(w, d.date, hi)}`)] : []);
  return [`*${hi ? "पंचांग" : "Panchang"}: ${say(VARA[d.weekday], hi)}, ${longDate(d.date, hi, { day: "numeric" })}*`, `${city}, ${hi ? "मास" : "month"} ${monthName(d, hi)}`, "", `${hi ? "सूर्योदय" : "Sunrise"} ${t(d.sunrise)}, ${hi ? "सूर्यास्त" : "sunset"} ${t(d.sunset)}`, ...KINDS.map(limb),
    ...(d.festivals.length ? [`${hi ? "व्रत और त्योहार" : "Fasts and festivals"}: ${d.festivals.map((f) => (hi ? f.name_hi : f.name)).join(", ")}`] : []), ...list(hi ? "शुभ समय" : "Good times", goodOf(d)), ...list(hi ? "इन समयों को टालें" : "Times to avoid", badOf(d))].join("\n");
}
/** The month as a message: its fasts and festivals. */
function monthText(m: MonthData, city: string, hi: boolean) {
  const days = m.days.map((d) => ({ d, f: m.festivals.filter((f) => f.date === d.date) })).filter((x) => x.f.length);
  return [`*${hi ? "व्रत और त्योहार" : "Fasts and festivals"}: ${longDate(`${m.month}-01`, hi, {})}*`, city, "", ...days.map(({ d, f }) => `• ${fmtDate(d.date, hi)}, ${say(VARA[d.weekday], hi)}: ${f.map((x) => (hi ? x.name_hi : x.name)).join(", ")}`)].join("\n");
}

const limbText = (d: DayRow, k: Kind, hi: boolean) => d[k].map((x) => `${say(LIMB[k].of(x.index), hi)} ${x.end.replace("T", " ")}`).join("; ");
function daySheet(d: DayData, hi: boolean) {
  const time = (iso: string) => iso.replace("T", " ");
  return [
    [hi ? "तारीख़" : "Date", d.date], [hi ? "वार" : "Weekday", say(VARA[d.weekday], hi)], [hi ? "मास" : "Month", monthName(d, hi)], [hi ? "विक्रम संवत" : "Vikram Samvat", d.samvat.vikram], [hi ? "शक संवत" : "Shaka", d.samvat.shaka],
    [hi ? "सूर्योदय" : "Sunrise", time(d.sunrise)], [hi ? "सूर्यास्त" : "Sunset", time(d.sunset)], [hi ? "चंद्रोदय" : "Moonrise", d.moonrise && time(d.moonrise)], [hi ? "चंद्रास्त" : "Moonset", d.moonset && time(d.moonset)], [],
    [hi ? "क्या" : "What", hi ? "नाम" : "Name", hi ? "कब से" : "From", hi ? "कब तक" : "To"],
    ...KINDS.flatMap((k) => d[k].map((x) => [say(LIMB[k], hi), say(LIMB[k].of(x.index), hi), time(x.start), time(x.end)])),
    ...goodOf(d).map((w) => [hi ? "शुभ समय" : "Good", say(w, hi), time(w.start), time(w.end)]), ...badOf(d).map((w) => [hi ? "टालें" : "Avoid", say(w, hi), time(w.start), time(w.end)]),
    ...d.choghadiya.map((c) => [hi ? "चौघड़िया" : "Choghadiya", say(CHO[c.name], hi), time(c.start), time(c.end)]), ...d.gowri.map((c) => [hi ? "गौरी पंचांग" : "Gowri", say(GOWRI[c.name], hi), time(c.start), time(c.end)]), ...d.hora.map((h) => [hi ? "होरा" : "Hora", gname(h.planet, hi), time(h.start), time(h.end)]),
    ...d.lagna.map((l) => [hi ? "लग्न" : "Lagna", sname(l.sign_index, hi), time(l.start), time(l.end)]), [],
    ...GRAHAS.map((g) => [gname(g, hi), `${sname(d.planets[g].sign_index, hi)} ${d.planets[g].dms}`, hi ? d.planets[g].nakshatra.name_hi : d.planets[g].nakshatra.name, d.planets[g].nakshatra.pada]),
  ];
}
function monthSheet(m: MonthData, hi: boolean) {
  return [
    [...(hi ? ["तारीख़", "वार", "मास", "तिथि", "नक्षत्र", "योग", "करण", "चंद्र राशि", "सूर्योदय", "सूर्यास्त", "त्योहार", "योग और चिह्न"] : ["Date", "Weekday", "Month", "Tithi", "Nakshatra", "Yoga", "Karana", "Moon sign", "Sunrise", "Sunset", "Festivals", "Yogas and marks"]), ...GRAHAS.map((g) => `${gname(g, hi)} 05:30`)],
    ...m.days.map((d) => [d.date, say(VARA[d.weekday], hi), monthName(d, hi), ...KINDS.map((k) => limbText(d, k, hi)), d.sunrise.slice(11), d.sunset.slice(11), m.festivals.filter((f) => f.date === d.date).map((f) => (hi ? f.name_hi : f.name)).join(", "),
      [...d.yogas.map((y) => say(DAY_YOGA[y.id], hi)), ...d.marks.map((x) => say(MARK[x.id], hi))].join(", "), ...GRAHAS.map((g) => `${sname(Math.floor(d.planets[g] / 30), hi)} ${degMin(d.planets[g] % 30)}`)]),
  ];
}
