"use client";
import { useState } from "react";
import { birthOf, fmtDate, fmtTime, GRAHAS, nowAt, SIGNS, type Graha, type KpData, type KpNumberData, type KpPoint, type KpRuling, type KpSub, type KpTables, type KpTopic, type Period } from "./data";
import { City, nowIn, useHere } from "./Strips";
import type { Place } from "@/components/PlaceSearch";
import { ChartCard, Csv, Dot, Failed, G, gname, PageHead, say, sname, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import Wheel from "./Wheel";
import { LEVEL6, RULER, TOPIC } from "./words";

type Mode = "birth" | "ruling" | "number";
export const dms = (d: number) => { const s = Math.round(d * 3600), two = (n: number) => String(n).padStart(2, "0"); return `${Math.floor(s / 3600)}°${two(Math.floor(s / 60) % 60)}′${two(s % 60)}″`; };
const verdict = (t: KpTopic): { k: "good" | "mid" | "bad"; hi: string; en: string } =>
  !t.for.length ? { k: "bad", hi: "वादा नहीं", en: "Not promised" } : t.against.length ? { k: "mid", hi: "मिला-जुला", en: "Mixed" } : { k: "good", hi: "वादा है", en: "Promised" };
/** The four strongest significators of a topic carry its timing. */
const main4 = (t: KpTopic) => t.givers.slice(0, 4);
const LEVELS = [{ hi: "भाव में बैठे ग्रह के नक्षत्र में", en: "In the star of an occupant" }, { hi: "भाव में बैठे", en: "Occupants" }, { hi: "भावेश के नक्षत्र में", en: "In the star of the owner" }, { hi: "भाव का स्वामी", en: "Owner" }];

export default function Kp(props: ToolProps) {
  const { client, hi } = props;
  const [mode, setMode] = useState<Mode>("birth");
  const [place, setPlace] = useHere();
  const [at, setAt] = useState(() => nowIn(place.tzName));
  const move = (p: Place) => { setPlace(p); setAt(nowIn(p.tzName)); };
  const tabs = <Switch value={mode} set={setMode} label={hi ? "केपी के हिस्से" : "Parts of KP"} options={[["birth", hi ? "जन्म कुंडली" : "Birth chart"], ["ruling", hi ? "शासक ग्रह" : "Ruling planets"], ["number", hi ? "प्रश्न अंक" : "Horary number"]]} />;
  const clock = (
    <div className="wb-clock">
      <City place={place} set={move} hi={hi} />
      <input type="datetime-local" value={at} min="1800-01-02T00:00" max="2396-12-31T23:59" onChange={(e) => e.target.value.length === 16 && setAt(e.target.value)} aria-label={hi ? "प्रश्न का समय" : "The moment of the question"} />
      <button type="button" className="wb-link" onClick={() => setAt(nowIn(place.tzName))}>{hi ? "अभी" : "Now"}</button>
    </div>
  );
  const moment = { dob: at.slice(0, 10), tob: at.slice(11), lat: place.lat, lon: place.lon, timezone: place.tzName };
  if (mode === "ruling") return <Ruling {...{ client, hi, tabs, clock, moment }} />;
  if (mode === "number") return <Numbered {...{ client, hi, tabs, clock, moment }} />;
  return <Birth {...{ client, hi, tabs }} />;
}
type Moment = { dob: string; tob: string; lat: number; lon: number; timezone: string };
type Part = Pick<ToolProps, "client" | "hi"> & { tabs: React.ReactNode };

function Birth({ client, hi, tabs }: Part) {
  const { data, error } = useTool<KpData>("kp", birthOf(client));
  const at = nowAt(client.tz);
  if (!data) return <section><PageHead title={hi ? "केपी" : "KP"}>{tabs}</PageHead><Wait error={error} hi={hi} /></section>;
  const sub = data.lagna_sub, sec = (iso: string) => Date.parse(`${iso}Z`), birth = sec(`${client.dob}T${client.tob}:00`);
  const near = Math.min(birth - sec(sub.from), sec(sub.to) - birth) / 60000, late = sec(sub.to) - birth < birth - sec(sub.from);
  return (
    <section>
      <PageHead title={hi ? "केपी" : "KP"} sub={hi ? `कृष्णमूर्ति अयनांश ${dms(data.ayanamsa)}, प्लेसिडस भाव। कोई विषय या ग्रह दबाएँ, चक्र में दिखेगा।` : `Krishnamurti ayanamsa ${dms(data.ayanamsa)}, Placidus houses. Press a topic or a graha to see it on the wheel.`}>
        {tabs}<Csv hi={hi} name={`${client.name} ${hi ? "केपी" : "KP"}`} rows={() => sheet(data, hi)} />
      </PageHead>
      <SubWindow sub={sub} hi={hi} near={near} warn={near < 2 ? (hi ? `जन्म समय इस सीमा से सिर्फ़ ${Math.max(1, Math.ceil(near))} मिनट दूर है। समय ज़रा भी ${late ? "आगे" : "पीछे"} हो तो लग्न का उप स्वामी ${gname(late ? sub.after : sub.before, hi)} होगा। फल कहने से पहले समय जाँचें।` : `The birth time is only ${Math.max(1, Math.ceil(near))} min from this edge. A little ${late ? "later" : "earlier"} and the lagna's sub lord is ${late ? sub.after : sub.before}. Check the time before reading results.`) : ""} />
      <Body {...{ client, hi, t: data, dasha: data.dasha, at }} />
      <div className="wb-split wb-gap">
        <section className="wb-card"><header><h2>{hi ? "जन्म के शासक ग्रह" : "Ruling planets of the birth"}</h2></header><RulingTable r={data.ruling} hi={hi} /></section>
        <section className="wb-card"><header><h2>{hi ? "केपी दशा" : "KP dasha"}</h2></header>
          <Table head={hi ? ["महादशा", "कब से", "कब तक"] : ["Mahadasha", "From", "To"]} on={data.dasha.find((p) => p.start_time <= at && at < p.end_time)?.start_time} rows={data.dasha.map((p) => ({ key: p.start_time, cells: [<G key="g" g={p.lord} hi={hi} />, fmtDate(p.start_time, hi), fmtDate(p.end_time, hi)] }))} />
          <p className="wb-hint in">{hi ? "कृष्णमूर्ति अयनांश के चंद्र से। दूसरे अयनांश वाली दशा से तारीख़ें अलग रहती हैं।" : "From the Moon in the Krishnamurti ayanamsa, so the dates differ from the dasha of another ayanamsa."}</p></section>
      </div>
    </section>
  );
}

function SubWindow({ sub, hi, near, warn }: { sub: KpSub; hi: boolean; near?: number; warn: string }) {
  return (
    <div className={`wb-told wb-subwin${warn ? " warn" : ""}`}>
      <b><Dot g={sub.sub} />{hi ? "लग्न का उप स्वामी " : "Lagna sub lord "}{gname(sub.sub, hi)}</b>
      <span><small>{hi ? "अंक" : "Number"}</small>{sub.number}</span>
      <span><small>{hi ? "कब से कब तक" : "From, to"}</small>{sub.from.slice(11)} – {sub.to.slice(11)}</span>
      <span><small>{hi ? "पहले, बाद में" : "Before, after"}</small>{gname(sub.before, hi)}, {gname(sub.after, hi)}</span>
      {warn ? <p role="note">{warn}</p> : near !== undefined && <p>{hi ? "जन्म समय इस सीमा के भीतर ठीक बैठा है।" : "The birth time sits well inside this window."}</p>}
    </div>
  );
}

/** Wheel, questions, cusps, grahas and houses: the same for a birth and for a number. */
function Body({ client, hi, t, dasha, at, title }: { client: ToolProps["client"]; hi: boolean; t: KpTables; dasha?: Period[]; at: string; title?: string }) {
  const [topic, setTopic] = useState("marriage");
  const [pick, setPick] = useState<Graha | null>(null);
  const [deep, setDeep] = useState(false);
  const q = t.topics.find((x) => x.id === topic)!, v = verdict(q), four = main4(q);
  const reach = pick && [...new Set(t.planets[pick].signifies.flat())].sort((a, b) => a - b);
  const shown = (dasha ?? []).filter((m) => m.end_time > at).flatMap((m) => (m.antardashas ?? []).filter((a) => a.end_time > at && four.includes(a.lord)).map((a) => ({ m, a, both: q.givers.includes(m.lord) }))).slice(0, 6);
  const both = t.ruling.rows.map((r) => r.planet).filter((g, i, all) => all.indexOf(g) === i && q.givers.includes(g));
  const lords = (p: KpPoint) => p.lords.slice(0, deep ? 7 : 4).map((g, i) => <span key={i} className={i === 2 ? "wb-g" : "ink"}>{i === 2 && <Dot g={g} />}{gname(g, hi)}</span>);
  const levels = LEVEL6.slice(0, deep ? 7 : 4).map((l) => say(l, hi));
  return (
    <>
      <div className="wb-split wb-kp">
        <ChartCard title={title ?? (hi ? "भाव चक्र" : "The wheel")} client={client} hi={hi} lagna={t.cusps[0].sign_index} signs={{} as Record<Graha, number>} style="north" label=""
          draw={<Wheel cusps={t.cusps.map((c) => c.longitude)} planets={t.planets} hi={hi} lit={reach ?? q.give} pick={pick} onPick={setPick} label={hi ? "केपी भाव चक्र" : "KP wheel"} />}>
          <p className="wb-hint in" aria-live="polite">{reach ? (hi ? `${gname(pick, hi)} इन भावों का कार्येश है: ${reach.join(", ")}` : `${pick} signifies houses ${reach.join(", ")}`) : hi ? `रंगे हुए भाव ${say(TOPIC[topic], hi)} देते हैं: ${q.give.join(", ")}` : `The coloured houses give ${TOPIC[topic].en.toLowerCase()}: ${q.give.join(", ")}`}</p>
        </ChartCard>
        <section className="wb-card wb-topics">
          <header><h2>{hi ? "किस बात का वादा है" : "What the chart promises"}</h2><p className="wb-key legend">{(["good", "mid", "bad"] as const).map((k) => <span key={k}><i className={`mark ${k}`} aria-hidden="true" />{k === "good" ? (hi ? "वादा है" : "Promised") : k === "mid" ? (hi ? "मिला-जुला" : "Mixed") : hi ? "वादा नहीं" : "Not promised"}</span>)}</p></header>
          <div className="wb-chips">{t.topics.map((x) => { const w = verdict(x); return <button key={x.id} type="button" aria-pressed={x.id === topic} onClick={() => { setTopic(x.id); setPick(null); }}><i className={`mark ${w.k}`} aria-hidden="true" />{say(TOPIC[x.id], hi)}<span className="wb-sr">, {say(w, hi)}</span></button>; })}</div>
          <div className="told">
            <h3>{say(TOPIC[topic], hi)} <Tag k={v.k}>{say(v, hi)}</Tag></h3>
            <p>{hi ? <>{q.cusp}वें भाव का उप स्वामी <b>{gname(q.decider, hi)}</b> है। {q.for.length ? `यह देने वाले भाव ${q.for.join(", ")} से जुड़ा है` : `यह देने वाले भावों (${q.give.join(", ")}) से नहीं जुड़ा`}{q.against.length ? (q.for.length ? `, पर रोकने वाले भाव ${q.against.join(", ")} से भी।` : `, रोकने वाले भाव ${q.against.join(", ")} से जुड़ा है।`) : "।"}</>
              : <>The sub lord of cusp {q.cusp} is <b>{q.decider}</b>. {q.for.length ? `It signifies the giving houses ${q.for.join(", ")}` : `It does not signify the giving houses (${q.give.join(", ")})`}{q.against.length ? `${q.for.length ? ", but also" : ", and signifies"} the denying houses ${q.against.join(", ")}.` : "."}</>}</p>
            <p><small>{hi ? "मुख्य कार्येश" : "Strongest significators"}</small>{four.map((g) => <G key={g} g={g} hi={hi} />)}</p>
            {dasha ? (shown.length ? <><p><small>{hi ? "आगे इनकी अंतर्दशाएँ" : "Their coming antardashas"}</small></p><Table head={hi ? ["महादशा, अंतर्दशा", "कब से", "कब तक", ""] : ["Mahadasha, antardasha", "From", "To", ""]} on={shown.find((x) => x.a.start_time <= at)?.a.start_time} rows={shown.map((x) => ({ key: x.a.start_time, cells: [<span key="g" className="ink">{gname(x.m.lord, hi)}, {gname(x.a.lord, hi)}</span>, fmtDate(x.a.start_time, hi), fmtDate(x.a.end_time, hi), x.both && <Tag key="b" k="good">{hi ? "महादशा भी कार्येश" : "Mahadasha too"}</Tag>] }))} /></>
                : <p>{hi ? "इनकी सारी अंतर्दशाएँ बीत चुकी हैं।" : "All their antardashas are over."}</p>)
              : <p><small>{hi ? "कार्येश और शासक ग्रह दोनों में" : "Both significator and ruling planet"}</small>{both.length ? both.map((g) => <G key={g} g={g} hi={hi} />) : hi ? "कोई नहीं" : "none"}</p>}
          </div>
        </section>
      </div>
      <div className="wb-pagehead wb-gap"><h2 className="wb-sub">{hi ? "भाव और ग्रह" : "Cusps and grahas"}</h2><Switch value={deep ? "all" : "sub"} set={(x) => setDeep(x === "all")} label={hi ? "कितने स्वामी" : "How many lords"} options={[["sub", hi ? "उप-उप तक" : "To sub-sub"], ["all", hi ? "देह तक, सातों" : "All seven"]]} /></div>
      <div className={deep ? "wb-stack" : "wb-split even"}>
        <section className="wb-card"><Table head={[hi ? "भाव" : "Cusp", hi ? "राशि और अंश" : "Sign and degree", ...levels]} rows={t.cusps.map((c, i) => ({ key: String(i), cells: [<b key="n">{i + 1}</b>, <>{sname(c.sign_index, hi)} <span>{dms(c.degrees)}</span></>, ...lords(c)] }))} on={String(q.cusp - 1)} /></section>
        <section className="wb-card"><Table head={[hi ? "ग्रह" : "Graha", hi ? "भाव" : "House", hi ? "राशि और अंश" : "Sign and degree", ...levels]} on={pick} press={(g) => setPick(pick === g ? null : (g as Graha))} rows={GRAHAS.map((g) => { const p = t.planets[g]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, p.house, <>{sname(p.sign_index, hi)} <span>{dms(p.degrees)}</span>{p.retrograde && g !== "Rahu" && g !== "Ketu" && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>, ...lords(p)] }; })} /></section>
      </div>
      <h2 className="wb-sub">{hi ? "कार्येश, चार स्तर में" : "Significators at four levels"}</h2>
      <div className="wb-split even">
        <section className="wb-card"><Table className="wrap" head={[hi ? "भाव" : "House", ...LEVELS.map((l) => say(l, hi))]} rows={t.houses.map((h, i) => ({ key: String(i), cells: [<b key="n">{i + 1}</b>, ...h.map((l) => l.map((g) => gname(g, hi)).join(", ") || "–")] }))} /></section>
        <section className="wb-card"><Table className="wrap" head={[hi ? "ग्रह" : "Graha", ...(hi ? ["नक्षत्र स्वामी जहाँ बैठा", "ख़ुद जहाँ बैठा", "नक्षत्र स्वामी के भाव", "ख़ुद के भाव"] : ["Where its star lord sits", "Where it sits", "Houses of its star lord", "Its own houses"])]} rows={GRAHAS.map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, ...t.planets[g].signifies.map((l) => l.join(", ") || "–")] }))} />
          <p className="wb-hint in">{hi ? `पहला स्तर सबसे बली। राहु इनका भी फल देता है: ${t.planets.Rahu.agents.map((g) => gname(g, hi)).join(", ")}। केतु: ${t.planets.Ketu.agents.map((g) => gname(g, hi)).join(", ")}।` : `The first level is the strongest. Rahu also acts for ${t.planets.Rahu.agents.join(", ")}; Ketu for ${t.planets.Ketu.agents.join(", ")}.`}</p></section>
      </div>
    </>
  );
}

export function RulingTable({ r, hi }: { r: KpRuling; hi: boolean }) {
  const times = (g: Graha) => r.rows.filter((x) => x.planet === g).length;
  return (
    <>
      <Table head={hi ? ["कौन", "ग्रह", ""] : ["Role", "Graha", ""]} rows={r.rows.map((x) => ({ key: x.id, cells: [say(RULER[x.id], hi), <G key="g" g={x.planet} hi={hi} />, <>{times(x.planet) > 1 && <Tag k="good">{hi ? `${times(x.planet)} बार` : `${times(x.planet)} times`}</Tag>}{r.retrograde.includes(x.planet) && <Tag k="mid">{hi ? "वक्री" : "Retrograde"}</Tag>}</>] }))} />
      <p className="wb-hint in">{hi ? "जो ग्रह कई बार आए वह ज़्यादा बली। वक्री ग्रह का फल उसके मार्गी होने पर आता है।" : "A graha that comes more than once is stronger. A retrograde one gives after it turns direct."} {(["Rahu", "Ketu"] as const).filter((n) => r.agents[n].some((g) => r.rows.some((x) => x.planet === g)) && !r.rows.some((x) => x.planet === n)).map((n) => (hi ? `${gname(n, hi)} भी जोड़ें, वह ${r.agents[n].filter((g) => r.rows.some((x) => x.planet === g)).map((g) => gname(g, hi)).join(", ")} का फल देता है। ` : `Add ${n} too: it acts for ${r.agents[n].filter((g) => r.rows.some((x) => x.planet === g)).join(", ")}. `))}</p>
    </>
  );
}

function Ruling({ client, hi, tabs, clock, moment }: Part & { clock: React.ReactNode; moment: Moment }) {
  const { data, error, busy } = useTool<KpRuling & { lagna_sub: KpSub }>("kp/now", moment);
  const birth = useTool<KpData>("kp", birthOf(client));
  const [topic, setTopic] = useState("marriage");
  const q = birth.data?.topics.find((x) => x.id === topic), rulers = data ? data.rows.map((r) => r.planet).filter((g, i, all) => all.indexOf(g) === i) : [];
  const stand = (g: Graha) => [...new Set(birth.data!.planets[g].signifies.flat())].sort((a, b) => a - b).join(", ");
  return (
    <section className={busy && data ? "wb-busy" : ""}>
      <PageHead title={hi ? "शासक ग्रह" : "Ruling planets"} sub={hi ? "जिस घड़ी सवाल पूछा गया, उस घड़ी के स्वामी। इनसे घटना का समय और जन्म समय दोनों जाँचे जाते हैं।" : "The lords of the moment a question is asked. They time an event and test a birth time."}>{tabs}</PageHead>
      {clock}
      {error && data && <Failed error={error} hi={hi} />}
      {!data ? <Wait error={error} hi={hi} /> : <>
        <SubWindow sub={data.lagna_sub} hi={hi} warn="" />
        <div className="wb-split">
          <section className="wb-card"><header><h2>{hi ? "इस समय के शासक ग्रह" : "Ruling planets of this moment"}</h2></header><RulingTable r={data} hi={hi} /></section>
          <section className="wb-card"><header><h2>{hi ? `${client.name} की कुंडली से मिलान` : `Against the chart of ${client.name}`}</h2></header>
            {birth.data && q ? <>
              <div className="wb-chips in">{birth.data.topics.map((x) => <button key={x.id} type="button" aria-pressed={x.id === topic} onClick={() => setTopic(x.id)}>{say(TOPIC[x.id], hi)}</button>)}</div>
              <Table head={hi ? ["शासक ग्रह", "जन्म कुंडली में किन भावों का", say(TOPIC[topic], hi)] : ["Ruling planet", "Houses it signifies at birth", TOPIC[topic].en]} rows={rulers.map((g) => ({ key: g, cells: [<G key="g" g={g} hi={hi} />, stand(g), main4(q).includes(g) ? <Tag k="good">{hi ? "मुख्य कार्येश" : "Main significator"}</Tag> : q.givers.includes(g) ? <Tag>{hi ? "कार्येश" : "Significator"}</Tag> : "–"] }))} />
              <p className="wb-hint in">{hi ? "जो ग्रह दोनों जगह हो, उसकी दशा, अंतर्दशा या प्रत्यंतर में बात बनने की संभावना सबसे ज़्यादा मानी जाती है।" : "A graha found in both lists is the first choice for the dasha, antardasha or pratyantar of the event."}</p>
            </> : <Wait error={birth.error} hi={hi} />}</section>
        </div></>}
    </section>
  );
}

function Numbered({ client, hi, tabs, clock, moment }: Part & { clock: React.ReactNode; moment: Moment }) {
  const [text, setText] = useState("");
  const n = /^\d{1,3}$/.test(text) && +text >= 1 && +text <= 249 ? +text : null;
  const { data, error, busy } = useTool<KpNumberData>("kp/number", n && { ...moment, number: n });
  const r = n ? data?.number : undefined;
  return (
    <section className={busy && n && data ? "wb-busy" : ""}>
      <PageHead title={hi ? "प्रश्न अंक, 1 से 249" : "Horary number, 1 to 249"} sub={hi ? "पूछने वाला एक सवाल मन में रखकर 1 से 249 के बीच कोई अंक बताए। लग्न उसी अंक का बनता है, ग्रह इसी घड़ी के।" : "The person holds one question in mind and says a number from 1 to 249. The number gives the lagna, this moment gives the grahas."}>{tabs}
        {r && data && <Csv hi={hi} name={`${hi ? "केपी प्रश्न" : "KP horary"} ${r.number}`} rows={() => sheet(data, hi)} />}</PageHead>
      <div className="wb-numrow"><label>{hi ? "अंक" : "Number"}<input inputMode="numeric" value={text} maxLength={3} placeholder="1–249" onChange={(e) => setText(e.target.value.replace(/\D/g, ""))} aria-invalid={!!text && !n} /></label>{clock}</div>
      {text && !n && <p className="wb-err big" role="alert">{hi ? "अंक 1 से 249 के बीच लिखें।" : "Write a number from 1 to 249."}</p>}
      {!n ? !text && <p className="wb-told idle">{hi ? "अंक लिखते ही कुंडली बन जाएगी।" : "The chart appears as soon as you write the number."}</p> : !data || !r ? <Wait error={error} hi={hi} /> : <>
        {error && <Failed error={error} hi={hi} />}
        <div className="wb-told"><b>{hi ? "अंक" : "Number"} {r.number}</b><span><small>{hi ? "लग्न" : "Lagna"}</small>{sname(r.sign_index, hi)} {dms(r.start - r.sign_index * 30)}</span><span><small>{hi ? "नक्षत्र स्वामी" : "Star lord"}</small>{gname(r.star, hi)}</span><span><small>{hi ? "उप स्वामी" : "Sub lord"}</small>{gname(r.sub, hi)}</span><span><small>{hi ? "समय" : "Moment"}</small>{fmtTime(`${moment.dob}T${moment.tob}`, hi)}</span></div>
        <Body key={r.number} {...{ client, hi, t: data }} at={`${moment.dob}T${moment.tob}`} title={hi ? `प्रश्न चक्र, अंक ${r.number}` : `Horary wheel, number ${r.number}`} />
        <div className="wb-gap wb-card"><header><h2>{hi ? "इस घड़ी के शासक ग्रह" : "Ruling planets of the moment"}</h2></header><RulingTable r={data.ruling} hi={hi} /></div>
      </>}
    </section>
  );
}

function sheet(t: KpTables, hi: boolean) {
  const lv = LEVEL6.map((l) => say(l, hi)), at = (p: KpPoint) => [`${hi ? SIGNS[p.sign_index].hi : SIGNS[p.sign_index].en} ${dms(p.degrees)}`, ...p.lords.map((g) => gname(g, hi))];
  return [
    [hi ? "भाव" : "Cusp", hi ? "राशि और अंश" : "Sign and degree", ...lv], ...t.cusps.map((c, i) => [i + 1, ...at(c)]), [],
    [hi ? "ग्रह" : "Graha", hi ? "राशि और अंश" : "Sign and degree", ...lv, hi ? "भाव" : "House"], ...GRAHAS.map((g) => [gname(g, hi), ...at(t.planets[g]), t.planets[g].house]), [],
    [hi ? "भाव" : "House", ...LEVELS.map((l) => say(l, hi))], ...t.houses.map((h, i) => [i + 1, ...h.map((l) => l.map((g) => gname(g, hi)).join(", "))]), [],
    [hi ? "विषय" : "Topic", hi ? "उप स्वामी" : "Sub lord", hi ? "देने वाले भाव" : "Giving", hi ? "रोकने वाले भाव" : "Denying", hi ? "नतीजा" : "Verdict", hi ? "कार्येश" : "Significators"], ...t.topics.map((q) => [say(TOPIC[q.id], hi), gname(q.decider, hi), q.for.join(", "), q.against.join(", "), say(verdict(q), hi), q.givers.map((g) => gname(g, hi)).join(", ")]), [],
    [hi ? "शासक ग्रह" : "Ruling planet", ""], ...t.ruling.rows.map((r) => [say(RULER[r.id], hi), gname(r.planet, hi)]),
  ];
}
