"use client";
/** Transit search: when a graha comes to a birth point, into a sign or a star, to a degree, or to another graha. */
import { useState } from "react";
import { birthOf, degMin, DRISHTI, fmtDate, fmtTime, GRAHAS, SIGNS, type ChartData, type Graha, type SkyFindData, type SkyPart, type Two } from "./data";
import { skyfindLines } from "./glance";
import { gap, houseFrom, matter, nthLook, signOf } from "./read";
import { City, nowIn, onMyClock, useHere } from "./Strips";
import { Csv, Failed, G, Glance, gname, PageHead, say, sname, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { NAKSHATRA, starName } from "./words";

type Kind = "birth" | "sign" | "star" | "degree" | "graha";
type Point = Graha | "Lagna";
/** What is asked. All fields stay filled, so that going back to a kind finds its last choice. */
interface Asked { planet: Graha; kind: Kind; other: Point; house: number; sign: number; star: number; pada: number; deg: number; min: number }
const KINDS: Array<[Kind, Two]> = [["birth", { hi: "जन्म के ग्रह या लग्न पर", en: "On a birth graha or the lagna" }], ["sign", { hi: "किसी राशि या भाव में", en: "Into a sign or house" }], ["star", { hi: "किसी नक्षत्र में", en: "Into a star" }], ["degree", { hi: "ठीक एक अंश पर", en: "To one exact degree" }], ["graha", { hi: "दूसरे ग्रह के साथ", en: "With another graha" }]];
/** The question an answer belongs to: while the next answer is on its way, the old one still reads as its own question. */
interface Held { d: SkyFindData; q: Asked; back: boolean; at: string; day: string; tz: string }
const FIRST: Asked = { planet: "Saturn", kind: "birth", other: "Moon", house: 1, sign: 0, star: 0, pada: 0, deg: 0, min: 0 };
const NODES: Graha[] = ["Rahu", "Ketu"];
const canMeet = (a: Graha, b: Point) => b !== "Lagna" && a !== b && !(NODES.includes(a) && NODES.includes(b));

export default function SkyFind({ client, chart, hi, go }: ToolProps & { chart: ChartData; go: (tool: string, aim?: string) => void }) {
  const [place, setPlace] = useHere();
  const [now] = useState(() => nowIn(place.tzName));
  const [q, setQ] = useState<Asked>(FIRST);
  const [day, setDay] = useState(now.slice(0, 10));
  const [back, setBack] = useState<"on" | "back">("on");
  const at = day === now.slice(0, 10) ? now : `${day}T00:00`;
  const set = (p: Partial<Asked>) => setQ((x) => {
    const n = { ...x, ...p };
    if (![1, ...DRISHTI[n.planet]].includes(n.house)) n.house = 1;
    if (n.kind === "graha" && !canMeet(n.planet, n.other)) n.other = GRAHAS.find((g) => canMeet(n.planet, g) && !["Moon", "Sun"].includes(g))!;
    return n;
  });
  const quick: Array<[Two, Partial<Asked>]> = [
    [{ hi: "शनि जन्म चंद्र पर", en: "Saturn on the birth Moon" }, { planet: "Saturn", kind: "birth", other: "Moon", house: 1 }],
    [{ hi: "गुरु जन्म लग्न पर", en: "Jupiter on the birth lagna" }, { planet: "Jupiter", kind: "birth", other: "Lagna", house: 1 }],
    [{ hi: "गुरु भाव 7 में", en: "Jupiter in house 7" }, { planet: "Jupiter", kind: "sign", sign: signOf(chart, 7) }],
    [{ hi: "शनि भाव 10 में", en: "Saturn in house 10" }, { planet: "Saturn", kind: "sign", sign: signOf(chart, 10) }],
    [{ hi: "राहु जन्म सूर्य पर", en: "Rahu on the birth Sun" }, { planet: "Rahu", kind: "birth", other: "Sun", house: 1 }],
    [{ hi: "गुरु और शनि की युति", en: "Jupiter joins Saturn" }, { planet: "Jupiter", kind: "graha", other: "Saturn", house: 1 }],
  ];
  const isOn = (p: Partial<Asked>) => (Object.keys(p) as Array<keyof Asked>).every((k) => q[k] === p[k]);
  const { planet, kind } = q, two = kind === "birth" || kind === "graha";
  const what = kind === "degree" ? { sign: q.sign, degrees: q.deg + q.min / 60 } : kind === "sign" ? { sign: q.sign } : kind === "star" ? { star: q.star, pada: q.pada } : { other: q.other, house: q.house };
  const { data, error, busy } = useTool<SkyFindData>("transit/find", { birth: birthOf(client), where: { lat: place.lat, lon: place.lon, timezone: place.tzName }, at, back: back === "back", planet, kind, ...what });

  const [held, setHeld] = useState<Held | null>(null);
  if (data && !busy && !error && held?.d !== data) setHeld({ d: data, q, back: back === "back", at, day: day === now.slice(0, 10) ? "" : day, tz: place.tzName });
  const look = (n: number) => (n === 1 ? (hi ? "साथ (ऊपर)" : "together (over it)") : hi ? `${nthLook(n, hi)} दृष्टि से` : `by its ${nthLook(n, hi)} aspect`);
  const found = held && !error && readFound({ ...held, client, chart, hi, open: (key) => go("gochar", onMyClock(key.slice(0, 16), held.tz)) });
  return (
    <section>
      <PageHead term="skyfind" title={hi ? "गोचर खोज" : "Transit search"} sub={hi ? "कोई ग्रह किसी जगह कब पहुँचेगा या पिछली बार कब पहुँचा था।" : "When a graha will reach a place, or when it last did."}>{found && found.csv}</PageHead>
      <div className="wb-chips wb-ask" role="group" aria-label={hi ? "अक्सर पूछे जाने वाले" : "Often asked"}>{quick.map(([t, p]) => <button key={t.en} type="button" aria-pressed={isOn(p)} onClick={() => set(p)}>{say(t, hi)}</button>)}</div>
      <div className="wb-form">
        <label><small>{hi ? "ग्रह" : "Graha"}</small><select value={planet} onChange={(e) => set({ planet: e.target.value as Graha })}>{GRAHAS.map((g) => <option key={g} value={g}>{gname(g, hi)}</option>)}</select></label>
        <label><small>{hi ? "कहाँ पहुँचे" : "Reaches"}</small><select value={kind} onChange={(e) => set({ kind: e.target.value as Kind })}>{KINDS.map(([k, t]) => <option key={k} value={k}>{say(t, hi)}</option>)}</select></label>
        {two && <label><small>{kind === "birth" ? (hi ? "जन्म का कौन" : "Which birth point") : hi ? "कौन सा ग्रह" : "Which graha"}</small><select value={q.other} onChange={(e) => set({ other: e.target.value as Point })}>
          {kind === "birth" && <option value="Lagna">{hi ? "लग्न" : "Lagna"} ({sname(chart.lagna.sign_index, hi)} {degMin(chart.lagna.degrees)})</option>}
          {GRAHAS.filter((g) => kind === "birth" || canMeet(planet, g)).map((g) => <option key={g} value={g}>{gname(g, hi)}{kind === "birth" && ` (${sname(chart.planets[g].sign_index, hi)} ${degMin(chart.planets[g].degrees)})`}</option>)}</select></label>}
        {two && <label><small>{hi ? "कैसे" : "How"}</small><select value={q.house} onChange={(e) => set({ house: +e.target.value })}>{[1, ...DRISHTI[planet]].map((n) => <option key={n} value={n}>{look(n)}</option>)}</select></label>}
        {(kind === "sign" || kind === "degree") && <label><small>{hi ? "राशि" : "Sign"}</small><select value={q.sign} onChange={(e) => set({ sign: +e.target.value })}>{SIGNS.map((s, i) => <option key={s.en} value={i}>{say(s, hi)} ({hi ? "भाव" : "house"} {houseFrom(chart.lagna.sign_index, i)})</option>)}</select></label>}
        {kind === "degree" && <div><small>{hi ? "अंश और कला" : "Degrees and minutes"}</small><span className="wb-degmin"><input type="number" min={0} max={29} value={q.deg} onChange={(e) => set({ deg: Math.min(29, Math.max(0, Math.floor(+e.target.value) || 0)) })} aria-label={hi ? "अंश" : "Degrees"} />° <input type="number" min={0} max={59} value={q.min} onChange={(e) => set({ min: Math.min(59, Math.max(0, Math.floor(+e.target.value) || 0)) })} aria-label={hi ? "कला" : "Minutes"} />′</span></div>}
        {kind === "star" && <><label><small>{hi ? "नक्षत्र" : "Star"}</small><select value={q.star} onChange={(e) => set({ star: +e.target.value })}>{NAKSHATRA.map((n, i) => <option key={n.en} value={i}>{say(n, hi)}</option>)}</select></label>
          <label><small>{hi ? "पद" : "Pada"}</small><select value={q.pada} onChange={(e) => set({ pada: +e.target.value })}>{[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n || (hi ? "पूरा नक्षत्र" : "The whole star")}</option>)}</select></label></>}
        <div><small>{hi ? "किस ओर" : "Which way"}</small><Switch value={back} set={setBack} label={hi ? "किस ओर" : "Which way"} options={[["on", hi ? "आगे" : "Ahead"], ["back", hi ? "पीछे" : "Behind"]]} /></div>
        <label><small>{hi ? "इस तारीख़ से" : "From this date"}</small><input type="date" value={day} min="1800-01-02" max="2399-12-30" onChange={(e) => e.target.value.length === 10 && setDay(e.target.value)} /></label>
        <div><small>{hi ? "किस शहर की घड़ी" : "Clock of"}</small><City place={place} set={setPlace} hi={hi} /></div>
      </div>
      {error ? <Failed error={error} hi={hi} /> : !found ? <Wait error="" hi={hi} /> : <div className={busy ? "wb-busy" : ""}>{found.view}</div>}
    </section>
  );
}

/** The answer in words and rows, and its button for Excel, which stands in the heading. */
function readFound({ d, q, back, at, day, client, chart, hi, open }: Omit<Held, "tz"> & Pick<ToolProps, "client" | "hi"> & { chart: ChartData; open: (key: string) => void }) {
  const { planet, kind } = q, point = (p: Point) => (p === "Lagna" ? (hi ? "लग्न" : "lagna") : gname(p, hi));
  const star = say(NAKSHATRA[q.star], hi), deg = `${q.deg}°${String(q.min).padStart(2, "0")}′`;
  const asked = kind === "sign" ? (hi ? `${gname(planet, hi)} ${sname(q.sign, hi)} में` : `${planet} in ${sname(q.sign, hi)}`)
    : kind === "star" ? (hi ? `${gname(planet, hi)} ${star}${q.pada ? ` पद ${q.pada}` : ""} में` : `${planet} in ${star}${q.pada ? `, pada ${q.pada}` : ""}`)
    : kind === "degree" ? (hi ? `${gname(planet, hi)} ${sname(q.sign, hi)} ${deg} पर` : `${planet} at ${sname(q.sign, hi)} ${deg}`)
    : hi ? `${gname(planet, hi)} ${kind === "birth" ? "जन्म के " : ""}${point(q.other)} ${q.house === 1 ? (kind === "birth" ? "पर" : "के साथ") : `पर, ${nthLook(q.house, hi)} दृष्टि से`}` : `${planet} ${q.house === 1 ? (kind === "birth" ? "on" : "with") : `aspecting (${nthLook(q.house, hi)})`} ${kind === "birth" ? "the birth " : ["Sun", "Moon"].includes(q.other) ? "the " : ""}${point(q.other)}`;
  const stay = kind === "sign" || kind === "star", first = d.visits[0], on = first?.find((p) => p.at <= at && p.until !== null && at < p.until), main = on ?? first?.[0];
  const lords = (p: SkyPart) => p.dasha.map((g) => gname(g, hi)).join(" / "), age = (p: SkyPart) => (p.age !== null && p.age <= 120 ? p.age : null); // the dashas end there too
  const way = (p: SkyPart) => (p.direct ? (hi ? "मार्गी" : "Direct") : hi ? "वक्री" : "Retrograde");
  // where it stands is the same in every row but for a meeting of two, or a star that lies in two signs: then it is said above
  const all = d.visits.flat(), places = kind === "graha" || all.some((p) => p.from_lagna !== all[0].from_lagna);
  const head = (where: boolean) => [hi ? "कब" : "When", ...(stay ? [hi ? "कब तक" : "Until"] : []), hi ? "चाल" : "Motion", ...(where ? [hi ? "राशि और अंश" : "Sign and degree", hi ? "लग्न से" : "From lagna", hi ? "चंद्र से" : "From Moon"] : []), hi ? "आयु" : "Age", hi ? "दशा" : "Dasha"];
  const csv = d.visits.length > 0 && <Csv hi={hi} name={`${client.name} ${asked}`} rows={() => [[asked], head(true), ...d.visits.flatMap((v) => v.map((p) => [p.at.replace("T", " "), ...(stay ? [p.until?.replace("T", " ") ?? ""] : []), way(p), `${sname(p.point.sign_index, hi)} ${p.point.dms}`, p.from_lagna, p.from_moon, age(p), lords(p)]))]} />;
  const view = (
    <>
      {!main ? <p className="wb-shutline">{hi ? "1800 से 2399 के बीच इस तरफ़ ऐसा नहीं होता।" : "Not on this side of the date, between 1800 and 2399."}</p> : <>
        <section className="wb-verdict" aria-live="polite"><small>{asked}{on ? (hi ? ", अभी चल रहा है" : ", running now") : back ? (hi ? ", पिछली बार" : ", the last time") : hi ? ", अगली बार" : ", the next time"}</small>
          <b>{on ? (hi ? `${fmtDate(on.until!, hi)} तक` : `Until ${fmtDate(on.until!, hi)}`) : stay ? `${fmtDate(main.at, hi)} – ${fmtDate(main.until!, hi)}` : fmtTime(main.at, hi)}</b>
          <span>{on ? (hi ? `${fmtTime(on.at, hi)} से।` : `Since ${fmtTime(on.at, hi)}.`) : gap(at, main.at, hi) ? (hi ? `${gap(at, main.at, hi)} ${back ? "पहले" : "बाद"}।` : `${gap(at, main.at, hi)} ${back ? "earlier" : day ? "later" : "from now"}.`) : ""} {age(main) !== null && (hi ? `आयु ${age(main)}${lords(main) && `, दशा ${lords(main)}`}।` : `Age ${age(main)}${lords(main) && `, dasha ${lords(main)}`}.`)}</span></section>
        <Glance hi={hi} lines={skyfindLines(d, planet, main, chart, back, hi)} />
        <div className="wb-card"><Table className="snug" head={head(places)} press={open} rows={d.visits.flatMap((v) => v.map((p, i) => ({ key: `${p.at}${p.direct}`, cells: [
          i ? <span key="w">{hi ? "फिर " : "again "}{fmtTime(p.at, hi)}</span> : <b key="w">{fmtTime(p.at, hi)}</b>, ...(stay ? [p.until ? fmtDate(p.until, hi) : "–"] : []), <Tag key="m" k={p.direct || NODES.includes(planet) ? "" : "mid"}>{way(p)}</Tag>, ...(places ? [<>{sname(p.point.sign_index, hi)} <span>{degMin(p.point.degrees)}</span></>, <>{p.from_lagna} <span>{matter(p.from_lagna, hi)}</span></>, p.from_moon] : []),
          age(p) ?? "–", <span key="d" className="ink">{lords(p) || "–"}</span>] })))} /></div>
        <p className="wb-hint">{hi ? "किसी तारीख़ को दबाएँ, उस घड़ी का पूरा गोचर खुलेगा। ‘फिर’ वाली तारीख़ें वक्री चाल से उसी फेरे में दोबारा आना है।" : "Press a date to open the transits of that moment. ‘Again’ marks a return in the same round, by retrograde motion."}</p>
      </>}
      <p className="wb-hint">{hi ? `${!day ? "अभी" : `${fmtDate(day, hi)} को`} ` : `${!day ? "Now" : `On ${fmtDate(day, hi)}`}: `}<G g={planet} hi={hi} /> {sname(d.now.sign_index, hi)} {degMin(d.now.degrees)}, {starName(d.now.nakshatra, hi)} {d.now.nakshatra.pada}{d.now.retrograde && !NODES.includes(planet) ? (hi ? ", वक्री" : ", retrograde") : ""}{hi ? "।" : "."}</p>
    </>
  );
  return { csv, view };
}
