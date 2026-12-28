"use client";
/** Life events against the dashas and transits of their day, the chart of a dasha's beginning, and how sure the birth time is. */
import { useState } from "react";
import { pickMessageLang } from "@/lib/hindi-labels";
import {
  birthOf, degMin, fmtDate, GRAHA, GRAHAS, HERE_TZ, mod12, nowAt, SIGN_LORD, SIGNS, VARGAS,
  type ChartData, type Client, type EventRow, type EventsData, type Graha, type LifeEvent, type Run, type TimeCheckData,
} from "./data";
import { degreesOf, retroOf, signsOf } from "./Main";
import { Word } from "./Term";
import { ChartCard, Csv, Dot, Failed, G, gname, PageHead, say, sname, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { bitName } from "./OtherDasha";
import { DASHAS, EVENT, NAKSHATRA } from "./words";

const LEVELS = [["महादशा", "Maha"], ["अंतर्दशा", "Antar"], ["प्रत्यंतर", "Pratyantar"], ["सूक्ष्म", "Sookshma"]];
const OTHERS = ["yogini", "ashtottari", "chara", "narayana", "sudasa", "kalachakra"];
const dashaName = (id: string, hi: boolean) => (id === "chara" ? (hi ? "चर (जैमिनी)" : "Chara (Jaimini)") : say(DASHAS.find((d) => d.id === id)!, hi));
const TODAY = "today";

/** The houses a graha speaks for: where it sits and what it rules, from a lagna. */
const housesOf = (g: Graha, signs: Record<Graha, number>, lagna: number) => ({ sits: mod12(signs[g] - lagna) + 1, rules: SIGN_LORD.flatMap((l, s) => (l === g ? [mod12(s - lagna) + 1] : [])).sort((a, b) => a - b) });
const links = (g: Graha, want: number[], signs: Record<Graha, number>, lagna: number) => { const h = housesOf(g, signs, lagna); return want.filter((n) => n === h.sits || h.rules.includes(n)); };

export default function Events({ client, chart, hi, style, save }: ToolProps & { chart: ChartData; save: ((e: LifeEvent[]) => Promise<void>) | null }) {
  const [tab, setTab] = useState<"events" | "time">("events");
  const [local, setLocal] = useState<LifeEvent[]>([]);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState("");
  const events = save ? client.events ?? [] : local;
  const put = async (list: LifeEvent[]) => {
    const next = [...list].sort((a, b) => a.date.localeCompare(b.date));
    if (!save) { setLocal(next); return true; }
    setBusy(true); setBad("");
    try { await save(next); return true; } catch (e) { setBad(pickMessageLang((e as Error).message, hi)); return false; } finally { setBusy(false); }
  };
  return (
    <section>
      <PageHead title={hi ? "घटनाएँ और समय जाँच" : "Events and birth time"} sub={tab === "events" ? (hi ? "जो हो चुका है उसे लिखें, फिर देखें कि उस दिन कौन सी दशा और गोचर चल रहे थे।" : "Write down what has happened and see which dashas and transits ran on that day.") : hi ? "जन्म समय कुछ मिनट आगे-पीछे हो तो क्या बदलेगा, और कौन सा समय घटनाओं से मेल खाता है।" : "What changes when the birth time is off by some minutes, and which time agrees with the events."}>
        <Switch value={tab} set={setTab} label={hi ? "क्या देखें" : "What to show"} options={[["events", hi ? "घटनाएँ" : "Events"], ["time", hi ? "समय जाँच" : "Birth time"]]} />
      </PageHead>
      {bad && <p className="wb-err big" role="alert">{bad}</p>}
      {tab === "events" ? <Life {...{ client, chart, hi, style, events, put, busy, saved: !!save }} /> : <TimeCheck {...{ client, chart, hi, events, toEvents: () => setTab("events") }} />}
    </section>
  );
}

type LifeProps = { client: Client; chart: ChartData; hi: boolean; style: ToolProps["style"]; events: LifeEvent[]; put: (l: LifeEvent[]) => Promise<boolean>; busy: boolean; saved: boolean };
function Life({ client, chart, hi, style, events, put, busy, saved }: LifeProps) {
  const today = nowAt(HERE_TZ()).slice(0, 10);
  const all: Array<LifeEvent & { key: string }> = [...events.map((e, i) => ({ ...e, key: `${e.date}-${e.kind}-${i}` })), { date: today, kind: TODAY, note: "", key: TODAY }];
  const [open, setOpen] = useState(TODAY);
  const [editing, setEditing] = useState<LifeEvent | null>(null);
  const [sure, setSure] = useState("");
  const { data, error, busy: asking } = useTool<EventsData>("events", { birth: birthOf(client), dates: [...new Set(all.map((e) => e.date))] });
  const row = (e: LifeEvent) => data?.events.find((r) => r.date === e.date);
  const name = (e: LifeEvent) => (e.kind === TODAY ? (hi ? "आज" : "Today") : say(EVENT[e.kind] ?? EVENT.other, hi));
  const L = chart.lagna.sign_index, signs = signsOf(chart), short = (g: Graha) => (hi ? GRAHA[g].shortHi : GRAHA[g].shortEn);
  const count = (e: LifeEvent, r: EventRow) => r.vimshottari!.filter((v) => links(v.lord, EVENT[e.kind]?.houses ?? [], signs, L).length).length;
  const chosen = all.find((e) => e.key === open) ?? all[all.length - 1], shown = row(chosen);
  const two = (r: EventRow, id: string) => (r.others?.[id] ?? []).map((x) => bitName({ lord: x.lord, sign: x.sign ?? x.sign_index } as Parameters<typeof bitName>[0], id, hi, true)).join(", ") || "–";
  const both = (r: EventRow) => r.both_from_lagna!.join(", ") || "–";
  const head = hi ? ["घटना", "तारीख़", "आयु", "विंशोत्तरी", "जुड़ाव", "योगिनी", "चर दशा", "गुरु-शनि दोनों के भाव"] : ["Event", "Date", "Age", "Vimshottari", "Links", "Yogini", "Chara", "Houses of both Jupiter and Saturn"];
  return (
    <>
      <EventForm key={editing ? `${editing.date}${editing.kind}` : `new${events.length}`} old={editing} {...{ hi, busy }} full={events.length >= 40} back={() => setEditing(null)}
        save={async (e) => { if (await put([...events.filter((x) => x !== editing), e])) setEditing(null); }} />
      {!saved && <p className="wb-hint">{hi ? "यह उदाहरण की कुंडली है, इसलिए घटनाएँ सेव नहीं होंगी। अपनी कुंडली में लिखी घटनाएँ आपके अकाउंट में सेव रहती हैं।" : "This is an example chart, so its events are not saved. Events of your own charts stay in your account."}</p>}
      {!data ? <Wait error={error} hi={hi} /> : <div className={asking ? "wb-busy" : ""}>
        {error && <Failed error={error} hi={hi} />}
        <div className="wb-card wb-gap">
          <header><h2>{hi ? "सब घटनाएँ" : "All events"}</h2><Csv hi={hi} name={`${client.name} ${hi ? "घटनाएँ" : "events"}`} rows={() => [head, ...all.flatMap((e) => { const r = row(e); return r && !r.before_birth ? [[name(e) + (e.note ? ` (${e.note})` : ""), e.date, r.age ?? "", r.vimshottari!.map((v) => gname(v.lord, hi)).join(" / "), EVENT[e.kind]?.houses.length ? `${count(e, r)}/4` : "", two(r, "yogini"), two(r, "chara"), both(r)]] : []; })]} /></header>
          <Table className="wb-eventlist" on={chosen.key} press={(k) => { setOpen(k); setSure(""); }} head={head} rows={all.map((e) => {
            const r = row(e), want = EVENT[e.kind]?.houses ?? [];
            if (!r || r.before_birth) return { key: e.key, cells: [<b key="b">{name(e)}</b>, fmtDate(e.date, hi), r ? (hi ? "जन्म से पहले" : "before birth") : "", "", "", "", "", ""] };
            const n = count(e, r);
            return { key: e.key, cells: [<b key="b">{name(e)}</b>, fmtDate(e.date, hi), r.age, <span key="v" className="ink">{r.vimshottari!.map((v, i) => <span key={i} className="wb-g in tight"><Dot g={v.lord} />{short(v.lord)}</span>)}</span>,
              want.length ? <Tag k={n >= 3 ? "good" : n === 2 ? "mid" : ""}>{n} / 4</Tag> : "", two(r, "yogini"), two(r, "chara"), <>{r.both_from_lagna!.map((h) => <b key={h} className={want.includes(h) ? "up" : ""}>{h} </b>)}{!r.both_from_lagna!.length && "–"}</>] };
          })} />
          <p className="wb-hint in">{hi ? "जुड़ाव: चार दशा स्वामियों में से कितने उस घटना के भावों में बैठे हैं या उनके स्वामी हैं।" : "Links: how many of the four dasha lords sit in, or rule, the houses of that event."}</p>
        </div>
        {shown && !shown.before_birth && <OneEvent key={chosen.key} {...{ client, chart, hi, style, e: chosen, r: shown }} title={name(chosen)}
          acts={chosen.kind !== TODAY && <><button type="button" className="wb-link" onClick={() => setEditing(events.find((x) => x.date === chosen.date && x.kind === chosen.kind && x.note === chosen.note) ?? null)}>{hi ? "सुधारें" : "Edit"}</button>
            <button type="button" className="wb-link" disabled={busy} onClick={() => { if (sure !== chosen.key) return setSure(chosen.key); setSure(""); void put(events.filter((_, i) => all[i].key !== chosen.key)).then((ok) => ok && setOpen(TODAY)); }}>{sure === chosen.key ? (hi ? "सच में हटाएँ?" : "Really delete?") : hi ? "हटाएँ" : "Delete"}</button></>} />}
      </div>}
    </>
  );
}

function EventForm({ old, hi, busy, full, save, back }: { old: LifeEvent | null; hi: boolean; busy: boolean; full: boolean; save: (e: LifeEvent) => void; back: () => void }) {
  const [date, setDate] = useState(old?.date ?? ""), [kind, setKind] = useState(old?.kind ?? "marriage"), [note, setNote] = useState(old?.note ?? "");
  if (full && !old) return <p className="wb-hint">{hi ? "एक कुंडली में 40 घटनाएँ तक लिखी जा सकती हैं।" : "One chart holds up to 40 events."}</p>;
  return (
    <form className="wb-form wb-eventform" onSubmit={(e) => { e.preventDefault(); save({ date, kind, note: note.trim() }); }}>
      <label><small>{hi ? "क्या हुआ" : "What happened"}</small><select value={kind} onChange={(e) => setKind(e.target.value)}>{Object.entries(EVENT).map(([k, t]) => <option key={k} value={k}>{say(t, hi)}</option>)}</select></label>
      <label><small>{hi ? "किस दिन" : "On which day"}</small><input type="date" value={date} min="1800-01-02" max="2396-12-31" required onChange={(e) => setDate(e.target.value)} /></label>
      <label className="grow"><small>{hi ? "छोटा नोट (चाहें तो)" : "A short note (optional)"}</small><input value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} /></label>
      <span className="wb-actions"><button type="submit" className="wb-new" disabled={busy}>{old ? (hi ? "सुधार सेव करें" : "Save the change") : hi ? "घटना जोड़ें" : "Add the event"}</button>{old && <button type="button" className="wb-link" onClick={back}>{hi ? "रहने दें" : "Cancel"}</button>}</span>
    </form>
  );
}

/** Everything that ran on one day, held against the houses of the event. */
function OneEvent({ client, chart, hi, style, e, r, title, acts }: { client: Client; chart: ChartData; hi: boolean; style: ToolProps["style"]; e: LifeEvent; r: EventRow; title: string; acts: React.ReactNode }) {
  const kind = EVENT[e.kind], want = kind?.houses ?? [], L = chart.lagna.sign_index, signs = signsOf(chart);
  const [level, setLevel] = useState(1);
  const h = (list: number[]) => [...new Set(list)].map((n, i) => <b key={n} className={want.includes(n) ? "up" : ""}>{i > 0 && ", "}{n}</b>);
  const when = (x: Run) => <>{fmtDate(x.start, hi)} <span>{hi ? "से" : "to"}</span> {fmtDate(x.end, hi)}</>;
  const varga = kind && chart.vargas[kind.varga], v = kind && VARGAS.find((x) => x.id === kind.varga)!;
  const run = r.vimshottari![Math.min(level, r.vimshottari!.length - 1)];
  return (
    <>
      <PageHead title={`${title}, ${fmtDate(e.date, hi)}`} sub={[hi ? `आयु ${r.age} साल` : `age ${r.age}`, want.length ? (hi ? `देखने वाले भाव: ${want.join(", ")}` : `houses looked at: ${want.join(", ")}`) : "", e.note].filter(Boolean).join(" · ")}>{acts}</PageHead>
      <div className="wb-split wb-event">
        <div className="wb-stack">
          <section className="wb-card"><header><h2><Word>{hi ? "विंशोत्तरी दशा" : "Vimshottari dasha"}</Word></h2></header>
            <Table head={hi ? ["स्तर", "स्वामी", "बैठा है", "भावेश", kind ? `${v!.hi} में` : "नवांश में", "कब से कब तक"] : ["Level", "Lord", "Sits in", "Rules", kind ? `In ${v!.en}` : "In Navamsha", "From, to"]} rows={r.vimshottari!.map((x, i) => {
              const at = housesOf(x.lord, signs, L), c = varga ?? chart.vargas.D9;
              return { key: LEVELS[i][1], cells: [hi ? LEVELS[i][0] : LEVELS[i][1], <G key="g" g={x.lord} hi={hi} />, h([at.sits]), at.rules.length ? h(at.rules) : <span>{hi ? `राशि स्वामी ${gname(SIGN_LORD[signs[x.lord]], hi)}` : `sign lord ${SIGN_LORD[signs[x.lord]]}`}</span>, h([mod12(c.planets[x.lord] - c.lagna) + 1]), when(x)] };
            })} />
            <p className="wb-hint in">{want.length ? (hi ? "हरे अंक: इस घटना के भाव।" : "Green numbers: the houses of this event.") : hi ? "भावों के अंक लग्न से हैं।" : "House numbers are from the lagna."}</p></section>
          <section className="wb-card"><header><h2>{hi ? "दूसरी दशाएँ" : "Other dashas"}</h2></header>
            <Table head={hi ? ["दशा", "महादशा", "अंतर्दशा", "अंतर्दशा कब तक"] : ["Dasha", "Maha", "Antar", "Antar until"]} rows={OTHERS.map((id) => {
              const list = r.others?.[id] ?? [], one = (x?: Run) => {
                if (!x) return hi ? "पूरी हो चुकी" : "completed";
                const s = x.sign ?? x.sign_index;
                return s === undefined ? <><Dot g={x.lord!} />{bitName({ lord: x.lord } as Parameters<typeof bitName>[0], id, hi, true)} <span>{hi ? "भाव" : "h"} </span>{h([housesOf(x.lord!, signs, L).sits, ...housesOf(x.lord!, signs, L).rules])}</> : <>{sname(s, hi)} <span>{hi ? "भाव" : "h"} </span>{h([mod12(s - L) + 1])}</>;
              };
              return { key: id, cells: [dashaName(id, hi), one(list[0]), list.length ? one(list[1]) : "", list[1] ? fmtDate(list[1].end, hi) : ""] };
            })} /></section>
          <section className="wb-card"><header><h2>{hi ? "उस दिन का गोचर" : "The sky of that day"}</h2></header>
            <Table head={hi ? ["ग्रह", "राशि", "लग्न से", "चंद्र से"] : ["Graha", "Sign", "From lagna", "From Moon"]} rows={(["Jupiter", "Saturn", "Rahu", "Mars", "Sun"] as Graha[]).map((g) => { const s = r.sky![g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, <>{sname(s.sign_index, hi)}{s.retrograde && g !== "Rahu" && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>, h([s.from_lagna]), h([s.from_moon])] }; })} />
            <p className="wb-hint in">{hi ? "गुरु और शनि दोनों का प्रभाव: लग्न से भाव " : "Both Jupiter and Saturn touch: from the lagna, house "}{r.both_from_lagna!.length ? h(r.both_from_lagna!) : "–"}{hi ? "; चंद्र से भाव " : "; from the Moon, house "}{r.both_from_moon!.length ? h(r.both_from_moon!) : "–"}{r.sudarshana && <>{hi ? "। सुदर्शन चक्र: साल का भाव " : ". Sudarshana: the year's house "}{h([r.sudarshana.year_house])}{hi ? ", महीने का भाव " : ", the month's house "}{h([r.sudarshana.month_house])}</>}{hi ? "।" : "."}</p></section>
        </div>
        <div className="wb-stack">
          <Entry {...{ client, hi, style, run }} title={hi ? `${gname(run.lord, hi)} की ${LEVELS[level][0]} का प्रवेश` : `${run.lord} ${LEVELS[level][1].toLowerCase()}dasha begins`}>
            <Switch value={String(level)} set={(x) => setLevel(+x)} label={hi ? "किस दशा का प्रवेश" : "Which dasha's beginning"} options={LEVELS.slice(0, 3).map(([a, b], i) => [String(i), hi ? a : b])} />
          </Entry>
        </div>
      </div>
    </>
  );
}

/** Dasha pravesh: the chart of the moment a period began, at the birth place. */
function Entry({ client, hi, style, run, title, children }: { client: Client; hi: boolean; style: ToolProps["style"]; run: Run & { lord: Graha }; title: string; children: React.ReactNode }) {
  const early = run.start < "1800-01-02";
  const { data: c, error, busy } = useTool<ChartData>("chart", early ? null : { dob: run.start.slice(0, 10), tob: run.start.slice(11, 16), lat: client.lat, lon: client.lon, tz: client.tz });
  if (early) return <section className="wb-card wb-pad">{children}<p className="wb-hint">{hi ? "यह दशा 1800 से पहले शुरू हुई थी, इसकी कुंडली नहीं बनती।" : "This period began before 1800, so its chart is not drawn."}</p></section>;
  if (!c) return <section className="wb-card wb-pad">{children}<Wait error={error} hi={hi} /></section>;
  const h = housesOf(run.lord, signsOf(c), c.lagna.sign_index);
  return (
    <ChartCard className={busy ? "wb-busy" : ""} title={title} client={client} hi={hi} lagna={c.lagna.sign_index} signs={signsOf(c)} degrees={degreesOf(c)} retro={retroOf(c)} style={style} pick={{ graha: run.lord }} showDrishti label={title}>
      <div className="wb-entry">{children}
        <p>{hi ? `${fmtDate(run.start, hi)}, ${run.start.slice(11, 16)} की कुंडली, जन्म स्थान पर। दशा स्वामी ${gname(run.lord, hi)} यहाँ भाव ${h.sits} में${h.rules.length ? ` है और भाव ${h.rules.join(", ")} का स्वामी है` : " है"}।` : `The chart of ${fmtDate(run.start, hi)}, ${run.start.slice(11, 16)}, at the birth place. The dasha lord ${run.lord} is in house ${h.sits} here${h.rules.length ? ` and rules ${h.rules.join(", ")}` : ""}.`}</p>
        <p>{GRAHAS.filter((g) => g !== run.lord && c.planets[g].house === h.sits).length > 0 && <>{hi ? "साथ में: " : "With it: "}{GRAHAS.filter((g) => g !== run.lord && c.planets[g].house === h.sits).map((g) => gname(g, hi)).join(", ")}{hi ? "।" : "."}</>}</p></div>
    </ChartCard>
  );
}

/* ── the birth time ── */
const COLS = [2, 3, 4, 7, 9, 10, 12, 16, 24, 30, 60];
/** "10:30" and 2.51 minutes as "10:32:31". */
function clock(tob: string, minutes: number) {
  const [h, m] = tob.split(":").map(Number), t = (((h * 3600 + m * 60 + Math.round(minutes * 60)) % 86400) + 86400) % 86400, two = (n: number) => String(n).padStart(2, "0");
  return `${two(Math.floor(t / 3600))}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}`;
}
const span = (minutes: number, hi: boolean) => { const s = Math.round(Math.abs(minutes) * 60), m = Math.floor(s / 60); return m >= 60 ? (hi ? `${Math.floor(m / 60)} घं ${m % 60} मि` : `${Math.floor(m / 60)} h ${m % 60} min`) : m >= 10 || !(s % 60) ? `${m} ${hi ? "मि" : "min"}` : `${m ? `${m} ${hi ? "मि" : "min"} ` : ""}${s % 60} ${hi ? "से" : "s"}`; };

function TimeCheck({ client, chart, hi, events, toEvents }: { client: Client; chart: ChartData; hi: boolean; events: LifeEvent[]; toEvents: () => void }) {
  const [step, setStep] = useState("2");
  const lived = events.filter((e) => e.date > client.dob).slice(-12);
  const { data: d, error, busy } = useTool<TimeCheckData>("timecheck", { birth: birthOf(client), step: +step, dates: lived.map((e) => e.date) });
  if (!d) return <Wait error={error} hi={hi} />;
  const mid = d.rows[5], signs = signsOf(chart), tag = (s: number) => (hi ? SIGNS[s].hi : SIGNS[s].en.slice(0, 3));
  const vname = (n: number) => { const v = VARGAS.find((x) => x.id === `D${n}`)!; return `D-${n} ${say(v, hi)}`; };
  const near = d.kunda.near.map((w) => `${clock(client.tob, w.from)} – ${clock(client.tob, w.to)}`);
  return (
    <div className={busy ? "wb-busy" : ""}>
      <div className="wb-split even">
        <section className="wb-card"><header><h2>{hi ? "समय में कितनी ग़लती चलेगी" : "How much error is safe"}</h2></header>
          <Table head={hi ? ["वर्ग", "लग्न", "इससे पहले", "इसके बाद", "पक्का रहेगा"] : ["Varga", "Lagna", "Before this", "After this", "Safe within"]} rows={d.edges.map((x) => {
            const margin = Math.min(x.before ? -x.before.minutes : 999, x.after ? x.after.minutes : 999);
            const turn = (t: typeof x.before) => (t ? <>{clock(client.tob, t.minutes)} <span>{tag(t.sign)}</span></> : <span>{hi ? "ढाई घंटे तक नहीं" : "not for 2½ hours"}</span>);
            return { key: String(x.varga), cells: [vname(x.varga), sname(x.sign, hi), turn(x.before), turn(x.after), <Tag key="t" k={margin < 1 ? "bad" : margin < 4 ? "mid" : "good"}>± {margin === 999 ? (hi ? "ढाई घंटे" : "2½ h") : span(margin, hi)}</Tag>] };
          })} />
          <p className="wb-hint in">{hi ? "समय इन दो घड़ियों के बीच कहीं भी हो, उस वर्ग का लग्न यही रहेगा।" : "Anywhere between the two clock times the lagna of that varga stays the same."}</p></section>
        <section className="wb-card"><header><h2><Word>{hi ? "कुंद जाँच" : "The kunda check"}</Word></h2></header>
          <div className="wb-pad top"><p><Tag k={d.kunda.agrees ? "good" : "mid"}>{d.kunda.agrees ? (hi ? "मेल खाता है" : "Agrees") : hi ? "मेल नहीं खाता" : "Does not agree"}</Tag> {hi ? `कुंद ${sname(d.kunda.sign_index, hi)} ${degMin(d.kunda.longitude)}, नक्षत्र ${d.kunda.nakshatra.name_hi}। जन्म नक्षत्र ${say(NAKSHATRA[d.kunda.birth_star], hi)}।` : `Kunda ${sname(d.kunda.sign_index, hi)} ${degMin(d.kunda.longitude)}, in ${d.kunda.nakshatra.name}. The birth star is ${say(NAKSHATRA[d.kunda.birth_star], hi)}.`}</p>
            {near.length > 0 && <p>{d.kunda.agrees ? (hi ? "यह मेल इतने समय तक रहता है: " : "It agrees from ") : hi ? "पास के समय जिनमें मेल बैठता है: " : "The nearest times that agree: "}<b>{near.join(hi ? " या " : " or ")}</b></p>}
            <p className="wb-hint">{hi ? "लग्न के अंश को 81 से गुणा करके कुंद बनता है। उसका नक्षत्र जन्म नक्षत्र या उससे दसवाँ या उन्नीसवाँ हो तो समय सही माना जाता है। इसे अकेला सबूत न मानें, घटनाओं से भी मिलाएँ।" : "Kunda is the lagna's longitude times 81. When its star is the birth star, or the 10th or 19th from it, the time is held to be right. Do not rely on it alone; check with the events too."}</p></div></section>
      </div>
      <PageHead title={hi ? "ग्यारह समय, साथ-साथ" : "Eleven times side by side"} sub={hi ? "जो खाना रंगीन है वह लिखे हुए जन्म समय से अलग है।" : "A coloured cell differs from the recorded birth time."}>
        <Switch value={step} set={setStep} label={hi ? "समय का अंतर" : "Minutes apart"} options={["1", "2", "5", "10"].map((n) => [n, hi ? `${n} मि` : `${n} min`])} />
        <Csv hi={hi} name={`${client.name} ${hi ? "समय जाँच" : "birth time"}`} rows={() => [[hi ? "समय" : "Time", hi ? "लग्न" : "Lagna", ...COLS.map((n) => `D-${n}`), hi ? "कुंद" : "Kunda", ...lived.map((e) => `${say(EVENT[e.kind] ?? EVENT.other, hi)} ${e.date}`)], ...d.rows.map((r) => [r.at.slice(11), `${sname(r.lagna.sign_index, hi)} ${r.lagna.dms}`, ...COLS.map((n) => sname(r.vargas[`D${n}`], hi)), r.kunda ? (hi ? "मेल" : "agrees") : "", ...r.dashas.map((x) => x.map((g) => gname(g, hi)).join(" / "))])]} />
      </PageHead>
      <div className="wb-card"><Table className="wb-times" on={mid.at} head={[hi ? "समय" : "Time", hi ? "लग्न" : "Lagna", ...COLS.map((n) => `D-${n}`), hi ? "कुंद" : "Kunda"]} rows={d.rows.map((r) => ({ key: r.at, cells: [
        <><b>{r.at.slice(11)}</b> <span>{r.shift ? `${r.shift > 0 ? "+" : "−"}${Math.abs(r.shift)}` : hi ? "लिखा हुआ" : "recorded"}</span></>, <>{r.lagna.sign_index === mid.lagna.sign_index ? tag(r.lagna.sign_index) : <i className="wb-rel other">{tag(r.lagna.sign_index)}</i>} <span>{degMin(r.lagna.longitude)}</span></>,
        ...COLS.map((n) => { const s = r.vargas[`D${n}`]; return s === mid.vargas[`D${n}`] ? tag(s) : <i key={n} className="wb-rel other">{tag(s)}</i>; }), r.kunda ? <Tag key="k" k="good">{hi ? "मेल" : "Agrees"}</Tag> : ""] }))} /></div>
      <h2 className="wb-sub">{hi ? "हर समय पर घटनाओं की दशा" : "The dashas of the events, for each time"}</h2>
      {lived.length ? <div className="wb-card"><Table className="wb-times" head={[hi ? "घटना" : "Event", ...d.rows.map((r) => (r.shift ? r.at.slice(11) : <b key="m">{r.at.slice(11)}</b>))]} rows={lived.map((e, i) => {
        const want = (EVENT[e.kind] ?? EVENT.other).houses, base = mid.dashas[i].join();
        return { key: `${e.date}${e.kind}${i}`, cells: [<><b>{say(EVENT[e.kind] ?? EVENT.other, hi)}</b> <span>{fmtDate(e.date, hi)}</span></>, ...d.rows.map((r) => {
          const list = r.dashas[i], n = list.filter((g) => links(g, want, signs, r.lagna.sign_index).length).length, t = list.map((g) => (hi ? GRAHA[g].shortHi : GRAHA[g].shortEn)).join(" ");
          return <span key={r.at} className="cellrun">{list.join() === base ? t : <i className="wb-rel other">{t}</i>}{want.length > 0 && <small className={n >= 3 ? "up" : ""}>{n}/4</small>}</span>;
        })] };
      })} /><p className="wb-hint in">{hi ? "महादशा, अंतर्दशा, प्रत्यंतर और सूक्ष्म के स्वामी। नीचे का अंक बताता है कि चार में से कितने उस घटना के भावों से जुड़ते हैं। जो समय सबसे ज़्यादा घटनाओं पर टिके, वह ज़्यादा भरोसे का है।" : "Lords of the maha, antar, pratyantar and sookshma. The number below says how many of the four are linked with the event's houses. The time that holds for most events is the more trustworthy one."}</p></div>
        : <p className="wb-none">{hi ? "पहले कुछ घटनाएँ लिखें, जैसे विवाह, नौकरी या संतान का दिन। फिर यहाँ दिखेगा कि किस समय पर दशाएँ उनसे मेल खाती हैं।" : "First write down some events, such as the day of a marriage, a job or a child. Then you will see here at which time the dashas agree with them."} <button type="button" className="wb-get" onClick={toEvents}>{hi ? "घटनाएँ लिखें" : "Write events"}</button></p>}
      <p className="wb-hint">{hi ? "समय बदलना हो तो ऊपर नाम दबाकर ‘सुधारें’ में बदलें। पुराना समय अपने नोट में लिख लें।" : "To change the time, press the name above and choose Edit. Write the old time in your notes first."}</p>
    </div>
  );
}
