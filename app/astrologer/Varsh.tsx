"use client";
import { useState } from "react";
import { birthOf, fmtDate, fmtMonth, fmtTime, GRAHA, GRAHAS, type ChartData, type Graha, HERE_TZ, nowAt, type VarshData } from "./data";
import Chart from "./Chart";
import { SEVEN } from "./read";
import { Sahams } from "./Special";
import { SAHAM } from "./words";
import { Term, Word } from "./Term";
import { varshLines } from "./glance";
import Pravesh from "./Pravesh";
import { City, useHere } from "./Strips";
import { ChartCard, Csv, Dot, G, Glance, gname, Needle, PageHead, say, sname, StyleSwitch, Switch, Table, Tag, todayYear, useTool, Wait, type ToolProps } from "./ui";

const LABEL: Record<string, [string, string, "good" | "mid" | "bad" | ""]> = { very_strong: ["अति बली", "Very strong", "good"], strong: ["बली", "Strong", "good"], ordinary: ["मध्यम", "Ordinary", "mid"], weak: ["निर्बल", "Weak", "bad"] };

export default function Varsh({ client, chart, hi, style, setStyle }: ToolProps & { chart: ChartData }) {
  const birthYear = +client.dob.slice(0, 4), today = nowAt(HERE_TZ()), thisYear = +today.slice(0, 4);
  // the year running today: before this year's birthday it began last year
  const [year, setYear] = useState(() => Math.max(birthYear, today.slice(5, 10) < client.dob.slice(5) ? thisYear - 1 : thisYear));
  const [month, setMonth] = useState(0);
  const [view, setView] = useState<"sun" | "tithi">("sun"), [ring, setRing] = useState(false);
  const [city, setCity] = useState<"birth" | "here">("birth"), [here, setHere] = useHere();
  const place = city === "here" ? { lat: here.lat, lon: here.lon, timezone: here.tzName } : undefined;
  const { data: d, error, busy } = useTool<VarshData>("varsh", { birth: birthOf(client), year, ...(place ? { place } : {}) });
  const step = (n: number) => { setYear((y) => Math.min(2398, Math.max(birthYear, y + n))); setMonth(0); };
  const years = <span className="wb-step big"><button type="button" aria-label={hi ? "पिछला साल" : "Last year"} disabled={year <= birthYear} onClick={() => step(-1)}>‹</button><b>{year}–{String(year + 1).slice(2)} <small>{hi ? `आयु ${year - birthYear}` : `age ${year - birthYear}`}</small></b><button type="button" aria-label={hi ? "अगला साल" : "Next year"} disabled={year >= 2398} onClick={() => step(1)}>›</button></span>;
  const around = <button type="button" className="wb-get" aria-pressed={ring} onClick={() => setRing(!ring)}>{ring ? (hi ? "जन्म कुंडली हटाएँ" : "Hide birth chart") : hi ? "घेरे में जन्म कुंडली" : "Birth chart around it"}</button>;
  const bar = (
    <div className="wb-clock left">
      <Switch value={view} set={setView} label={hi ? "कौन सी कुंडली" : "Which chart"} options={[["sun", hi ? "वर्ष कुंडली" : "Year chart"], ["tithi", hi ? "तिथि प्रवेश" : "Tithi pravesha"]]} />
      <Switch value={city} set={setCity} label={hi ? "किस शहर से" : "Cast for"} options={[["birth", hi ? "जन्म का शहर" : "Birth city"], ["here", hi ? "अभी का शहर" : "Present city"]]} />
      {city === "here" && <City place={here} set={setHere} hi={hi} />}
    </div>
  );
  if (view === "tithi") return <section><PageHead term="tithipravesh" title={hi ? "वर्षफल" : "Varshphal"} sub={hi ? "जन्म की तिथि हर साल जिस घड़ी लौटती है, उस घड़ी की कुंडली।" : "The chart of the moment the birth tithi returns each year."}>{years}<StyleSwitch {...{ hi, style, setStyle }} /></PageHead>{bar}<Pravesh {...{ client, chart, hi, style, year, place, ring }} extra={around} /></section>;
  if (!d || error) return <section>{bar}<Wait error={error} hi={hi} /></section>;
  const L = d.lagna.sign_index, signs = Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].sign_index])) as Record<Graha, number>;
  const end = d.mudda[d.mudda.length - 1].end_date, t0 = Date.parse(d.mudda[0].start_date), span = Date.parse(end) - t0, nowX = ((Date.parse(today.slice(0, 10)) - t0) / span) * 100;
  const m = d.months[month], yl = d.year_lord;
  return (
    <section className={busy ? "wb-busy" : ""}>
      <PageHead term="varsh" title={hi ? "वर्षफल" : "Varshphal"} sub={hi ? `ताजिक वर्ष कुंडली, ${fmtTime(d.at, hi)} से (${d.day_chart ? "दिन" : "रात"} का वर्ष प्रवेश)` : `Tajika year chart from ${fmtTime(d.at, hi)} (a ${d.day_chart ? "day" : "night"} return)`}>
        {years}
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "वर्षफल" : "varshphal"} ${d.year}`} rows={() => [hi ? ["ग्रह", "राशि", "भाव", "पंचवर्गीय बल", "द्वादशवर्गीय बल", "हर्ष बल"] : ["Graha", "Sign", "House", "Pancha-vargeeya", "Dwadasha-vargeeya", "Harsha"], ...GRAHAS.map((g) => [gname(g, hi), `${sname(d.planets[g].sign_index, hi)} ${d.planets[g].dms}`, d.planets[g].house, d.bala[g]?.pancha.total, d.bala[g]?.dwadasha, d.bala[g]?.harsha.total]), [], hi ? ["मुद्दा दशा", "कब से", "कब तक"] : ["Mudda dasha", "From", "To"], ...d.mudda.map((p) => [gname(p.planet, hi), p.start_date, p.end_date]), [], hi ? ["सहम", "राशि", "भाव"] : ["Saham", "Sign", "House"], ...d.sahams.map((s) => [say(SAHAM[s.id], hi), `${sname(s.sign_index, hi)} ${s.dms}`, s.house])]} />
      </PageHead>
      {bar}
      <Glance hi={hi} lines={varshLines(d, today, hi)} />
      <div className="wb-trio">
        <div className="wb-card"><small><Term id="varshesha">{hi ? "वर्षेश" : "Year lord"}</Term></small><b><Dot g={yl.planet} />{gname(yl.planet, hi)}</b><span>{hi ? `${yl.role_hi}, भाव ${yl.house}, बल ${yl.bala.toFixed(2)} / 20` : `${yl.role}, house ${yl.house}, strength ${yl.bala.toFixed(2)} / 20`}</span></div>
        <div className="wb-card"><small><Term id="muntha">{hi ? "मुंथा" : "Muntha"}</Term></small><b>{sname(d.muntha.sign_index, hi)}</b><span>{hi ? `वर्ष कुंडली में भाव ${d.muntha.house}, जन्म लग्न से ${d.muntha.house_from_birth_lagna}, स्वामी ${gname(d.muntha.lord, hi)}` : `house ${d.muntha.house} of the year, ${d.muntha.house_from_birth_lagna} from the birth lagna, lord ${d.muntha.lord}`}</span></div>
        <div className="wb-card"><small>{hi ? "वर्ष लग्न" : "Year lagna"}</small><b>{sname(L, hi)}</b><span>{d.lagna.dms}, {hi ? `जन्म लग्न ${sname(d.natal_lagna, hi)}` : `birth lagna ${sname(d.natal_lagna, hi)}`}</span></div>
      </div>
      <div className="wb-split">
        <ChartCard title={hi ? "वर्ष कुंडली" : "Year chart"} extra={around} ring={ring ? { signs: d.natal } : undefined} client={client} hi={hi} lagna={L} signs={signs} degrees={{ Lagna: d.lagna.degrees, ...Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].degrees])) }} retro={Object.fromEntries(GRAHAS.map((g) => [g, d.planets[g].retrograde]))} marks={[{ sign: d.muntha.sign_index, text: hi ? "मुंथा" : "Mun" }]} style={style} label={hi ? "वर्ष कुंडली" : "Year chart"} />
        <section className="wb-card"><header><h2><Word>{hi ? "वर्षेश के पाँच दावेदार" : "The five claimants"}</Word></h2></header>
          <Table head={hi ? ["पद", "ग्रह", "लग्न पर दृष्टि", "बल"] : ["Office", "Graha", "Aspects lagna", "Strength"]} on={yl.role} rows={d.bearers.map((b) => ({ key: b.role, cells: [hi ? b.role_hi : b.role, <G key="g" g={b.planet} hi={hi} />, b.aspects ? (hi ? "हाँ" : "Yes") : hi ? "नहीं" : "No", b.bala.toFixed(2)] }))} />
          <p className="wb-hint in">{yl.by_aspect ? (hi ? "लग्न पर दृष्टि रखने वालों में सबसे बलवान वर्षेश बनता है।" : "The strongest of those aspecting the lagna becomes the year lord.") : hi ? "किसी की लग्न पर दृष्टि नहीं थी, इसलिए सबसे बलवान लिया है।" : "None aspects the lagna, so the strongest was taken."}</p>
          <h2 className="wb-inh">{hi ? "तीनों बल" : "The three strengths"}</h2>
          <Table className="num" head={hi ? ["ग्रह", "पंचवर्गीय / 20", "", "द्वादशवर्गीय / 12", "हर्ष / 20"] : ["Graha", "Pancha / 20", "", "Dwadasha / 12", "Harsha / 20"]} on={yl.planet} rows={SEVEN.map((g) => { const b = d.bala[g], l = LABEL[b.pancha.label]; return { key: g, cells: [<G key="g" g={g} hi={hi} />, b.pancha.total.toFixed(2), <Tag key="t" k={l[2]}>{hi ? l[0] : l[1]}</Tag>, b.dwadasha, b.harsha.total] }; })} />
        </section>
      </div>
      <h2 className="wb-sub"><Word>{hi ? "मुद्दा दशा" : "Mudda dasha"}</Word></h2>
      <div className="wb-life">{d.mudda.map((p) => { const w = ((Date.parse(p.end_date) - Date.parse(p.start_date)) / span) * 100; return <div key={p.start_date} className="seg" style={{ width: `${w}%`, borderTopColor: GRAHA[p.planet].color }} title={`${gname(p.planet, hi)} ${fmtDate(p.start_date, hi)} – ${fmtDate(p.end_date, hi)}`}><b className={w < 7 ? "short" : ""}><span>{gname(p.planet, hi)}</span><i>{hi ? GRAHA[p.planet].shortHi : GRAHA[p.planet].shortEn}</i></b>{w >= 5 && <small>{fmtDate(p.start_date, hi).split(" ").slice(0, 2).join(" ")}</small>}</div>; })}
        <Needle x={nowX} text={todayYear(today, hi)} /></div>
      <h2 className="wb-sub">{hi ? "मासिक कुंडलियाँ" : "Monthly charts"}</h2>
      <div className="wb-months">
        <div className="wb-mlist">{d.months.map((x, i) => <button key={x.at} type="button" aria-pressed={i === month} onClick={() => setMonth(i)}><b>{i + 1}</b><span>{fmtMonth(x.at, hi)}</span><small>{hi ? "लग्न" : "Lagna"} {sname(x.lagna, hi)}</small></button>)}</div>
        <div className="wb-card wb-pad"><h2>{hi ? `माह ${month + 1}, ${fmtTime(m.at, hi)} से` : `Month ${month + 1}, from ${fmtTime(m.at, hi)}`}</h2><Chart lagna={m.lagna} signs={m.planets} style={style} hi={hi} label={hi ? "मासिक कुंडली" : "Month chart"} /></div>
      </div>
      <h2 className="wb-sub">{hi ? `साल के ${d.sahams.length} सहम` : `The year's ${d.sahams.length} sahams`}</h2>
      <Sahams list={d.sahams} hi={hi} />
    </section>
  );
}
