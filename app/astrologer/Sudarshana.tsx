"use client";
/** Sudarshana chakra: the charts from the lagna, the Moon and the Sun as three rings, and the house each year and month belongs to. */
import { useState } from "react";
import { birthOf, DRISHTI, fmtDate, GRAHA, GRAHAS, HERE_TZ, HOUSE_MEANING, mod12, nowAt, SIGN_LORD, type Graha, type SudarshanaData } from "./data";
import { sudarshanaLines } from "./glance";
import { ChartCard, Csv, Dot, G, Glance, gname, PageHead, say, sname, Table, Tag, useTool, Wait, type ToolProps } from "./ui";

const C = 220, RADII = [44, 104, 162, 217];
/** House 1 on top, then against the clock like the North Indian chart. */
const at = (r: number, deg: number): [number, number] => { const a = ((90 + deg) * Math.PI) / 180; return [+(C + r * Math.cos(a)).toFixed(2), +(C - r * Math.sin(a)).toFixed(2)]; };
function sector(r1: number, r2: number, h: number) {
  const [a, b] = [(h - 1) * 30 - 15, (h - 1) * 30 + 15], [x1, y1] = at(r2, a), [x2, y2] = at(r2, b), [x3, y3] = at(r1, b), [x4, y4] = at(r1, a);
  return `M${x1} ${y1}A${r2} ${r2} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 1 ${x4} ${y4}Z`;
}
/** Names of one sector in rows from the outer edge inwards; the inner edge keeps the sign's number. */
function spots(n: number, ring: number, deg: number, em: number): Array<[number, number, number]> {
  const r1 = RADII[ring] + 15, r2 = RADII[ring + 1] - 3;
  for (let size = 20; size > 9; size--) {
    const rows: Array<[number, number]> = [], step = size * 1.12;
    for (let r = r2 - step / 2; r - step / 2 >= r1 - 1; r -= step) rows.push([r, Math.floor((2 * (r - step * 0.35) * Math.sin(Math.PI / 12) - 2) / (size * em))]);
    if (rows.reduce((a, [, k]) => a + Math.max(0, k), 0) < n && size > 10) continue;
    const out: Array<[number, number, number]> = [];
    // few names stand in the middle of the sector, not at its rim
    const need = rows.findIndex((_, i) => rows.slice(0, i + 1).reduce((a, [, k]) => a + k, 0) >= n) + 1, slack = ((rows.length - need) * step) / 2;
    for (const [r, k] of rows) {
      const take = Math.min(k, n - out.length);
      for (let i = 0; i < take; i++) { const rr = r - slack - (need < 3 ? Math.abs(Math.sin((deg * Math.PI) / 180)) * size * 0.3 : 0), wide = (Math.asin((size * em) / rr / 2) * 2 * 180) / Math.PI; out.push([...at(rr, deg - (i - (take - 1) / 2) * wide), size]); }
    }
    return out;
  }
  return [];
}

function Rings({ refs, signs, hi, year, month, pick, onPick, label }: { refs: number[]; signs: Record<Graha, number>; hi: boolean; year: number; month: number; pick: number; onPick: (h: number) => void; label: string }) {
  return (
    <svg className="wb-chart wb-rings" viewBox="0 0 440 440" role="img" aria-label={label}>
      {refs.map((first, ring) => Array.from({ length: 12 }, (_, i) => {
        const h = i + 1, s = (first + i) % 12, deg = i * 30, list = GRAHAS.filter((g) => signs[g] === s), [x, y] = at(RADII[ring] + 9, deg);
        return (
          <g key={`${ring}${h}`} onClick={() => onPick(h)} className="tap">
            <path className={`wb-house tap${h === year ? " home" : h === month ? " seen" : ""}`} d={sector(RADII[ring], RADII[ring + 1], h)} />
            <text className="wb-signno" x={x} y={y + 4} textAnchor="middle" fontSize={12}>{s + 1}</text>
            {spots(list.length, ring, deg, hi ? 1.28 : 1.42).map(([gx, gy, size], k) => list[k] && <text key={list[k]} className="wb-name" x={gx} y={gy + size * 0.34} textAnchor="middle" fontSize={size} style={{ fill: GRAHA[list[k]].ink }}>{hi ? GRAHA[list[k]].shortHi : GRAHA[list[k]].shortEn}</text>)}
          </g>
        );
      }))}
      <g className="wb-lines">{RADII.map((r) => <circle key={r} cx={C} cy={C} r={r} style={r === RADII[3] ? { strokeWidth: 3 } : undefined} />)}{Array.from({ length: 12 }, (_, i) => { const [x1, y1] = at(RADII[0], i * 30 + 15), [x2, y2] = at(RADII[3], i * 30 + 15); return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} />; })}</g>
      <path className="wb-picked" d={sector(RADII[0], RADII[3], pick)} />
      <text className="wb-hole" x={C} y={C - 2} textAnchor="middle" fontSize={15}>{hi ? `भाव ${pick}` : `House ${pick}`}</text>
      <text className="wb-hole small" x={C} y={C + 17} textAnchor="middle" fontSize={12}>{pick === year ? (hi ? "साल का" : "the year") : pick === month ? (hi ? "महीने का" : "the month") : ""}</text>
    </svg>
  );
}

const GOOD: Graha[] = ["Jupiter", "Venus", "Mercury", "Moon"];
export default function Sudarshana({ client, hi }: ToolProps) {
  const { data: d, error } = useTool<SudarshanaData>("sudarshana", birthOf(client));
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  if (!d) return <Wait error={error} hi={hi} />;
  const today = nowAt(HERE_TZ());
  let running = d.months.findIndex((m, i) => m <= today && today < (d.months[i + 1] ?? ""));
  if (running < 0) running = 0;
  const y = year ?? Math.floor(running / 12), m = month ?? (y === Math.floor(running / 12) ? running % 12 : 0);
  const yearHouse = (y % 12) + 1, monthHouse = ((y + m) % 12) + 1, h = pick ?? yearHouse;
  const refs = [d.lagna, d.signs.Moon, d.signs.Sun], names = hi ? ["लग्न", "चंद्र", "सूर्य"] : ["Lagna", "Moon", "Sun"];
  const step = (n: number) => { setYear(Math.max(0, Math.min(119, y + n))); setMonth(0); setPick(null); };
  const rows = refs.map((first, i) => {
    const s = (first + h - 1) % 12, lord = SIGN_LORD[s], there = GRAHAS.filter((g) => d.signs[g] === s), see = GRAHAS.filter((g) => DRISHTI[g].some((n) => (d.signs[g] + n - 1) % 12 === s));
    return { name: names[i], s, lord, sits: mod12(d.signs[lord] - first) + 1, there, see };
  });
  const list = (g: Graha[]) => (g.length ? g.map((x) => <span key={x} className="wb-g in"><Dot g={x} />{gname(x, hi)}</span>) : "–");
  // each graha once per ring: it helps or presses the house by sitting in it or aspecting it
  const good = rows.flatMap((r) => [...r.there, ...r.see]).filter((g) => GOOD.includes(g)).length, hard = rows.flatMap((r) => [...r.there, ...r.see]).length - good;
  return (
    <section>
      <PageHead term="sudarshana" title={hi ? "सुदर्शन चक्र" : "Sudarshana chakra"} sub={hi ? "भीतर लग्न से, बीच में चंद्र से, बाहर सूर्य से कुंडली। किसी भाव को दबाएँ।" : "Inside the chart from the lagna, then from the Moon, outside from the Sun. Press a house."}>
        <span className="wb-step big"><button type="button" aria-label={hi ? "पिछला साल" : "Year before"} disabled={!y} onClick={() => step(-1)}>‹</button><b>{hi ? `${y + 1}वाँ साल` : `Year ${y + 1}`} <small>{fmtDate(d.months[y * 12], hi)}</small></b><button type="button" aria-label={hi ? "अगला साल" : "Next year"} disabled={y >= 119} onClick={() => step(1)}>›</button></span>
        {(year !== null || month !== null || pick !== null) && <button type="button" className="wb-link" onClick={() => { setYear(null); setMonth(null); setPick(null); }}>{hi ? "आज पर लौटें" : "Back to today"}</button>}
        <Csv hi={hi} name={`${client.name} ${hi ? "सुदर्शन" : "sudarshana"}`} rows={() => [hi ? ["जीवन का साल", "महीना", "कब से", "साल का भाव", "महीने का भाव"] : ["Year of life", "Month", "From", "The year's house", "The month's house"], ...d.months.slice(0, 1440).map((t, i) => [Math.floor(i / 12) + 1, (i % 12) + 1, t.replace("T", " "), (Math.floor(i / 12) % 12) + 1, ((Math.floor(i / 12) + (i % 12)) % 12) + 1])]} />
      </PageHead>
      <Glance hi={hi} lines={sudarshanaLines(refs, d.signs, y, m, hi)} />
      <div className="wb-split">
        <ChartCard className="wb-sudarshana" title={hi ? `भाव ${yearHouse} का साल` : `A year of house ${yearHouse}`} saved={{ title: hi ? `${client.name}, सुदर्शन चक्र, ${y + 1}वाँ साल` : `${client.name}, Sudarshana chakra, year ${y + 1}` }} client={client} hi={hi} lagna={d.lagna} signs={d.signs} style="north" label="" draw={<Rings {...{ refs, hi }} signs={d.signs} year={yearHouse} month={monthHouse} pick={h} onPick={setPick} label={hi ? "सुदर्शन चक्र" : "Sudarshana chakra"} />}>
          <p className="wb-key in"><i style={{ background: "var(--pick)" }} />{hi ? `साल का भाव ${yearHouse}` : `The year's house ${yearHouse}`}<i style={{ background: "var(--see)", border: "1px solid var(--line)" }} />{hi ? `महीने का भाव ${monthHouse}` : `The month's house ${monthHouse}`}</p>
        </ChartCard>
        <div className="wb-stack">
          <section className="wb-card"><header><h2>{hi ? `भाव ${h}` : `House ${h}`} <small>{say(HOUSE_MEANING[h - 1], hi)}</small></h2></header>
            <Table className="wrap" head={hi ? ["कहाँ से", "राशि", "स्वामी", "बैठे ग्रह", "दृष्टि"] : ["From", "Sign", "Lord", "In it", "Aspects"]} rows={rows.map((r) => ({ key: r.name, cells: [<b key="n">{r.name}</b>, sname(r.s, hi), <><G g={r.lord} hi={hi} /><br /><span>{hi ? `भाव ${r.sits}` : `house ${r.sits}`}</span></>, list(r.there), list(r.see)] }))} />
            <p className="wb-hint in"><Tag k="good">{hi ? `शुभ ग्रह ${good} बार` : `Benefics ${good} times`}</Tag><Tag k="bad">{hi ? `पाप ग्रह ${hard} बार` : `Malefics ${hard} times`}</Tag> {hi ? "तीनों जगह से जो बात एक जैसी निकले, उस पर ज़्यादा भरोसा होता है।" : "What all three say alike is trusted more."}</p></section>
          <section className="wb-card"><header><h2>{hi ? `${y + 1}वें साल के महीने` : `The months of year ${y + 1}`}</h2></header>
            <div className="wb-mlist grid">{Array.from({ length: 12 }, (_, i) => { const t = d.months[y * 12 + i], mh = ((y + i) % 12) + 1; return <button key={t} type="button" aria-pressed={i === m} onClick={() => { setYear(y); setMonth(i); setPick(mh); }}><b>{i + 1}</b><span>{fmtDate(t, hi)}</span><small>{hi ? `भाव ${mh}` : `house ${mh}`}{y * 12 + i === running && (hi ? ", अभी" : ", now")}</small></button>; })}</div>
          </section>
        </div>
      </div>
      <p className="wb-hint">{hi ? "पहला साल पहले भाव का, दूसरा दूसरे का, तेरहवाँ फिर पहले का। उस साल के महीने उसी भाव से आगे चलते हैं।" : "The first year belongs to house 1, the second to house 2, the thirteenth to house 1 again. The months run on from the year's house."}</p>
    </section>
  );
}
