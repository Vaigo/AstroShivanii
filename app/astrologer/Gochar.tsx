"use client";
import { useState } from "react";
import type { Pick } from "./Chart";
import {
  birthOf, DRISHTI, fmtDate, fmtTime, GRAHAS, HERE_TZ, mod12, MURTI_WORD, nowAt, TARA_WORD,
  type ChartData, type Giver, type GocharData, type GocharEvent, type Graha,
} from "./data";
import { Said } from "./Strips";
import { Term } from "./Term";
import { houseFrom } from "./read";
import { turned, turnedSky, turnName, type Turn } from "./turn";
import TurnBar from "./TurnBar";
import { gocharLines } from "./glance";
import { ChartCard, Csv, Dot, Fit, G, Glance, gname, PageHead, say, sname, StyleSwitch, Table, Tag, useTool, Wait, type ToolProps } from "./ui";

const STEPS: Array<[number, string, string, string]> = [[1, "d", "दिन", "day"], [7, "d", "सप्ताह", "week"], [1, "m", "माह", "month"], [1, "y", "साल", "year"]];
function shift(at: string, n: number, unit: string): string {
  const t = new Date(at + ":00Z");
  if (unit === "d") t.setUTCDate(t.getUTCDate() + n);
  else {
    const day = t.getUTCDate();
    t.setUTCDate(1);
    t.setUTCMonth(t.getUTCMonth() + (unit === "y" ? 12 * n : n));
    t.setUTCDate(Math.min(day, new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate()));
  }
  return t.toISOString().slice(0, 16);
}
/** The moment looked at, with steps of a day to a year. */
export function Moment({ at, setAt, tz, hi, children }: { at: string; setAt: (at: string) => void; tz: number; hi: boolean; children?: React.ReactNode }) {
  return (
    <div className="wb-clock">
      <input type="datetime-local" value={at} min="1800-01-02T00:00" max="2396-12-31T23:59" onChange={(e) => e.target.value.length === 16 && setAt(e.target.value)} aria-label={hi ? "कौन सा समय" : "Which moment"} />
      {STEPS.map(([n, u, h, e]) => (
        <span key={h} className="wb-step"><button type="button" aria-label={hi ? `एक ${h} पीछे` : `Back a ${e}`} onClick={() => setAt(shift(at, -n, u))}>‹</button><b>{hi ? h : e}</b><button type="button" aria-label={hi ? `एक ${h} आगे` : `Forward a ${e}`} onClick={() => setAt(shift(at, n, u))}>›</button></span>
      ))}
      <button type="button" className="wb-link" onClick={() => setAt(nowAt(tz))}>{hi ? "अभी" : "Now"}</button>
      {children}
    </div>
  );
}
export const giver = (l: Giver, hi: boolean) => (l === "Ascendant" ? (hi ? "लग्न" : "Lagna") : gname(l, hi));

export default function Gochar({ client, chart, hi, style, setStyle, turn: first, aim }: ToolProps & { chart: ChartData; /** the moment to open at, on the astrologer's own clock */ aim?: string; /** as the first page counts its houses; changes here stay here */ turn: Turn }) {
  const tz = HERE_TZ();
  const [at, setAt] = useState(() => aim || nowAt(tz));
  const [turn, setTurn] = useState<Turn>(first);
  const [pick, setPick] = useState<Pick>(null);
  const { data, error, busy } = useTool<GocharData>("gochar", { birth: birthOf(client), at, at_tz: tz, months: 12 });
  if (!data) return <Wait error={error} hi={hi} />;
  const now = turned(chart, turn), base = now.lagna.sign_index, sky = turn ? turnedSky(data, base) : data, asc = turn ? chart.lagna.sign_index : undefined, said = turn ? turnName(turn, hi) : undefined;
  /** The Moon has its own column, so then the first one stays with the lagna. */
  const other = !!turn && !("graha" in turn && turn.graha === "Moon"), count = (r: { sign_index: number }) => houseFrom(other ? base : chart.lagna.sign_index, r.sign_index), name = turnName(other ? turn : null, hi);
  const blocks = (x: Graha) => GRAHAS.filter((y) => data.planets[y].vedha_by.includes(x));
  const signs = Object.fromEntries(GRAHAS.map((g) => [g, data.planets[g].sign_index])) as Record<Graha, number>;
  const natal = Object.fromEntries(GRAHAS.map((g) => [g, chart.planets[g].sign_index])) as Record<Graha, number>;
  const degrees = Object.fromEntries(GRAHAS.map((g) => [g, data.planets[g].degrees]));
  const retro = Object.fromEntries(GRAHAS.map((g) => [g, data.planets[g].retrograde]));
  const g = pick && "graha" in pick ? pick.graha : null;
  const result = (x: Graha) => {
    const r = data.planets[x];
    if (!r.good) return <Tag k="bad">{hi ? "अशुभ" : "Not good"}</Tag>;
    return r.vedha_by.length ? <Tag k="mid">{hi ? `शुभ, पर ${r.vedha_by.map((b) => gname(b, hi)).join(", ")} से वेध` : `Good, vedha: ${r.vedha_by.join(", ")}`}</Tag> : <Tag k="good">{hi ? "शुभ" : "Good"}</Tag>;
  };
  const head = hi ? ["ग्रह", "राशि और अंश", "नक्षत्र", name, "चंद्र से", "चंद्र से फल", "वेध देता है", "मूर्ति", "तारा", "बिंदु", "कक्ष्या", "इस राशि में कब तक"]
    : ["Graha", "Sign and degree", "Nakshatra", name, "From Moon", "Result from Moon", "Gives vedha to", "Murti", "Tara", "Points", "Kakshya", "In this sign until"];
  return (
    <section className={busy ? "wb-busy" : ""}>
      <PageHead term="gochar" title={hi ? "गोचर" : "Transits"} sub={hi ? "जन्म कुंडली पर किसी भी समय का आकाश। किसी ग्रह को दबाएँ, दोनों कुंडलियों में दिखेगा।" : "The sky of any moment over the birth chart. Press a graha to follow it in both charts."}>
        <StyleSwitch {...{ hi, style, setStyle }} />
        <Csv hi={hi} name={`${client.name} ${hi ? "गोचर" : "transits"} ${at.slice(0, 10)}`} rows={() => [head, ...GRAHAS.map((x) => {
          const r = data.planets[x];
          return [gname(x, hi), `${sname(r.sign_index, hi)} ${r.dms}`, `${hi ? r.nakshatra.name_hi : r.nakshatra.name} ${r.nakshatra.pada}`, count(r), r.from_moon,
            r.good ? (r.vedha_by.length ? (hi ? "वेध" : "Vedha") : hi ? "शुभ" : "Good") : hi ? "अशुभ" : "Not good", blocks(x).map((y) => gname(y, hi)).join(", "), r.murti ? say(MURTI_WORD[r.murti], hi) : "", say(TARA_WORD[r.tara], hi), r.bav === undefined ? `SAV ${r.sav}` : `${r.bav} / ${r.sav}`, r.kakshya ? giver(r.kakshya.lord, hi) : "", r.leaves ? fmtTime(r.leaves, hi) : ""];
        })]} />
      </PageHead>
      <Moment {...{ at, setAt, tz, hi }} />
      <TurnBar {...{ turn, hi }} set={setTurn} />
      <Glance hi={hi} lines={gocharLines(sky, now, hi)} />
      <div className="wb-pair">
        <ChartCard title={hi ? "जन्म, घेरे में गोचर" : "Birth, sky around it"} note={said} client={client} hi={hi} lagna={base} asc={asc} signs={natal} style={style} pick={g ? { house: mod12(signs[g] - base) + 1 } : null} onPick={setPick} tapHouses lit={g ? DRISHTI[g].map((n) => mod12(signs[g] - base + n - 1) + 1) : []} ring={{ signs, retro, pick: g, onPick: (x) => setPick(x ? { graha: x } : null) }} label={hi ? "जन्म कुंडली, बाहर गोचर के ग्रह" : "Birth chart with the transiting grahas around it"} />
        <ChartCard title={`${hi ? "गोचर" : "Sky"}, ${fmtTime(at, hi)}`} note={said} client={client} hi={hi} lagna={base} asc={asc} signs={signs} degrees={degrees} retro={retro} style={style} pick={pick} onPick={setPick} showDrishti label={hi ? "गोचर कुंडली" : "Transit chart"} />
      </div>
      {g ? (
        <div className="wb-told" aria-live="polite">
          <b><Dot g={g} />{hi ? "गोचर का " : "Transiting "}{gname(g, hi)}</b>
          <span><small>{hi ? "इस राशि में" : "In this sign"}</small>{data.planets[g].entered ? fmtDate(data.planets[g].entered!, hi) : "–"} {hi ? "से" : "to"} {data.planets[g].leaves ? fmtDate(data.planets[g].leaves!, hi) : "–"}{hi ? " तक" : ""}</span>
          <span><small>{hi ? "जन्म के इन ग्रहों पर" : "Touches at birth"}</small>{data.planets[g].hits.map((h) => `${h.on === "Lagna" ? (hi ? "लग्न" : "Lagna") : gname(h.on, hi)} (${h.house === 1 ? (hi ? "साथ" : "joined") : hi ? `${h.house}वीं दृष्टि` : `${h.house}th aspect`}, ${h.orb}°)`).join(", ") || (hi ? "किसी पर नहीं" : "none")}</span>
          <button type="button" className="wb-link" onClick={() => setPick(null)}>{hi ? "हटाएँ" : "Clear"}</button>
        </div>
      ) : <p className="wb-told idle">{hi ? "किसी ग्रह को दबाएँ: वह जन्म के किन ग्रहों को छू रहा है और कितने अंश दूर है, यहाँ दिखेगा।" : "Press a graha to see which birth grahas it touches and how many degrees away."}</p>}
      <div className="wb-card"><Table className="wide" head={head.map((h, i) => (i === 9 ? <Term key="b" id="bindu">{h}</Term> : h))} on={g} press={(k) => setPick(g === k ? null : { graha: k as Graha })} rows={GRAHAS.map((x) => {
        const r = data.planets[x], t = TARA_WORD[r.tara];
        return { key: x, cells: [
          <G key="g" g={x} hi={hi} />, <>{sname(r.sign_index, hi)} <span>{r.dms}</span>{r.retrograde && <> <Tag>{hi ? "वक्री" : "Retro"}</Tag></>}</>, <>{hi ? r.nakshatra.name_hi : r.nakshatra.name} <span>{r.nakshatra.pada}</span></>, count(r), r.from_moon, result(x), blocks(x).length ? <Tag key="v" k="mid">{blocks(x).map((y) => gname(y, hi)).join(", ")}</Tag> : "–",
          r.murti ? <i key="m" className={`wb-metal ${r.murti}`}>{say(MURTI_WORD[r.murti], hi)}</i> : "–", <Tag key="t" k={t.good === null ? "" : t.good ? "good" : "bad"}>{say(t, hi)}</Tag>,
          r.bav === undefined ? <span>{r.sav}</span> : <><b className={r.bav >= 5 ? "up" : r.bav <= 3 ? "down" : ""}>{r.bav}</b> <span>/ {r.sav}</span></>, r.kakshya ? <>{giver(r.kakshya.lord, hi)} <span>{r.kakshya.point ? (hi ? "बिंदु है" : "point") : hi ? "बिंदु नहीं" : "no point"}</span></> : "–",
          r.leaves ? (x === "Moon" ? fmtTime(r.leaves, hi) : fmtDate(r.leaves, hi)) : "–",
        ] };
      })} /></div>
      <p className="wb-hint">{hi ? "बिंदु: इस राशि में ग्रह के अपने अष्टकवर्ग के बिंदु / सर्वाष्टकवर्ग के बिंदु। शुभ-अशुभ, मूर्ति और तारा जन्म के चंद्र से हैं।" : "Points: the graha's own ashtakavarga points in this sign / the sarvashtakavarga. Result, murti and tara are from the birth Moon."}</p>
      <YearAhead {...{ data, hi, base, count, name }} said={turnName(turn, hi)} client={client.name} />
    </section>
  );
}

const SLOW: Graha[] = ["Saturn", "Jupiter", "Rahu", "Ketu", "Mars", "Sun", "Venus", "Mercury"];
const GOOD: Partial<Record<Graha, number[]>> = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11], Ketu: [3, 6, 11] };

/** The next twelve months as strips: one per graha, cut where it changes sign, hatched while retrograde. */
function YearAhead({ data, hi, base, count, name, said, client }: { data: GocharData; hi: boolean; base: number; count: (r: { sign_index: number }) => number; name: string; said: string; client: string }) {
  const [told, setTold] = useState("");
  const house = (r: { sign_index: number }) => houseFrom(base, r.sign_index);
  const t0 = Date.parse(data.at + "Z"), end = new Date(t0);
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  const span = end.getTime() - t0, x = (iso: string) => Math.max(0, Math.min(100, ((Date.parse(iso.slice(0, 16) + "Z") - t0) / span) * 100));
  const events = data.events.filter((e) => Date.parse(e.at + "Z") < end.getTime());
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(t0); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + i + 1); return d.toISOString().slice(0, 10); });
  const word = (e: GocharEvent) => (e.kind === "sign" ? (hi ? `${sname(e.sign_index, hi)} में` : `into ${sname(e.sign_index, hi)}`) : e.kind === "retro" ? (hi ? `${sname(e.sign_index, hi)} में वक्री` : `turns retrograde in ${sname(e.sign_index, hi)}`) : hi ? `${sname(e.sign_index, hi)} में मार्गी` : `turns direct in ${sname(e.sign_index, hi)}`);
  const strips = SLOW.map((g) => {
    const cuts = events.filter((e) => e.planet === g && e.kind === "sign"), turns = events.filter((e) => (e.planet === (g === "Ketu" ? "Rahu" : g)) && e.kind !== "sign");
    const first = { at: data.at, sign_index: data.planets[g].sign_index, from_lagna: data.planets[g].from_lagna, from_moon: data.planets[g].from_moon };
    const parts = [first, ...cuts].map((p, i, all) => {
      const next = all[i + 1]?.at, from = i > 0 && fmtTime(p.at, hi), till = next && fmtTime(next, hi);
      const when = hi ? [from && `${from} से`, till ? `${till} तक` : "आगे तक", `चंद्र से भाव ${p.from_moon}`] : [from && `from ${from}`, till ? `until ${till}` : "and on", `house ${p.from_moon} from the Moon`];
      return { ...p, a: x(p.at), b: next ? x(next) : 100, key: g + p.at, text: `${gname(g, hi)}, ${sname(p.sign_index, hi)}: ${when.filter(Boolean).join(", ")}` };
    });
    const back: Array<[number, number]> = [];
    if (g !== "Rahu" && g !== "Ketu") { let open = data.planets[g].retrograde ? 0 : -1; for (const t of turns) { if (t.kind === "retro") open = x(t.at); else if (open >= 0) { back.push([open, x(t.at)]); open = -1; } } if (open >= 0) back.push([open, 100]); }
    return { g, parts, back };
  });
  const said1 = strips.flatMap((s) => s.parts).find((p) => p.key === told);
  return (
    <>
      <PageHead title={hi ? "आगे के 12 महीने" : "The next 12 months"} sub={hi ? "हर पट्टी एक ग्रह है। हरा: चंद्र से शुभ भाव। धारियाँ: वक्री। अंक: " + `${said} भाव।` : "Each strip is one graha. Green: a good house from the Moon. Stripes: retrograde. Number: house, " + `${said.charAt(0).toLowerCase()}${said.slice(1)}.`}>
        <Csv hi={hi} name={`${client} ${hi ? "गोचर 12 महीने" : "transits 12 months"}`} rows={() => [hi ? ["समय", "ग्रह", "बदलाव", `${name} भाव`, "चंद्र से भाव"] : ["When", "Graha", "Change", name, "From Moon"], ...events.map((e) => [e.at.replace("T", " "), gname(e.planet, hi), word(e), count(e), e.from_moon])]} />
      </PageHead>
      <div className="wb-card wb-strips">
        <div className="wb-strip months"><b /><div>{months.map((m) => x(m) < 98 && <span key={m} style={{ left: `${x(m)}%` }}>{fmtDate(m, hi).split(" ")[1]}</span>)}</div></div>
        {strips.map(({ g, parts, back }) => (
          <div key={g} className="wb-strip"><b><Dot g={g} />{gname(g, hi)}</b>
            <div>
              {parts.map((p) => <span key={p.at} className={`${GOOD[g]?.includes(p.from_moon) ? "good" : ""}${p === said1 ? " said" : ""}`} style={{ left: `${p.a}%`, width: `${p.b - p.a}%` }} title={p.text} onClick={() => setTold(p.key)}><q><em><Fit words={[String(house(p))]} size={14} /></em><Fit words={[sname(p.sign_index, hi)]} size={14} pad={22} /></q></span>)}
              {back.map(([a, b]) => <u key={a} style={{ left: `${a}%`, width: `${b - a}%` }} />)}
            </div>
          </div>
        ))}
        <Said text={said1?.text} hi={hi} />
      </div>
      <details className="wb-card wb-more"><summary>{hi ? `सब बदलाव तारीख़ से (${events.length})` : `Every change by date (${events.length})`}</summary>
        <Table head={hi ? ["कब", "ग्रह", "बदलाव", said] : ["When", "Graha", "Change", said]} rows={events.map((e) => ({ key: e.at + e.planet + e.kind, cells: [fmtTime(e.at, hi), <G key="g" g={e.planet} hi={hi} />, word(e), house(e)] }))} />
      </details>
    </>
  );
}
