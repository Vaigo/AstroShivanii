"use client";
/** Eclipses: what one city sees and when, the sutak, what each touches in the birth chart, and the result for all twelve signs. */
import { useRef, useState } from "react";
import { birthOf, degMin, fmtDate, fmtTime, GRAHAS, SIGNS, type ChartData, type EclipseData, type EclipseRow, type Graha, type Two } from "./data";
import { eclipseLines } from "./glance";
import { hour } from "./Panchang";
import { houseFrom, matter } from "./read";
import { City, nowIn, useHere } from "./Strips";
import { Term, Word } from "./Term";
import { ChartCard, Csv, Dot, Glance, gname, PageHead, say, sname, StyleSwitch, Switch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";
import { eclipseName, MOOD, starName } from "./words";

const CONTACT: Array<[keyof NonNullable<EclipseRow["contacts"]>, Two]> = [
  ["shade_in", { hi: "उपच्छाया में प्रवेश", en: "Enters the penumbra" }], ["first", { hi: "स्पर्श (ग्रहण शुरू)", en: "Begins (sparsha)" }], ["inner_first", { hi: "पूरा ढकना शुरू", en: "Full phase begins" }],
  ["inner_last", { hi: "पूरा ढकना समाप्त", en: "Full phase ends" }], ["last", { hi: "मोक्ष (ग्रहण समाप्त)", en: "Ends (moksha)" }], ["shade_out", { hi: "उपच्छाया से बाहर", en: "Leaves the penumbra" }],
];
const pc = (x: number) => `${Math.round(x * 100)}%`;

export default function Eclipse({ client, chart, hi, style, setStyle }: ToolProps & { chart: ChartData }) {
  const [place, setPlace] = useHere();
  const [now] = useState(() => nowIn(place.tzName));
  const [year, setYear] = useState(+now.slice(0, 4));
  const [years, setYears] = useState<"1" | "3" | "10">("3");
  const [only, setOnly] = useState<"all" | "seen">("all");
  const [chosen, setChosen] = useState("");
  const down = useRef<HTMLDivElement>(null);
  const { data: d, error, busy } = useTool<EclipseData>("eclipses", { birth: birthOf(client), where: { lat: place.lat, lon: place.lon, timezone: place.tzName }, year, years: Math.min(+years, 2400 - year) });
  const city = place.label.split(",")[0], list = d?.eclipses.filter((e) => only === "all" || e.visible) ?? [];
  const e = list.find((x) => x.at === chosen) ?? list.find((x) => x.at >= now && x.visible) ?? list.find((x) => x.at >= now) ?? list[0];
  const step = (n: number) => { setYear((y) => Math.min(2399, Math.max(1800, y + n))); setChosen(""); };
  const open = (at: string) => { setChosen(at); requestAnimationFrame(() => down.current?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const nearText = (x: EclipseRow) => x.near.map((n) => (hi ? `जन्म ${n.on === "Lagna" ? "लग्न" : gname(n.on, hi)} ${n.house === 1 ? "पर" : "के सामने"} (${n.orb}°)` : `${n.house === 1 ? "on" : "opposite"} the birth ${n.on === "Lagna" ? "lagna" : n.on} (${n.orb}°)`)).join(", ");
  const seenText = (x: EclipseRow) => (x.seen ? `${hour(x.seen.from, x.at.slice(0, 10), hi)} – ${hour(x.seen.to, x.at.slice(0, 10), hi)}` : x.type === "penumbral" ? (hi ? "आँख से नहीं दिखता" : "Not seen by the eye") : hi ? `${city} में नहीं दिखेगा` : `Not seen in ${city}`);
  return (
    <section className={busy && d ? "wb-busy" : ""}>
      <PageHead term="grahan" title={hi ? "ग्रहण" : "Eclipses"} sub={hi ? "आपके शहर में दिखेगा या नहीं, कितने बजे, सूतक कब से, और इस कुंडली पर कहाँ पड़ता है।" : "Whether your city sees it, at what time, the sutak, and where it falls in this chart."}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        {d && <Csv hi={hi} name={`${client.name} ${hi ? "ग्रहण" : "eclipses"} ${city} ${year}`} rows={() => [hi ? ["समय", "ग्रहण", "राशि", "नक्षत्र", `${city} में शुरू`, "समाप्त", "सूतक से", "लग्न से भाव", "चंद्र से भाव", "फल", "जन्म के बिंदु", ...SIGNS.map((s) => s.hi)] : ["Greatest", "Eclipse", "Sign", "Nakshatra", `Begins in ${city}`, "Ends", "Sutak from", "House from lagna", "House from Moon", "Result", "Birth points", ...SIGNS.map((s) => s.en)],
          ...d.eclipses.map((x) => [x.at.replace("T", " "), eclipseName(x.of, x.type, hi), `${sname(x.point.sign_index, hi)} ${x.point.dms}`, starName(x.point.nakshatra, hi), x.seen?.from.replace("T", " ") ?? "", x.seen?.to.replace("T", " ") ?? "", x.sutak?.from.replace("T", " ") ?? "", x.from_lagna, x.from_moon, say(MOOD[x.result], hi), nearText(x), ...x.results.map((r) => say(MOOD[r], hi))])]} />}
      </PageHead>
      <div className="wb-clock left">
        <span className="wb-step big"><button type="button" aria-label={hi ? "पिछला साल" : "Last year"} disabled={year <= 1800} onClick={() => step(-1)}>‹</button><b>{year}{+years > 1 && `–${Math.min(2399, year + +years - 1)}`}</b><button type="button" aria-label={hi ? "अगला साल" : "Next year"} disabled={year >= 2399} onClick={() => step(1)}>›</button></span>
        <Switch value={years} set={setYears} label={hi ? "कितने साल" : "How many years"} options={[["1", hi ? "1 साल" : "1 year"], ["3", hi ? "3 साल" : "3 years"], ["10", hi ? "10 साल" : "10 years"]]} />
        <City place={place} set={(p) => { setPlace(p); setChosen(""); }} hi={hi} />
        <label className="wb-tick"><input type="checkbox" checked={only === "seen"} onChange={(x) => setOnly(x.target.checked ? "seen" : "all")} />{hi ? "सिर्फ़ यहाँ दिखने वाले" : "Only those seen here"}</label>
      </div>
      {error || !d ? <Wait error={error} hi={hi} /> : <>
        <Glance hi={hi} lines={eclipseLines(d, chart, city, now, hi)} />
        {!e ? <p className="wb-shutline">{hi ? `इन सालों में ${city} से कोई ग्रहण नहीं दिखेगा।` : `No eclipse is seen from ${city} in these years.`}</p> : <>
          <div className="wb-dates">{list.map((x) => (
            <button key={x.at} type="button" className={x.at < now ? "past" : ""} aria-pressed={x === e} onClick={() => open(x.at)}><b>{fmtDate(x.at, hi)}</b><Tag k={x.result}>{say(MOOD[x.result], hi)}</Tag>
              <span><Dot g={x.of} /> {eclipseName(x.of, x.type, hi)}</span><span className={`when${x.seen ? "" : " none"}`}>{seenText(x)}</span>
              {x.near.length > 0 && <i>{nearText(x)}</i>}</button>))}</div>
          <div ref={down} className="wb-gap wb-eclipse"><One {...{ e, client, chart, hi, style, city, moon: d.moon_sign }} near={nearText(e)} /></div>
        </>}
      </>}
    </section>
  );
}

function One({ e, client, chart, hi, style, city, moon, near }: { e: EclipseRow; client: ToolProps["client"]; chart: ChartData; hi: boolean; style: ToolProps["style"]; city: string; moon: number; near: string }) {
  const day = e.at.slice(0, 10), t = (iso: string) => hour(iso, day, hi), s = e.seen, L = chart.lagna.sign_index;
  const natal = Object.fromEntries(GRAHAS.map((g) => [g, chart.planets[g].sign_index])) as Record<Graha, number>;
  const place = `${sname(e.point.sign_index, hi)} ${degMin(e.point.degrees)}, ${starName(e.point.nakshatra, hi)} ${e.point.nakshatra.pada}`;
  const row = (key: string, name: React.ReactNode, value: React.ReactNode) => ({ key, cells: [name, value] });
  const how = !s ? "" : e.of === "Sun" ? (hi ? `सूर्य की चौड़ाई का ${pc(Math.min(1, s.magnitude))}, सतह का ${pc(s.covered)} ढकेगा` : `${pc(Math.min(1, s.magnitude))} of the Sun's width and ${pc(s.covered)} of its face covered`) : hi ? `चंद्र का ${pc(Math.min(1, s.magnitude))} छाया में` : `${pc(Math.min(1, s.magnitude))} of the Moon in the shadow`;
  const sky = e.of === "Sun" ? (hi ? ["सूर्य", "उगते समय ग्रहण लगा होगा", "ग्रहण में ही अस्त होगा"] : ["The Sun", "rises already eclipsed", "sets while eclipsed"]) : hi ? ["चंद्र", "उगते समय ग्रहण लगा होगा", "ग्रहण में ही अस्त होगा"] : ["The Moon", "rises already eclipsed", "sets while eclipsed"];
  return (
    <>
      <section className={`wb-verdict ${e.result}`}><small>{eclipseName(e.of, e.type, hi)}, {fmtTime(e.at, hi)}</small>
        <b>{hi ? `${client.name} के लिए: ${say(MOOD[e.result], hi)}` : `For ${client.name}: ${say(MOOD[e.result], hi).toLowerCase()}`}</b>
        <span>{hi ? `ग्रहण ${place} में। जन्म के चंद्र से भाव ${e.from_moon}, लग्न से भाव ${e.from_lagna} (${matter(e.from_lagna, hi)})।` : `It falls at ${place}: house ${e.from_moon} from the birth Moon, house ${e.from_lagna} from the lagna (${matter(e.from_lagna, hi)}).`}{near && (hi ? ` ${near}।` : ` It is ${near}.`)}{e.age !== null && (hi ? ` उस दिन आयु ${e.age}, दशा ${e.dasha.map((g) => gname(g, hi)).join(" / ")}।` : ` Age ${e.age} then, dasha ${e.dasha.join(" / ")}.`)}</span></section>
      <div className="wb-split">
        <ChartCard title={hi ? "जन्म कुंडली, घेरे में ग्रहण के समय के ग्रह" : "Birth chart, the eclipse's sky around it"} client={client} hi={hi} lagna={L} signs={natal} style={style} pick={{ house: houseFrom(L, e.point.sign_index) }} ring={{ signs: e.chart.signs, pick: e.of }} label={hi ? "जन्म कुंडली और ग्रहण के ग्रह" : "Birth chart and the eclipse's grahas"} />
        <section className="wb-card"><header><h2>{hi ? `${city} में` : `In ${city}`}</h2></header>
          {s ? <Table className="wrap" head={hi ? ["क्या", "कब"] : ["What", "When"]} rows={[
            ...(e.sutak ? [row("sutak", <Term key="t" id="sutak">{hi ? "सूतक शुरू" : "Sutak begins"}</Term>, <b key="v">{t(e.sutak.from)}</b>), row("weak", hi ? "बच्चे, बुज़ुर्ग और बीमार के लिए सूतक" : "Sutak for children, the old and the sick", t(e.sutak.for_weak))] : []),
            row("from", hi ? "ग्रहण दिखना शुरू" : "Seen from", <b key="v">{t(s.from)}</b>), row("best", hi ? "सबसे ज़्यादा" : "Greatest here", <>{t(s.best)} <span>{how}</span></>), row("to", hi ? "ग्रहण और सूतक समाप्त" : "Eclipse and sutak end", <b key="v">{t(s.to)}</b>),
          ]} /> : <p className="wb-pad">{e.type === "penumbral" ? (hi ? "यह उपच्छाया ग्रहण है: चंद्र बस थोड़ा धुँधला होता है। इसका सूतक नहीं माना जाता।" : "A penumbral eclipse: the Moon only grows a little dim. No sutak is kept for it.") : hi ? `यह ग्रहण ${city} से नहीं दिखेगा, इसलिए यहाँ इसका सूतक नहीं माना जाता।` : `This eclipse is not seen from ${city}, so no sutak is kept there.`}</p>}
          {s && (s.rising || s.setting) && <p className="wb-hint in">{[s.rising && `${sky[0]} ${sky[1]}`, s.setting && `${sky[0]} ${sky[2]}`].filter(Boolean).join(hi ? "। " : ". ")}{hi ? "।" : "."}</p>}
          {s && !e.sutak && <p className="wb-hint in">{hi ? "यहाँ उस दिन सूर्योदय या सूर्यास्त नहीं होता, इसलिए सूतक के पहर नहीं गिने जा सकते।" : "The Sun does not rise or set here that day, so the prahars of the sutak cannot be counted."}</p>}
          <h2 className="wb-inh">{hi ? "आकाश में" : "In the sky"}</h2><Table className="wrap" head={hi ? ["क्या", "कितना"] : ["What", "Where"]} rows={[row("mid", hi ? "ग्रहण का मध्य" : "Greatest eclipse", fmtTime(e.at, hi)), row("where", hi ? "राशि और अंश" : "Sign and degree", place), row("size", hi ? "ग्रास (सबसे ज़्यादा)" : "Magnitude at its greatest", e.magnitude.toFixed(3)), row("lagna", hi ? "उस शहर का लग्न" : "Lagna in that city", sname(e.chart.lagna, hi))]} />
          {e.of === "Moon" && e.contacts && Object.keys(e.contacts).length > 0 && <><h2 className="wb-inh">{hi ? "ग्रहण के चरण" : "The phases"}</h2><Table className="wrap" head={hi ? ["चरण", "कब"] : ["Phase", "When"]} rows={CONTACT.filter(([k]) => e.contacts![k]).map(([k, n]) => row(k, say(n, hi), t(e.contacts![k]!)))} /></>}
        </section>
      </div>
      <section className="wb-card wb-gap"><header><h2><Word>{hi ? "बारह राशियों पर फल" : "Result for the twelve signs"}</Word></h2></header>
        <div className="wb-twelve">{SIGNS.map((x, i) => <div key={x.en} className={i === moon ? "on" : ""}><b>{say(x, hi)}</b><Tag k={e.results[i]}>{say(MOOD[e.results[i]], hi)}</Tag><small>{hi ? "भाव" : "house"} {houseFrom(i, e.point.sign_index)}</small></div>)}</div>
        <p className="wb-hint in">{hi ? "जन्म राशि से ग्रहण की राशि 3, 6, 10 या 11 हो तो शुभ; 2, 5, 7, 9 मध्यम; 1, 4, 8, 12 में सावधानी। दान, जप और संयम की सलाह परंपरा से है।" : "Good when the eclipse falls in the 3rd, 6th, 10th or 11th from the birth sign; 2, 5, 7, 9 middling; 1, 4, 8, 12 with care. Tradition advises giving, japa and restraint."}</p></section>
    </>
  );
}
